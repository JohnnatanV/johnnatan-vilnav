"""Mantiene activas las apps de Streamlit referenciadas en public/data/projects.json.

Visita cada URL con Chromium headless (Playwright) para mantener activa la sesión
WebSocket y, si alguna app entró en hibernación, hace clic automáticamente en el
botón de reactivación de Streamlit Community Cloud.
"""

from __future__ import annotations

import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

PROJECTS_PATH = Path(__file__).resolve().parent.parent / "public" / "data" / "projects.json"
WAKEUP_TEXT_RE = re.compile(r"get this app back up", re.IGNORECASE)
APP_CONTAINER_SELECTOR = '[data-testid="stAppViewContainer"], [data-testid="stApp"]'
WAKEUP_BUTTON_SELECTOR = '[data-testid="wakeup-button-viewer"]'


def load_streamlit_urls() -> list[str]:
    projects = json.loads(PROJECTS_PATH.read_text(encoding="utf-8"))
    urls: list[str] = []
    seen: set[str] = set()

    for project in projects:
        raw_url = (project.get("liveUrl") or "").strip()
        if not raw_url:
            continue
        parsed = urlparse(raw_url)
        if parsed.scheme in {"http", "https"} and parsed.hostname and parsed.hostname.endswith("streamlit.app"):
            if raw_url not in seen:
                seen.add(raw_url)
                urls.append(raw_url)

    return urls


def find_wakeup_button(page):
    for frame in page.frames:
        try:
            by_testid = frame.locator(WAKEUP_BUTTON_SELECTOR)
            if by_testid.count() > 0 and by_testid.first.is_visible():
                return by_testid.first

            by_role = frame.get_by_role("button", name=WAKEUP_TEXT_RE)
            if by_role.count() > 0 and by_role.first.is_visible():
                return by_role.first
        except Exception:
            continue

    return None


def is_app_ready(page) -> bool:
    """Comprueba el contenedor de Streamlit en la página principal y en sus iframes."""
    for frame in page.frames:
        try:
            container = frame.locator(APP_CONTAINER_SELECTOR)
            if container.count() > 0 and container.first.is_visible():
                return True
        except Exception:
            continue
    return False


def wait_for_app_ready(page, timeout_s: float) -> bool:
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        if is_app_ready(page):
            return True
        page.wait_for_timeout(1_500)
    return False


def wake_url(browser, url: str) -> bool:
    print(f"\n==> Verificando {url}")
    context = browser.new_context(viewport={"width": 1280, "height": 800})
    page = context.new_page()

    try:
        page.goto(url, wait_until="domcontentloaded", timeout=60_000)

        # Esperar hasta 45s a que aparezca el dashboard o el botón de reactivación
        deadline = time.monotonic() + 45
        while time.monotonic() < deadline:
            wakeup_btn = find_wakeup_button(page)
            if wakeup_btn is not None:
                print("    Estado: dormida. Haciendo clic en el botón de reactivación...")
                wakeup_btn.click()
                if wait_for_app_ready(page, timeout_s=120):
                    page.wait_for_timeout(5_000)
                    print(f"    Estado: reactivada y cargada correctamente ({page.title()!r}).")
                    return True
                print(f"    Error: tiempo agotado esperando arranque tras reactivar ({page.title()!r}).")
                return False

            if is_app_ready(page):
                page.wait_for_timeout(4_000)
                print(f"    Estado: activa y sesión renovada ({page.title()!r}).")
                return True

            page.wait_for_timeout(1_500)

        print(f"    Advertencia: no se detectó el contenedor de Streamlit (título: {page.title()!r}).")
        return False
    except Exception as exc:
        print(f"    Error verificando {url}: {exc}")
        return False
    finally:
        context.close()


def main() -> int:
    urls = load_streamlit_urls()
    if not urls:
        print("No se encontraron URLs de Streamlit en public/data/projects.json.")
        return 0

    print(f"Apps de Streamlit detectadas ({len(urls)}):")
    for url in urls:
        print(f"  - {url}")

    failures = 0
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        try:
            for url in urls:
                if not wake_url(browser, url):
                    failures += 1
        finally:
            browser.close()

    if failures:
        print(f"\nFinalizado con {failures} fallo(s).")
        return 1

    print("\nTodas las apps de Streamlit quedaron activas.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
