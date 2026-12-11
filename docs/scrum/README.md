# Scrum en QuéPlan

El enunciado exige evidencia real de Scrum: backlog, sprints, tablero actualizado, registro de reuniones y acuerdos. Todo queda aquí y en GitHub.

## Roles

| Rol | Quién | Qué hace |
|---|---|---|
| Scrum Master / líder técnico | Axel | Facilita las ceremonias, quita bloqueos, cuida el tablero y las fechas |
| Product Owner | Juan | Prioriza el backlog, escribe y valida los criterios de aceptación, decide qué entra al MVP |
| Equipo de desarrollo | Todos | Construyen, prueban, revisan PR y documentan su parte |

Los roles no son silos: todos deben poder explicar el producto completo en la sustentación.

## Sprints

| Sprint | Fechas | Objetivo | Modalidad |
|---|---|---|---|
| 1 · Base | 10 – 14 dic 2026 | Lo que desbloquea a los demás: modelo de datos, auth, contrato y servicio C# base, base del frontend, componentes, mockups, historias y requerimientos | Presencial |
| 2 · Funcionalidades | 15 dic 2026 – 4 ene 2027 | Planes, fotos, comentarios, calificaciones, feed, ranking, reputación, reportes y pantallas | 15–17 dic presencial; 18 dic – 3 ene solo tareas cortas opcionales |
| 3 · Integración y entrega | 5 – 9 ene 2027 | Búsqueda con IA, perfil, idiomas, accesibilidad, pruebas, despliegue final, documentos y pitch | Presencial |

El equipo trabaja **media jornada** y en vacaciones no se programa lo pesado: por eso el sprint 1 se cierra antes y lo grande del sprint 2 arranca del 15 al 17 de diciembre. En vacaciones solo hay tareas cortas (1 a 3 horas) y opcionales, listadas en el issue «Daily del sprint 2» (#36).

En la review del sprint 1 (14 de diciembre) se mide cuánto avanzó realmente el equipo. Si no alcanza para todo, el Product Owner decide qué pasa a «extra»; los primeros candidatos son el inglés y los modos (#29), la pantalla de moderación (#28) y editar el perfil (#19).

Entrega: 10 de enero de 2027. Congelamiento de código: 9 de enero a las 6:00 p. m. (ver [CONTRIBUTING](../../CONTRIBUTING.md#8-fechas-que-no-se-negocian)).

## Ceremonias

| Ceremonia | Cuándo | Duración | Registro |
|---|---|---|---|
| Sprint planning | Primer día del sprint | 45 min | Acta en `actas/` |
| Daily | Días de clase, al iniciar la jornada | 15 min | Acta corta en `actas/` |
| Daily asíncrona (vacaciones) | Lunes y viernes antes de las 9:00 p. m. | — | Comentario en el issue «Daily del sprint 2» |
| Sprint review + retrospectiva | Último día del sprint | 45 min | Acta en `actas/` |

En la daily cada uno responde tres preguntas: qué hice, qué haré y qué me bloquea.

### Actas
- Archivo: `docs/scrum/actas/AAAA-MM-DD-tipo.md`, por ejemplo `2026-12-11-daily.md` o `2026-12-14-review.md`.
- Usa la [plantilla](actas/plantilla.md). Lo escribe el Scrum Master o quien él designe, y se sube por PR (`docs(scrum): acta daily 11 dic`).

## Tablero (GitHub Projects)
Columnas: **Backlog** → **Por hacer (sprint)** → **En progreso** → **En revisión** → **Hecho**.

- Cada quien mueve **sus** tarjetas el mismo día en que cambian de estado.
- «En revisión» = PR abierto. «Hecho» = PR fusionado y criterios cumplidos.
- Cada issue tiene estimación en puntos (1, 2, 3, 5, 8) y prioridad (`prioridad: alta/media/baja`).
- Nadie tiene más de **2** tarjetas en «En progreso» a la vez.

## Avisos automáticos
Un workflow (`.github/workflows/recordatorios.yml`) avisa con @menciones, así que llega a la app de GitHub o al correo:
- **Fechas del proyecto:** a las 7:00 a. m. del día que toca, en el issue fijado «📅 Calendario y recordatorios» (#48). Las fechas están en `.github/recordatorios.json`.
- **«Ya puedes empezar»:** al cerrarse un issue, avisa en los que ya no esperan nada de su «Necesita terminado antes».
- **PR sin revisar:** recuerda los PR que llevan más de 24 h sin revisión (48 h en vacaciones).

## Definición de terminado
Está en cada issue, y además en la plantilla de PR. Un issue sin PR fusionado no está terminado, aunque «funcione en mi computador».
