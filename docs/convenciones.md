# Convenciones técnicas de QuéPlan

> Una sola forma de hacer cada cosa. Si dudas, sigue este documento; si no lo cubre, pregunta en el issue antes de inventar.
> Las reglas del producto (qué se valida, qué se calcula) están en [reglas-de-negocio.md](reglas-de-negocio.md).

## 1. Versiones y herramientas (todos iguales)

| Herramienta | Versión |
|---|---|
| Node.js | **24 LTS** (fijada en `.nvmrc`) |
| Gestor de paquetes | **npm** (nunca yarn ni pnpm). El `package-lock.json` **se sube** al repo |
| NestJS | **11** (con Jest y ESLint). No usar `nest new` ni actualizar a NestJS 12: el proyecto ya está creado en `backend/` |
| .NET SDK | **10** (fijado en `ranking/global.json`) |
| PostgreSQL | **17** (Docker en local y en la nube) |
| Editor | VS Code con ESLint, Prettier y EditorConfig (para C#, la extensión C# Dev Kit) |

- Antes de instalar una librería nueva, pregunta en el issue. **No se agregan librerías de componentes de UI** (MUI, Chakra, Bootstrap…): todo se hace con Tailwind. Íconos: `lucide-react`.
- Los imports respetan mayúsculas y minúsculas: en Windows `./Plan` y `./plan` funcionan igual, pero en el servidor de la nube (Linux) **fallan**.

## 2. Idioma y nombres

- **Dominio en español, sin tildes ni ñ** en el código: `Plan`, `Parada`, `Calificacion`, `anio`. Los términos técnicos del framework van en inglés: `Controller`, `Service`, `Module`, `Dto`, `UseCase`, `Repository`.
  - Ejemplos: `PlanesController`, `CrearPlanUseCase`, `PlanRepositoryPort`, `TypeormPlanRepository`, `CrearPlanDto`.
- Archivos TypeScript en `kebab-case`: `planes.service.ts`, `planes.controller.ts`. Componentes React en `PascalCase`: `PlanCard.tsx`.
- Clases C# en `PascalCase` y un archivo por clase.
- Base de datos: tablas y columnas en `snake_case` y plural (`planes`, `paradas`, `costo_por_persona`). Se usa `SnakeNamingStrategy` (`typeorm-naming-strategies`) para no escribir los nombres a mano.
- JSON de la API: `camelCase` (`costoPorPersona`).
- Textos que ve el usuario: en español, con tildes, y **siempre a través de i18n** (ver sección 5).

## 3. API REST (NestJS)

- Prefijo global `/api`. Swagger en `/api/docs`. Todo endpoint lleva decoradores de Swagger.
- Recursos en plural y en español: `/api/planes`, `/api/planes/:id`, `/api/planes/:id/comentarios`, `PUT /api/planes/:id/calificacion`, `/api/reportes`, `/api/usuarios/me`, `/api/usuarios/:id`, `/api/auth/login`, `/api/busqueda`, `/api/categorias`, `/api/zonas`, `/api/ideal-para`.
- Nada de verbos en la ruta (`/planes/crear` ❌). El verbo es el método HTTP.
- IDs: **UUID v4**. Fechas: **ISO 8601 en UTC** (`2026-12-18T15:00:00.000Z`); el frontend las muestra en hora de Colombia (`America/Bogota`). Dinero: **entero en COP**.

### Respuestas
- Un recurso: se devuelve el objeto directamente.
- Listas paginadas: `?page=1&limit=12` (`limit` por defecto 12, máximo 50):
  ```json
  { "data": [], "meta": { "page": 1, "limit": 12, "total": 30, "totalPages": 3 } }
  ```
- Errores (los genera el filtro global; **nadie** arma errores a mano):
  ```json
  { "statusCode": 400, "error": "Bad Request", "message": ["El título debe tener entre 5 y 80 caracteres"], "path": "/api/planes", "timestamp": "2026-12-18T15:00:00.000Z" }
  ```
  `message` es siempre un arreglo de textos en español.

### Códigos HTTP
`200` OK · `201` creado · `204` borrado sin contenido · `400` datos inválidos · `401` sin sesión o token vencido · `403` sin permiso · `404` no existe · `409` duplicado (ya calificó, ya reportó, email repetido) · `429` demasiadas peticiones · `500` error interno (nunca muestra detalles internos).

## 4. Backend NestJS: arquitectura modular por capas

Cada módulo es una carpeta con tres capas: **controller → service → repository** (Layered Architecture, una de las que permite el enunciado). Cambiamos de Clean Architecture el 15 dic ([decisión 17](decisiones.md)).

```
backend/src/
├── main.ts
├── app.module.ts
├── shared/                  # config, base de datos, filtro de errores, guards, decoradores, paginación
│   └── servicio-calculo/    # cliente HTTP del servicio C#, con su propio módulo (lo usan ranking y reputación)
└── modules/
    └── planes/
        ├── planes.module.ts
        ├── planes.controller.ts     # recibe la petición, valida con DTO y llama al service
        ├── planes.service.ts        # lógica de negocio y permisos
        ├── planes.repository.ts     # consultas a la base de datos (TypeORM o SQL)
        ├── planes.rules.ts          # solo si hay reglas puras: sin NestJS ni TypeORM (fórmulas, rangos de precio)
        ├── entities/                # *.entity.ts
        ├── dto/                     # DTOs con class-validator y decoradores de Swagger
        ├── clients/                 # solo si llama a un servicio externo (C# o IA)
        └── planes.service.spec.ts
```

Módulos: `auth`, `usuarios`, `catalogos`, `planes` (incluye paradas y fotos), `comentarios`, `calificaciones`, `reportes`, `ranking`, `reputacion`, `busqueda`. El ejemplo más corto para copiar es `modules/catalogos/`.

**Reglas que no se rompen:**
1. El **controller** solo recibe, valida (DTO) y llama al **service**. Cero lógica de negocio y nunca toca la base de datos.
2. El **service** tiene la lógica y no usa objetos HTTP (`Request`, `Response`, cookies): así se prueba sin levantar el servidor. El **repository** solo hace consultas.
3. Un módulo no usa el repository de otro módulo: si necesita datos, importa ese módulo y usa el **service que exporta**. Un cliente que usan varios módulos va en `src/shared/` con su propio módulo de NestJS (por ejemplo `ServicioCalculoModule` o `CloudinaryService`).
4. Toda entrada se valida con DTO y `class-validator`. `ValidationPipe` global con `whitelist: true` y `forbidNonWhitelisted: true`.
5. Los permisos («solo el autor puede editar») se comprueban **en el service**, no en el frontend.
6. Base de datos **solo con migraciones** (`synchronize: false` siempre). Una migración por cambio de esquema; **nunca** se edita una migración que ya está en `develop`: se crea otra. Las entidades van en archivos `*.entity.ts` dentro de `entities/` (TypeORM las busca por ese nombre) y, tras `migration:run`, `migration:generate` debe decir «No changes».
7. Las variables de entorno se leen con `ConfigService` y se validan al arrancar: cada variable nueva se declara en `src/shared/config/env.validation.ts`. Ningún valor secreto queda escrito en el código.
8. Tests: los services y los `*.rules.ts` tienen tests unitarios con Jest. El service se prueba con un repository y clientes **falsos** (se le pasan objetos con los mismos métodos). Archivo junto al código: `planes.service.spec.ts`.
9. Los scripts que también deben correr en producción (semilla, crear admin) viven en `src/seed/` y se ejecutan compilados (`node dist/seed/...`): la imagen de producción no tiene TypeScript.

## 5. Frontend React

```
frontend/src/
├── app/            # router, providers (QueryClient, i18n, tema), layout
├── pages/          # una carpeta por pantalla; solo arma componentes
├── features/       # por funcionalidad: planes/, auth/, busqueda/, perfil/
│   └── planes/
│       ├── api/        # hooks de TanStack Query: usePlanes, useCrearPlan
│       ├── components/
│       └── schemas/    # esquemas Zod (las mismas reglas que el backend)
├── shared/
│   ├── components/ui/  # Button, Input, Card, Modal… (los únicos botones e inputs que se usan)
│   ├── lib/http.ts     # el único cliente HTTP (token, renovación, errores)
│   └── i18n/           # es.json y en.json
└── assets/
```

**Reglas que no se rompen:**
1. **Ningún componente llama a la API directamente**: siempre a través de un hook de `features/*/api` que usa `shared/lib/http.ts`.
2. La URL de la API es siempre relativa: `/api/...`. En local la redirige el proxy de Vite; en producción, Caddy (mismo dominio).
3. **Todo texto visible usa `t('clave')` desde el primer día**, aunque solo exista `es.json`. Claves por pantalla: `feed.titulo`, `plan.costo`. Así, el inglés es solo agregar `en.json`.
4. **Colores solo con los tokens semánticos** definidos en el tema (`bg-surface`, `text-content`, `bg-primary`…), nunca con colores sueltos (`bg-[#0d4d5c]`, `text-gray-700`). Así el modo oscuro es solo cambiar variables CSS.
5. Tamaños en `rem` (las clases por defecto de Tailwind). Nada de `px` fijos en textos: el modo adulto mayor agranda la fuente base.
6. Formularios con React Hook Form + Zod, con los mensajes de error también vía i18n.
7. Toda pantalla que carga datos muestra estado de **carga**, **vacío** y **error**.
8. Diseño **mobile first**: primero se ve bien en 375 px y luego en escritorio (`md:`, `lg:`).
9. Accesibilidad mínima: imágenes con `alt`, botones con texto o `aria-label`, formularios con `label` y se puede navegar con teclado.

## 6. Servicio C# (ASP.NET Core)

```
ranking/
├── global.json
├── QuePlan.Ranking.sln
├── src/
│   ├── QuePlan.Ranking.Api/      # Program.cs, controllers, DTOs, middleware de API key
│   └── QuePlan.Ranking.Domain/   # RankingCalculator, ReputacionCalculator: lógica pura
└── tests/
    └── QuePlan.Ranking.Tests/    # xUnit
```

1. **Sin base de datos, sin estado**: cada petición trae todo lo necesario y la respuesta depende solo de la entrada.
2. Los controllers solo traducen HTTP ↔ dominio; las fórmulas viven en `Domain` y tienen tests.
3. Toda petición (menos `/health`) exige el header `X-Api-Key` con el valor de la variable de entorno `RANKING_API_KEY`; si falta o no coincide, responde 401.
4. JSON en `camelCase` y respuestas según `docs/contrato-csharp.yaml` (lo crea el issue #5). **Cambiar el contrato requiere un PR que modifique el YAML** y la aprobación de Axel.

## 7. Variables de entorno

Cada proyecto tiene su `.env.example` con **todas** las variables y valores de ejemplo. El `.env` real nunca se sube (está en `.gitignore`, y GitHub bloquea los pushes con claves detectadas).

| Proyecto | Variables |
|---|---|
| backend | `NODE_ENV`, `PORT`, `DATABASE_URL`, `FRONTEND_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `RANKING_URL`, `RANKING_API_KEY`, `RANKING_MODE` (`http`\|`local`, aplica a ranking y reputación), `IA_PROVIDER` (`fake`\|`real`), `IA_API_KEY`, `IA_BASE_URL`, `IA_MODEL`, `CLOUDINARY_URL` |
| ranking | `RANKING_API_KEY`, `ASPNETCORE_URLS` |
| frontend | ninguna obligatoria (la API va por `/api`) |

En la nube, los valores reales viven solo en el `.env` del servidor de Lightsail y en los *secrets* de GitHub; nunca en el repo.

Si agregas una variable, la agregas también al `.env.example` en el mismo PR y avisas en el grupo.

## 8. Scripts que exige el CI

El CI (`.github/workflows/ci.yml`) ejecuta en `backend` y `frontend`: `npm ci`, `npm run lint`, `npm test` y `npm run build`; y en `ranking`: `dotnet restore`, `dotnet build` y `dotnet test`. Por eso:
- `npm run lint` **revisa sin corregir** (sin `--fix`) y falla si hay errores. Para corregir automáticamente se usa `npm run lint:fix`.
- `npm test` corre una sola vez y termina (sin modo *watch*). Vitest y Jest lo hacen solos en el CI.
- El `package-lock.json` siempre se sube: `npm ci` falla sin él.

## 9. Calidad mínima de cada PR
- `npm run lint` y `npm test` (o `dotnet test`) pasan en local antes de abrir el PR.
- Sin `console.log` de depuración, sin código comentado y sin `any` en TypeScript (si de verdad hace falta, explícalo en un comentario).
- Sin archivos ajenos al issue: un PR = un issue.
