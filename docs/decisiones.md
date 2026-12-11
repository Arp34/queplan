# Decisiones técnicas

Registro corto de las decisiones importantes y su porqué. Sirve para el documento técnico y para responder al jurado. Una decisión nueva se agrega por PR.

| # | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| 1 | Monorepo: `/frontend`, `/backend`, `/ranking`, `/docs` | Un solo lugar para issues, PR y despliegue; el equipo es pequeño | Tres repositorios: más difícil de coordinar y de evaluar |
| 2 | React + Vite + TypeScript en el frontend | El equipo lo conoce; SPA rápida y despliegue gratuito en Vercel | Next.js: añade render en servidor, que el MVP no necesita |
| 3 | NestJS con Clean Architecture en el backend principal | Es lo que domina la mayoría del equipo; módulos claros; arquitectura obligatoria del enunciado | Express sin estructura: no cumple la exigencia de arquitectura |
| 4 | Servicio C# (ASP.NET Core) para ranking y reputación, sin estado y sin base de datos | Responsabilidad real y acotada para los dos integrantes de C#; fácil de probar con xUnit | Que C# acceda a la base de datos: dos dueños del mismo dato generan inconsistencias |
| 5 | NestJS es el único dueño de PostgreSQL | Una sola fuente de verdad y un solo lugar donde aplicar permisos | — |
| 6 | Si C# no responde en 2 s, NestJS usa un adaptador local con la misma fórmula | La app no se cae si el servicio externo falla (Render gratuito se duerme) | Fallar el feed completo |
| 7 | El puntaje del plan y el nivel del usuario se guardan en su tabla | El feed se pagina y se filtra en SQL sin llamar a C# por cada tarjeta. Son valores calculados que se guardan como caché y se recalculan ante cada evento, lo cual es una excepción consciente a la normalización | Calcular en cada petición: lento y depende de que C# esté despierto |
| 8 | La IA solo convierte la frase en filtros validados | La IA nunca inventa lugares ni precios; gasta poca cuota; si falla hay búsqueda de texto | Que la IA redacte recomendaciones: riesgo de información falsa |
| 9 | El frontend llama a `/api` y Vercel lo redirige a Render | Mismo dominio: sin problemas de CORS ni de cookies bloqueadas por el navegador | Llamar directo a `onrender.com`: cookies de terceros bloqueadas en Safari y en modo incógnito |
| 10 | Token de acceso en memoria y token de refresco en cookie `httpOnly` | Un script malicioso no puede leer el token de refresco | `localStorage`: expuesto a XSS |
| 11 | Sin mapas en el MVP; enlace «Abrir en Google Maps» por parada | Mapas consumen tiempo y cuota de API; el enlace resuelve la necesidad | Integrar Google Maps o Leaflet |
| 12 | Neon (PostgreSQL) + Render (backend y C#, Docker) + Vercel (frontend) + Cloudinary (fotos) | Planes gratuitos suficientes para el MVP. Render no guarda archivos (disco efímero), por eso las fotos van a Cloudinary | La base de datos gratuita de Render: expira a los 30 días |
| 13 | Fusión solo con merge commit | Conserva los commits de cada integrante y la historia de ramas, que son evidencia de la evaluación individual | Squash: junta los commits en uno |
| 14 | `develop` es la rama por defecto | Los PR apuntan ahí sin cambiarlo a mano y `Closes #N` cierra los issues al fusionar | `main` por defecto: los issues no se cerrarían solos |
| 15 | Sin actualizaciones automáticas de Dependabot (solo alertas) | Un PR automático cerca de la sustentación crearía commits fuera de plazo | PR automáticos de seguridad |

## Riesgos conocidos y cómo los manejamos
- **Render gratuito se duerme tras 15 min sin uso** y tarda cerca de 1 min en despertar. Antes de la sustentación se abren la app y los dos `/health` 10 minutos antes. Las 750 horas gratuitas al mes se comparten entre los dos servicios, por eso **no** se usan «pingers» que los mantengan despiertos todo el mes.
- **Neon gratuito**: 1 GB de datos y 100 horas de cómputo al mes por proyecto; sobra para el MVP. La base de datos se suspende tras 5 min sin uso y despierta en menos de 1 s.
- **Cuota de IA pequeña**: caché de 24 h, límite de 10 búsquedas por minuto por IP y respaldo con búsqueda de texto.
- **La API key de IA aún no llega**: se desarrolla con un adaptador falso basado en palabras clave (`IA_PROVIDER=fake`) detrás del mismo puerto.
