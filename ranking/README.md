# Servicio de Ranking y Reputación (`ranking`)

Microservicio sin estado y sin base de datos desarrollado en **ASP.NET Core (.NET 10)** encargado de calcular el puntaje de los planes (`POST /ranking`) y el nivel de reputación de los usuarios (`POST /reputacion`), siguiendo el contrato definido en [`docs/contrato-csharp.yaml`](../docs/contrato-csharp.yaml) y las fórmulas de [`docs/reglas-de-negocio.md`](../docs/reglas-de-negocio.md).

## Estructura del proyecto

- `global.json` y `QuePlan.Ranking.slnx`: solución fijada en .NET 10.
- `Dockerfile`, `.dockerignore` y `.env.example`: imagen multi-etapa con `curl` y ejecución sin privilegios de `root`.
- `src/QuePlan.Ranking.Api/`: controladores, DTOs con validación y middleware `X-Api-Key`.
- `src/QuePlan.Ranking.Domain/`: cálculo puro del ranking (`RankingCalculator`, `DatosPlanRanking`, `ResultadoPlanRanking`) sin dependencias externas.
- `tests/QuePlan.Ranking.Tests/`: pruebas unitarias en xUnit (casos de referencia A–E, lista vacía, lote de 1000 planes y validaciones).

## Requisitos y variables de entorno

- **.NET SDK 10** (o Docker / Docker Compose).
- Variables configuradas en el `.env` de la raíz (ver [`ranking/.env.example`](.env.example) y [`.env.example`](../.env.example)):
  - `RANKING_API_KEY` (**obligatoria**): clave compartida con NestJS enviada en el header `X-Api-Key`.
  - `PORT` (opcional, por defecto `8080`): puerto donde escucha Kestrel (`http://0.0.0`).

## Ejecución y pruebas

1. **En local:** `RANKING_API_KEY=queplan_ranking_local_key dotnet run --project ranking/src/QuePlan.Ranking.Api` (puerto `8080` por defecto).
2. **Con Docker Compose:** `docker compose up -d --build ranking`.
3. **Pruebas unitarias:** `dotnet test ranking`.

## Endpoints

- `GET /health`: público, responde `{"status":"ok"}`.
- `POST /ranking`: requiere `X-Api-Key`, valida la entrada (`400 Bad Request` con formato `Error` si falla) y calcula `bayes`, `novedad` y `puntaje` redondeados a 4 decimales (`MidpointRounding.AwayFromZero`).
