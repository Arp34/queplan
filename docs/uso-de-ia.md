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
| 2026-12-11 | Axel | Asistente de programación (IA) | Crear los avisos automáticos (fechas del calendario, issues desbloqueados y PR sin revisar) con GitHub Actions | Lo probé en simulación con los datos reales del repo: las 18 fechas, un desbloqueo y la espera de dependencias; luego en Actions en modo simulación | #49 |
