# Scrum en QuéPlan

El enunciado exige evidencia real de Scrum: backlog, sprints, tablero actualizado, registro de reuniones y acuerdos. Todo queda aquí y en GitHub.

## Roles

| Rol | Quién | Qué hace |
|---|---|---|
| Scrum Master / líder técnico | Axel | Facilita las ceremonias, quita bloqueos, cuida el tablero y las fechas |
| Product Owner | Luis | Prioriza el backlog, escribe y valida los criterios de aceptación, decide qué entra al MVP |
| Equipo de desarrollo | Todos | Construyen, prueban, revisan PR y documentan su parte |

Los roles no son silos: todos deben poder explicar el producto completo en la sustentación.

## Sprints

| Sprint | Fechas | Objetivo | Modalidad |
|---|---|---|---|
| 1 · Base | 10 – 17 dic 2026 | Estructura, modelo de datos, auth, contrato con C#, despliegue de prueba, mockups e historias | Presencial |
| 2 · Funcionalidades | 18 dic 2026 – 3 ene 2027 | Planes, fotos, comentarios, calificaciones, feed, ranking, reputación, IA y pantallas | Remoto (vacaciones) |
| 3 · Integración y entrega | 4 – 9 ene 2027 | Perfil, idiomas, accesibilidad, pruebas, despliegue final, documentos y pitch | Presencial |

Entrega: 10 de enero de 2027. Congelamiento de código: 9 de enero a las 6:00 p. m. (ver [CONTRIBUTING](../../CONTRIBUTING.md#8-fechas-que-no-se-negocian)).

## Ceremonias

| Ceremonia | Cuándo | Duración | Registro |
|---|---|---|---|
| Sprint planning | Primer día del sprint | 45 min | Acta en `actas/` |
| Daily | Días de clase, al iniciar la jornada | 15 min | Acta corta en `actas/` |
| Daily asíncrona (vacaciones) | Lunes, miércoles y viernes antes de las 9:00 p. m. | — | Comentario en el issue «Daily del sprint 2» |
| Sprint review + retrospectiva | Último día del sprint | 45 min | Acta en `actas/` |

En la daily cada uno responde tres preguntas: qué hice, qué haré y qué me bloquea.

### Actas
- Archivo: `docs/scrum/actas/AAAA-MM-DD-tipo.md`, por ejemplo `2026-12-11-daily.md` o `2026-12-17-review.md`.
- Usa la [plantilla](actas/plantilla.md). Lo escribe el Scrum Master o quien él designe, y se sube por PR (`docs(scrum): acta daily 11 dic`).

## Tablero (GitHub Projects)
Columnas: **Backlog** → **Por hacer (sprint)** → **En progreso** → **En revisión** → **Hecho**.

- Cada quien mueve **sus** tarjetas el mismo día en que cambian de estado.
- «En revisión» = PR abierto. «Hecho» = PR fusionado y criterios cumplidos.
- Cada issue tiene estimación en puntos (1, 2, 3, 5, 8) y prioridad (`prioridad: alta/media/baja`).
- Nadie tiene más de **2** tarjetas en «En progreso» a la vez.

## Definición de terminado
Está en cada issue, y además en la plantilla de PR. Un issue sin PR fusionado no está terminado, aunque «funcione en mi computador».
