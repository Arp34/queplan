# Servicio de Ranking y Reputación (`ranking`)

Microservicio sin estado y sin base de datos desarrollado en **ASP.NET Core (.NET 10)** encargado de calcular el puntaje de los planes (`POST /ranking`) y el nivel de reputación de los usuarios (`POST /reputacion`), siguiendo el contrato definido en [`docs/contrato-csharp.yaml`](../docs/contrato-csharp.yaml).

## Estructura del proyecto

```text
ranking/
├── global.json                 # Fija el SDK de .NET 10
├── QuePlan.Ranking.sln*        # Solución principal
├── Dockerfile                  # Imagen multi-etapa (build + runtime sin root)
├── .dockerignore
├── src/
│   ├── QuePlan.Ranking.Api/    # Program.cs, controllers, DTOs y middleware X-Api-Key
│   └── QuePlan.Ranking.Domain/ # Lógica pura de cálculo (sin dependencias HTTP)
└── tests/
    └── QuePlan.Ranking.Tests/  # Pruebas unitarias e integración con xUnit
```

## Requisitos y variables de entorno

- **.NET SDK 10** (o Docker / Docker Compose).
- Variables configuradas en el `.env` de la raíz (ver [`.env.example`](../.env.example)):
  - `PORT` (opcional, por defecto `8080`): puerto donde escucha Kestrel.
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

## Pruebas unitarias

```bash
cd ranking
dotnet test
```

## Endpoints disponibles (Issue #8)

| Método | Ruta | Autenticación | Descripción |
|---|---|---|---|
| `GET` | `/health` | Pública (sin API key) | Verifica que el servicio esté activo (`{"status":"ok"}`). |
| `POST` | `/ranking` | Header `X-Api-Key` | Retorna la respuesta de referencia del contrato OpenAPI (base para el motor de cálculo). |
