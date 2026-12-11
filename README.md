# QuéPlan

**Barranquilla se vive. Las experiencias se comparten.**

QuéPlan es una plataforma web comunitaria para descubrir y compartir planes y experiencias en Barranquilla. Cualquiera puede explorar planes sin registrarse. Con una cuenta, los usuarios publican planes con fotos, paradas y presupuesto aproximado, y además comentan, califican y reportan. Un motor de ranking destaca los planes mejor valorados, un sistema de reputación con niveles reconoce a quienes más aportan y una búsqueda con IA entiende frases como «plan barato en pareja por Riomar» y responde solo con planes reales.

Proyecto integrador **CodeUp Riwi · Beyond Limits 2026 · Ruta Avanzada**.

> 🚧 En desarrollo. Las URL públicas se publicarán aquí cuando se cierre el issue #7.

| | URL |
|---|---|
| Aplicación | _pendiente_ |
| API (Swagger) | _pendiente_ |
| Servicio de ranking | _pendiente_ |

## Arquitectura

```
Navegador ──► AWS Lightsail · una instancia con Docker Compose
                 │
                 ▼
            Caddy (HTTPS) ── sirve la SPA de React
                 │  /api/* (mismo dominio)
                 ▼
            NestJS (Clean Architecture) ──► PostgreSQL (contenedor)
                 │            │             └► Cloudinary: fotos
                 │            └──► Proveedor de IA (solo frase → filtros)
                 ▼  REST + X-Api-Key (red interna)
            ASP.NET Core (ranking y reputación, sin estado)
```

- **NestJS** es el único dueño de la base de datos y orquesta todo.
- **C#** calcula el ranking y los niveles; no guarda estado. Si no responde, NestJS usa un cálculo local equivalente.
- **La IA** solo traduce la búsqueda a filtros validados: nunca inventa resultados.

Más detalle en [docs/decisiones.md](docs/decisiones.md).

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Hook Form, Zod, react-i18next |
| Backend | NestJS, TypeORM, PostgreSQL, JWT, class-validator, Swagger, Jest |
| Servicio de cálculo | ASP.NET Core (.NET 10), xUnit |
| Infraestructura | Docker Compose, Caddy, AWS Lightsail, GitHub Actions, GHCR, Cloudinary |

## Estructura del repositorio

```
queplan/
├── frontend/   # SPA React
├── backend/    # API NestJS
├── ranking/    # Servicio C# de ranking y reputación
├── docs/       # Reglas de negocio, convenciones, decisiones, Scrum, pruebas, mockups
└── .github/    # Plantillas, CODEOWNERS y CI
```

## Instalación y ejecución en local

> Se completa en el issue #1. Requisitos: Docker Desktop, Node.js 24, .NET SDK 10 y Git.

```bash
git clone https://github.com/Arp34/queplan.git
cd queplan
# copiar cada .env.example a .env y completar los valores
docker compose up
```

## Documentación del equipo

| Documento | Contenido |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Flujo de ramas (GitFlow), commits, PR, revisión y fechas límite |
| [docs/reglas-de-negocio.md](docs/reglas-de-negocio.md) | Qué hace el producto y cómo se valida: fuente única de verdad |
| [docs/convenciones.md](docs/convenciones.md) | Cómo se escribe el código en cada proyecto |
| [docs/decisiones.md](docs/decisiones.md) | Decisiones técnicas, alternativas y riesgos |
| [docs/scrum/](docs/scrum/README.md) | Roles, sprints, ceremonias y actas |
| [docs/pruebas/](docs/pruebas/README.md) | Casos de prueba, evidencias y registro de errores |
| [docs/uso-de-ia.md](docs/uso-de-ia.md) | Registro del uso de IA en el desarrollo |

## Equipo

| Integrante | Rol | GitHub |
|---|---|---|
| Axel | Scrum Master · Backend (NestJS) · DevOps · Base y diseño del frontend | [@Arp34](https://github.com/Arp34) |
| Luis | Frontend (React) | [luismasuarezsevilla-bit](https://github.com/luismasuarezsevilla-bit) |
| Juan Gómez | Product Owner · Backend (NestJS) | [jgmez9](https://github.com/jgmez9) |
| Sebastián Maza | Backend (NestJS) · Búsqueda IA · QA y documentación | [mazsebastian01](https://github.com/mazsebastian01) |
| Emanuel | Servicio C# (ranking) · Frontend | [loboalfa2016](https://github.com/loboalfa2016) |
| Eider | Servicio C# (reputación) · Frontend | [eider0506](https://github.com/eider0506) |

## Licencia
[MIT](LICENSE)
