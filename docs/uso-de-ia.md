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
| 2026-12-10 | Axel | Asistente de programación (IA) | Definí la estructura de la base de NestJS (configuración validada, filtro de errores, paginación y el módulo `catalogos` como ejemplo); la IA asistió en partes del código | Elegí NestJS 11 en lugar de 12 para usar Jest y ESLint como dicen las convenciones; probé la migración (run, revert, run y sin diferencias), los 11 tests y los endpoints con Docker | #42 |
| 2026-12-10 | Axel | Asistente de programación (IA) | Definí el contrato entre NestJS y C# a partir de las reglas de negocio; la IA asistió en la redacción del YAML | Recalculé los 10 casos de referencia con un script y coinciden; validé el YAML con Redocly; decidí el redondeo AwayFromZero para que C# y TypeScript den lo mismo | #43 |
| 2026-12-11 | Axel | Asistente de programación (IA) | Diseñé el modelo de datos en 3FN a partir de las reglas de negocio; la IA asistió al escribir las entidades, la migración y el diagrama | Revisé la migración generada y agregué a mano el índice del feed con `DESC`; probé en Postgres las restricciones (calificación duplicada, valores fuera de rango, reporte con dos objetivos, email con mayúsculas, parada repetida), el borrado en cascada, `migration:revert` y que `migration:generate` no encuentre diferencias | #51 |
| 2026-12-11 | Axel | Asistente de programación (IA) | Diseñé los puertos de ranking y reputación con respaldo local (#17); la IA asistió en la implementación | Revisé que los casos de referencia de la sección 11 dieran lo mismo que el contrato, probé las consultas en Postgres con datos de prueba y arranqué el backend con C# apagado para comprobar el cálculo local | #56 |
| 2026-12-13 | Luis | Gemini / ChatGPT | Apoyo para revisar y corregir los mockups en Figma (`moderacion-reportes-mobile`, `editar-plan-mobile`, perfiles y feeds), reubicar la sección de diseño UI/UX al `README.md` y actualizar las capturas en `docs/mockups/` | Se verificó visualmente en Figma que no hubiera textos encimados, que los campos de edición y progreso de nivel tuvieran datos reales según las reglas de negocio, que los feeds mostraran el precio sin notas internas y que los enlaces `./docs/mockups/` funcionaran desde `README.md` | #57 |
| 2026-12-14 | Juan | ChatGPT | Asistencia en la redacción de las 15 historias de usuario y el documento de producto a partir de las reglas de negocio, CP-01, decisiones, pruebas e issues existentes | Contrasté el alcance con la sección 12 de las reglas de negocio, revisé la relación entre HU e issues y comprobé que CP-01 coincide con el caso documentado. Las prioridades MoSCoW y los criterios quedan propuestos para validación del equipo en la daily. | #59 |
| 2026-12-11 | Emanuel | Asistente de programación (IA) | Estructurar el servicio base en ASP.NET Core (.NET 10) para el issue #8: solución `QuePlan.Ranking` (`Api`, `Domain`, `Tests`), `global.json`, middleware `X-Api-Key`, endpoints `/health` y `/ranking`, validaciones 400, `Dockerfile` multi-etapa y tests en xUnit | Ajusté la estructura de carpetas a `src/` y `tests/` según `convenciones.md`, instalé `curl` en el runtime de Docker para el healthcheck, añadí `ranking/.env.example`, saniticé errores 400 de JSON mal formado y verifiqué los 10 tests en xUnit y las respuestas HTTP con `curl` en Docker | #54 |
| 2026-12-17 | Axel | Asistente de programación (IA) | Redactar el acta de la daily del 17 de diciembre a partir de lo que conté de la reunión | Comprobé que solo recoge lo dicho en la reunión; lo que no se mencionó queda como «—» | #68 |
| 2026-12-18 | Axel | Asistente de programación (IA) | Pasar el backend de Clean Architecture a la arquitectura modular por capas (#63): la IA asistió al mover los archivos, convertir casos de uso en services y adaptar los tests | Revisé que rutas, respuestas y mensajes de error no cambiaran, probé auth y catálogos contra una base real, que `migration:generate` dijera «No changes» y el ranking/reputación con `RANKING_MODE=local`, `http` y con C# apagado | #70 |
