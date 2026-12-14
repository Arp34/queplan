# Registro de uso de IA

El enunciado exige que el uso de IA en el desarrollo sea **responsable, transparente y verificable**, y que cada integrante pueda explicar y modificar lo que entregó con ayuda de IA.

## Reglas del equipo
1. La IA ayuda; no decide. Quien sube el código responde por él.
2. Todo lo generado con IA se lee, se entiende, se prueba y se adapta a [nuestras convenciones](convenciones.md) antes del PR.
3. No se pegan en herramientas de IA claves, contraseñas, el `.env` ni datos personales.
4. El uso relevante se registra aquí y en la sección «Uso de IA» de cada PR. Uso relevante es generar una parte importante de código, diseñar algo con su ayuda o resolver un error difícil; autocompletar una línea no hace falta registrarlo.

## IA dentro del producto
QuéPlan usa IA en la **búsqueda en lenguaje natural**: la IA solo convierte la frase del usuario en filtros, que se validan, y los resultados siempre salen de nuestra base de datos. Detalle en [reglas-de-negocio.md](reglas-de-negocio.md#9-búsqueda-con-ia).

## Registro

| Fecha | Integrante | Herramienta | Para qué la usé | Qué verifiqué o cambié | PR |
|---|---|---|---|---|---|
| AAAA-MM-DD | Nombre | ChatGPT / Claude / Copilot… | Ej.: generar el esqueleto del caso de uso de calificar | Ajusté los nombres a las convenciones, agregué la regla de no calificar planes propios y escribí 3 tests | #00 |
| 2026-12-10 | Axel | Asistente de programación (IA) | Armar la base de NestJS: configuración validada, filtro de errores, paginación y el módulo `catalogos` como ejemplo | Elegí NestJS 11 en lugar de 12 para usar Jest y ESLint como dicen las convenciones; probé la migración (run, revert, run y sin diferencias), los 11 tests y los endpoints con Docker | #42 |
| 2026-12-10 | Axel | Asistente de programación (IA) | Redactar el contrato OpenAPI entre NestJS y C# con los casos de referencia como ejemplos | Recalculé los 10 casos de referencia con un script y coinciden; validé el YAML con Redocly (válido); fijé el redondeo AwayFromZero para que C# y TypeScript den lo mismo | #43 |
| 2026-12-11 | Axel | Asistente de programación (IA) | Escribir las entidades del modelo de datos, la migración `CrearModeloMvp` y `docs/modelo-de-datos.md` a partir de las reglas de negocio | Revisé la migración generada y agregué a mano el índice del feed con `DESC`; probé en Postgres las restricciones (calificación duplicada, valores fuera de rango, reporte con dos objetivos, email con mayúsculas, parada repetida), el borrado en cascada, `migration:revert` y que `migration:generate` no encuentre diferencias | #51 |
| 2026-12-11 | Emanuel | Asistente de programación (IA) | Estructurar el servicio base en ASP.NET Core (.NET 10) para el issue #8: solución `QuePlan.Ranking` (`Api`, `Domain`, `Tests`), `global.json`, middleware `X-Api-Key`, endpoints `/health` y `/ranking`, validaciones 400, `Dockerfile` multi-etapa y tests en xUnit | Ajusté la estructura de carpetas a `src/` y `tests/` según `convenciones.md`, instalé `curl` en el runtime de Docker para el healthcheck, añadí `ranking/.env.example`, saniticé errores 400 de JSON mal formado y verifiqué los 10 tests en xUnit y las respuestas HTTP con `curl` en Docker | #54 |
