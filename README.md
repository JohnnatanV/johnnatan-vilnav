# Portfolio BI & Curriculum Vitae

Sitio web estático diseñado para presentar proyectos de **Business Intelligence (Power BI, Tableau, SQL, ETL, Python)** y funcionar simultáneamente como **Curriculum Vitae interactivo e imprimible a PDF**, desplegado automáticamente mediante **GitHub Actions + Cloudflare Pages**.

---

## Estructura de directorios

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml                # Pipeline CI/CD a Cloudflare Pages
├── .gitignore
├── README.md
└── public/                           # Carpeta publicada en Cloudflare Pages
    ├── _headers                      # Cabeceras de seguridad y caché en Cloudflare
    ├── _redirects                    # Reglas de redirección
    ├── robots.txt
    ├── favicon.svg
    ├── index.html                    # Portfolio BI + CV interactivo
    ├── cv.html                       # Vista dedicada de Curriculum imprimible (PDF)
    ├── data/
    │   ├── profile.json              # Tus datos personales, KPIs y redes
    │   ├── projects.json             # Tus proyectos BI, métricas y URLs embed
    │   └── resume.json               # Experiencia, skills, educación y certificaciones
    └── assets/
        ├── css/
        │   ├── styles.css            # Diseño responsive + tema claro/oscuro
        │   └── print.css             # Formato ejecutivo A4 para imprimir / PDF
        ├── js/
        │   ├── app.js                # Renderizado dinámico, filtros y modal BI
        │   └── cv.js                 # Sincroniza cv.html desde los mismos JSON
        ├── images/
        │   └── projects/             # Capturas/miniaturas de tus dashboards
        └── docs/                     # Opcional: tu CV en PDF estático
```

---

## Cómo personalizar tu contenido

No necesitas editar el HTML para actualizar tu información. Todo vive en `public/data/`:

1. **`public/data/profile.json`**: actualiza tu nombre, rol, correo, ubicación, KPIs del resumen ejecutivo y enlaces (LinkedIn, GitHub, NovyPro, Tableau Public).
2. **`public/data/projects.json`**: agrega tus proyectos BI.
   - **Miniatura**: guarda tus imágenes en `public/assets/images/projects/` y coloca la ruta en `"thumbnail"` (ejemplo: `"assets/images/projects/ventas.webp"`). Si lo dejas vacío, se genera una ilustración esquemática de dashboard automáticamente.
   - **Dashboard interactivo incrustado**: pega el enlace público de *Power BI (Publish to Web)*, *Tableau Public* o *Looker Studio* en `"embedUrl"` para mostrarlo dentro del modal del proyecto.
3. **`public/data/resume.json`**: edita tu experiencia laboral, matriz de habilidades, educación, certificaciones e idiomas. Los cambios actualizan automáticamente tanto `index.html` como `cv.html`.

---

## Previsualización local

Como el sitio carga archivos JSON mediante `fetch`, ábrelo con un servidor local simple:

```bash
python3 -m http.server --directory public 8080
```

Luego abre en tu navegador:
- Portfolio: `http://localhost:8080`
- CV Imprimible / PDF: `http://localhost:8080/cv.html`

---

## Configuración de GitHub Actions + Cloudflare Pages

### 1. Crear el proyecto en Cloudflare Pages
1. Entra a tu panel de **Cloudflare** → **Workers & Pages** → **Create** → **Pages** → **Upload assets / Direct Upload** (o créalo desde el panel con el nombre que elijas, por ejemplo `bi-portfolio`).
2. Copia tu **Account ID** (aparece en la barra lateral derecha del panel de Cloudflare).

### 2. Permisos del Cloudflare API Token
Al crear tu token en **My Profile → API Tokens → Create Token**:
- Permiso requerido: **Account → Cloudflare Pages → Edit**.

### 3. Configurar Secrets y Variables en GitHub
En tu repositorio de GitHub, ve a **Settings → Secrets and variables → Actions**:

- En la pestaña **Secrets** (`Repository secrets`), crea:
  - `CLOUDFLARE_API_TOKEN`: el token que estás configurando.
  - `CLOUDFLARE_ACCOUNT_ID`: tu Account ID de Cloudflare.
- En la pestaña **Variables** (`Repository variables`), crea (opcional; por defecto usa `johnnatan-vilnav`):
  - `CF_PAGES_PROJECT_NAME`: el nombre exacto de tu proyecto en Cloudflare Pages (`johnnatan-vilnav`).

### 4. Subir y desplegar
```bash
git push -u origin main
```

Cada `push` a la rama `main` validará los archivos JSON y desplegará automáticamente la carpeta `public/` en Cloudflare Pages. Los Pull Requests generarán despliegues de vista previa (Preview Deployments).
