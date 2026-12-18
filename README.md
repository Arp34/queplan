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

### Requisitos
- [Git](https://git-scm.com/) y [Docker Desktop](https://www.docker.com/products/docker-desktop/) (abierto antes de usar `docker compose`)
- [Node.js 24 LTS](https://nodejs.org/) (si usas `nvm`, ejecuta `nvm use`: la versión está en `.nvmrc`)
- [.NET SDK 10](https://dotnet.microsoft.com/download), solo si vas a trabajar en el servicio C#

### Pasos
```bash
git clone https://github.com/Arp34/queplan.git
cd queplan
cp .env.example .env          # en PowerShell: Copy-Item .env.example .env
docker compose up -d db       # levanta PostgreSQL 17
docker compose ps             # la columna STATUS debe decir "healthy"
```

Conexión a la base de datos desde DBeaver, DataGrip o pgAdmin: `localhost:5432`, con el usuario, la contraseña y la base de datos de tu `.env`.

| Comando | Para qué |
|---|---|
| `docker compose up -d` | Levanta los servicios en segundo plano |
| `docker compose logs -f db` | Ver los logs de la base de datos |
| `docker compose down` | Apaga los servicios (los datos se conservan) |
| `docker compose down -v` | Apaga y **borra** los datos locales (empezar de cero) |

> Si el puerto 5432 ya está ocupado por otro PostgreSQL, cambia `POSTGRES_PORT` en tu `.env`.

Para levantar también el backend: `docker compose up -d --build`. La API queda en http://localhost:3000/api/health y Swagger en http://localhost:3000/api/docs; las migraciones se aplican solas.

Cada proyecto (`backend`, `ranking`, `frontend`) se agrega al `docker-compose.yml` en su issue, y su README explica cómo correrlo por separado ([backend/README.md](backend/README.md)).

### Tablero del proyecto
https://github.com/users/Arp34/projects/4

## Documentación del equipo

| Documento | Contenido |
|---|---|
| [CONTRIBUTING.md](CONTRIBUTING.md) | Flujo de ramas (GitFlow), commits, PR, revisión y fechas límite |
| [docs/reglas-de-negocio.md](docs/reglas-de-negocio.md) | Qué hace el producto y cómo se valida: fuente única de verdad |
| [docs/convenciones.md](docs/convenciones.md) | Cómo se escribe el código en cada proyecto |
| [docs/decisiones.md](docs/decisiones.md) | Decisiones técnicas, alternativas y riesgos |
| [docs/modelo-de-datos.md](docs/modelo-de-datos.md) | Tablas, diagrama entidad-relación y justificación de la 3FN |
| [docs/scrum/](docs/scrum/README.md) | Roles, sprints, ceremonias y actas |
| [docs/pruebas/](docs/pruebas/README.md) | Casos de prueba, evidencias y registro de errores |
| [docs/uso-de-ia.md](docs/uso-de-ia.md) | Registro del uso de IA en el desarrollo |
| [docs/historias-de-usuario.md](docs/historias-de-usuario.md) | Historias, criterios de aceptación, prioridades MoSCoW y trazabilidad a issues |
| [docs/producto.md](docs/producto.md) | Problema, usuarios, propuesta de valor, alcance y definición del MVP |
| [docs/requerimientos.md](docs/requerimientos.md) | Requerimientos funcionales y no funcionales, con su trazabilidad y cómo se comprueban |


## Diseño UI/UX y prototipo

- **Prototipo interactivo y mockups en Figma:** [QuéPlan - Mockups MVP](https://www.figma.com/design/wh7wbr9MQFJBmPdmrQ9T3V) (páginas `02 - Mobile y Prototipo` y `03 - Desktop y Dark Mode`, incluyendo vistas móviles, escritorio, modo oscuro y estados de carga, vacío y error).
- **Capturas de referencia en el repositorio:** [`./docs/mockups/`](./docs/mockups/)

| Pantalla / Vista | Captura |
| --- | --- |
| Feed móvil | [feed-mobile.png](./docs/mockups/feed-mobile.png) |
| Moderación de reportes (móvil) | [moderacion-reportes-mobile.png](./docs/mockups/moderacion-reportes-mobile.png) |
| Editar plan (móvil) | [editar-plan-mobile.png](./docs/mockups/editar-plan-mobile.png) |
| Mi perfil (móvil) | [mi-perfil-mobile.png](./docs/mockups/mi-perfil-mobile.png) |
| Perfil público (móvil) | [perfil-publico-mobile.png](./docs/mockups/perfil-publico-mobile.png) |
| Feed principal (escritorio) | [feed-desktop.png](./docs/mockups/feed-desktop.png) |

## Equipo

| Integrante | Rol | GitHub |
|---|---|---|
| Axel | Scrum Master · Backend (NestJS) · DevOps · Base y diseño del frontend | [@Arp34](https://github.com/Arp34) |
| Luis | Frontend (React) | [luismasuarezsevilla-bit](https://github.com/luismasuarezsevilla-bit) |
| Juan Gómez | Product Owner · Backend (NestJS) | [jgmez9](https://github.com/jgmez9) |
| Sebastián Maz | Backend (NestJS) · Búsqueda IA · QA y documentación | [mazsebastian01](https://github.com/mazsebastian01) |
| Emanuel | Servicio C# (ranking) · Frontend | [loboalfa2016](https://github.com/loboalfa2016) |
| Eider | Servicio C# (reputación) · Frontend | [eider0506](https://github.com/eider0506) |

## Licencia
[MIT](LICENSE)