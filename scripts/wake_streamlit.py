"""Mantiene activas las apps de Streamlit referenciadas en public/data/projects.json.

Visita cada URL con Chromium headless (Playwright) para mantener activa la sesión
WebSocket y, si alguna app entró en hibernación, hace clic automáticamente en el
botón de reactivación de Streamlit Community Cloud.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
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
    by_testid = page.locator(WAKEUP_BUTTON_SELECTOR)
    if by_testid.count() > 0 and by_testid.first.is_visible():
        return by_testid.first

    by_role = page.get_by_role("button", name=WAKEUP_TEXT_RE)
    if by_role.count() > 0 and by_role.first.is_visible():
        return by_role.first

    return None


def wake_url(browser, url: str) -> bool:
    print(f"\n==> Verificando {url}")
    context = browser.new_context(viewport={"width": 1280, "height": 800})
    page = context.new_page()

    try:
        page.goto(url, wait_until="domcontentloaded", timeout=60_000)
        page.wait_for_timeout(5_000)

        wakeup_btn = find_wakeup_button(page)
        if wakeup_btn is not None:
            print("    Estado: dormida. Haciendo clic en el botón de reactivación...")
            wakeup_btn.click()
            page.wait_for_selector(APP_CONTAINER_SELECTOR, timeout=120_000)
            page.wait_for_timeout(5_000)
            print("    Estado: reactivada y cargada correctamente.")
            return True

        # Si ya estaba activa (o terminando de arrancar), esperar al contenedor de Streamlit
        try:
            page.wait_for_selector(APP_CONTAINER_SELECTOR, timeout=45_000)
            page.wait_for_timeout(4_000)
            print("    Estado: activa (sesión renovada).")
            return True
        except PlaywrightTimeoutError:
            # Revisar de nuevo por si el botón de reactivación tardó en aparecer
            wakeup_btn = find_wakeup_button(page)
            if wakeup_btn is not None:
                print("    Estado: dormida (detección tardía). Reactivando...")
                wakeup_btn.click()
                page.wait_for_selector(APP_CONTAINER_SELECTOR, timeout=120_000)
                page.wait_for_timeout(5_000)
                print("    Estado: reactivada y cargada correctamente.")
                return True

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
