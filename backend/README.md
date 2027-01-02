# backend

API principal de QuéPlan en **NestJS 11** con arquitectura modular por capas (controller → service → repository). Es el único dueño de la base de datos.
Reglas de estructura: [docs/convenciones.md](../docs/convenciones.md#4-backend-nestjs-arquitectura-modular-por-capas).

## Correrlo

**Con Docker (recomendado):** desde la raíz del repo, `docker compose up --build`.
- API: http://localhost:3000/api/health
- Swagger: http://localhost:3000/api/docs

**Sin Docker (para desarrollar con recarga automática):**
```bash
docker compose up -d db          # solo la base de datos
cd backend
cp .env.example .env
npm install
npm run start:dev
```

Las migraciones se aplican solas al arrancar.

## Scripts

| Script | Qué hace |
|---|---|
| `npm run start:dev` | Arranca con recarga automática |
| `npm run lint` / `npm run lint:fix` | Revisa el estilo / lo corrige |
| `npm test` | Tests unitarios (Jest) |
| `npm run build` | Compila a `dist/` |
| `npm run migration:generate -- src/shared/database/migrations/NombreEnPascalCase` | Crea una migración comparando las entidades con la base de datos |
| `npm run migration:run` / `migration:revert` | Aplica / deshace la última migración |
| `npm run migration:show` | Muestra cuáles están aplicadas |

## Cómo crear un módulo nuevo

Copia la forma de `src/modules/catalogos/` (cada archivo explica su papel en un comentario):

```
modules/<modulo>/
├── <modulo>.module.ts       # junta las piezas y exporta el service (nunca el repository)
├── <modulo>.controller.ts   # rutas: valida con DTO y llama al service
├── <modulo>.service.ts      # lógica de negocio y permisos + su .spec.ts
├── <modulo>.repository.ts   # consultas a la base de datos
├── <modulo>.rules.ts        # solo si hay reglas puras (fórmulas) + su .spec.ts
├── entities/                # *.entity.ts
├── dto/                     # DTOs con class-validator y Swagger
└── clients/                 # solo si llama a un servicio externo
```

Las reglas completas están en [docs/convenciones.md §4](../docs/convenciones.md).

Luego regístralo en `src/app.module.ts`. Si agregaste o cambiaste entidades, genera la migración y pruébala con `migration:run` y `migration:revert`.

## Lo común (`src/shared`)
- `config/env.validation.ts`: variables de entorno validadas al arrancar. Variable nueva → aquí y en `.env.example`.
- `http/global-exception.filter.ts`: formato único de errores. Lanza excepciones de NestJS (`NotFoundException`, `ForbiddenException`…) con el mensaje en español.
- `pagination/pagination.ts`: `PaginationQueryDto` y `paginate()` para las listas.
- `servicio-calculo/`: el único cliente HTTP del servicio C# (`ServicioCalculoModule`) y `calcularConRespaldo()`, que usa el cálculo local si C# falla o `RANKING_MODE=local`.
