# Blog-Dev 🚀

Portafolio personal y blog con CMS headless. El proyecto está separado en dos repositorios:

| Repositorio | Contenido | Despliegue |
| --- | --- | --- |
| **Blog-Dev** (este repo) | Aplicación web en React + TypeScript + Vite | GitHub Pages |
| **[Blog-Dev-API](https://github.com/ErnestoMG01/Blog-Dev-API)** | API CMS en FastAPI + SQLAlchemy | Render |

**Sitio en producción:** [https://ernestomg01.github.io/Blog-Dev/](https://ernestomg01.github.io/Blog-Dev/)
**API en producción:** [https://blog-dev-j5x6.onrender.com](https://blog-dev-j5x6.onrender.com)

## 🛠 Tecnologías

**Frontend**
- React 19 + TypeScript
- Vite 8
- React Router DOM
- Tailwind CSS v4

**Backend** (ver [Blog-Dev-API](https://github.com/ErnestoMG01/Blog-Dev-API))
- FastAPI + SQLAlchemy 2
- PostgreSQL en Supabase (producción) y SQLite (desarrollo/respaldo)
- JWT + API key de administrador

**Despliegue**
- Frontend en **GitHub Pages** con GitHub Actions (`.github/workflows/deploy.yml`).
- API en **Render** desde el repositorio `Blog-Dev-API`.

## Características

- **Gestión de contenido:** panel administrativo protegido por JWT para crear, editar y publicar artículos.
- **Landings del portafolio:** secciones editables por página (`main`, landings adicionales) y tema configurable.
- **Métricas:** registro de vistas de artículos y visitas por landing, separando las visitas públicas de las del propietario. El Studio incluye el botón **EXCLUIR MIS VISTAS**.
- **Contacto seguro:** mensajes almacenados en la API y protegidos por CORS.

## Desarrollo local

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Variables disponibles en `.env`:

| Variable | Descripción |
| --- | --- |
| `VITE_API_BASE_URL` | URL base de la API, por ejemplo `http://127.0.0.1:8000/api/v1` |

Para levantar la API localmente sigue las instrucciones de [Blog-Dev-API](https://github.com/ErnestoMG01/Blog-Dev-API).

## Build y despliegue

```powershell
npm run build
```

El workflow de GitHub Pages construye el sitio con `VITE_API_BASE_URL=https://blog-dev-j5x6.onrender.com/api/v1` y publica `dist/` en la rama de Pages.

## Estructura

```text
src/
  api/            # clientes HTTP (posts, portfolio, auth, assets)
  components/     # UI compartida
  modules/        # blog, admin/Studio y landing
  pages/          # páginas públicas
  services/       # autenticación y utilidades
  types/          # contratos TypeScript
.github/workflows # despliegue a GitHub Pages
```

## Licencia

© 2026 Ernesto Montes — Todos los derechos reservados.
