# Servicio de Ranking y Reputación (`ranking`)

Microservicio sin estado y sin base de datos desarrollado en **ASP.NET Core (.NET 10)** encargado de calcular el puntaje de los planes (`POST /ranking`) y el nivel de reputación de los usuarios (`POST /reputacion`), siguiendo el contrato definido en [`docs/contrato-csharp.yaml`](../docs/contrato-csharp.yaml).

## Estructura del proyecto

```text
ranking/
├── global.json                 # Fija el SDK de .NET 10
├── QuePlan.Ranking.slnx        # Solución principal
├── Dockerfile                  # Imagen multi-etapa (build + runtime con curl y sin root)
├── .dockerignore
├── .env.example                # Plantilla de variables de entorno locales
├── src/
│   ├── QuePlan.Ranking.Api/    # Program.cs, controllers, DTOs, validaciones y middleware X-Api-Key
│   └── QuePlan.Ranking.Domain/ # Lógica pura de cálculo (sin dependencias HTTP)
└── tests/
    └── QuePlan.Ranking.Tests/  # Pruebas unitarias y de validación con xUnit
```

## Requisitos y variables de entorno

- **.NET SDK 10** (o Docker / Docker Compose).
- Variables configuradas en el `.env` de la raíz (ver [`ranking/.env.example`](.env.example) y [`.env.example`](../.env.example)):
  - `PORT` (opcional, por defecto `8080`): puerto donde escucha Kestrel (`http://0.0.0`).
  - `RANKING_API_KEY` (obligatoria): clave compartida con NestJS enviada en el header `X-Api-Key`.

## Ejecución en local (sin Docker)

```bash
cd ranking
export RANKING_API_KEY=queplan_ranking_local_key
dotnet run --project src/QuePlan.Ranking.Api
```

El servicio quedará disponible en `http://localhost:8080`.

## Ejecución con Docker Compose

Desde la raíz del repositorio (`queplan/`):

```bash
docker compose up -d --build ranking
```

El contenedor incluye `curl` en la imagen de ejecución para que el `healthcheck` de Docker Compose verifique `/health` automáticamente y reporte estado `healthy`.

## Pruebas unitarias

```bash
cd ranking
dotnet test
```

Incluye **10 pruebas unitarias en xUnit** que cubren:
- Respuesta `200 OK` en `GET /health`.
- Seguridad del middleware `X-Api-Key` (`401 Unauthorized` con formato `Error` estándar cuando falta o no coincide la clave, y acceso público en `/health`).
- Respuesta de los 5 casos de referencia del contrato en `POST /ranking`.
- Validaciones de entrada (`400 Bad Request` con formato `Error` y mensajes en español, incluyendo rechazo de JSON mal formado sin exponer detalles internos).

## Endpoints disponibles (Issue #8)

| Método | Ruta | Autenticación | Descripción |
|---|---|---|---|
| `GET` | `/health` | Pública (sin API key) | Verifica que el servicio esté activo (`{"status":"ok"}`). |
| `POST` | `/ranking` | Header `X-Api-Key` | Valida la entrada (`400 Bad Request` si falla) y retorna los 5 casos de referencia del contrato OpenAPI. |
