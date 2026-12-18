# Decisiones técnicas

Registro corto de las decisiones importantes y su porqué. Sirve para el documento técnico y para responder al jurado. Una decisión nueva se agrega por PR.

| # | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| 1 | Monorepo: `/frontend`, `/backend`, `/ranking`, `/docs` | Un solo lugar para issues, PR y despliegue; el equipo es pequeño | Tres repositorios: más difícil de coordinar y de evaluar |
| 2 | React + Vite + TypeScript en el frontend | El equipo lo conoce; SPA rápida que se compila a archivos estáticos | Next.js: añade render en servidor, que el MVP no necesita |
| 3 | ~~NestJS con Clean Architecture en el backend principal~~ (reemplazada por la 17) | Es lo que domina la mayoría del equipo; módulos claros; arquitectura obligatoria del enunciado | Express sin estructura: no cumple la exigencia de arquitectura |
| 4 | Servicio C# (ASP.NET Core) para ranking y reputación, sin estado y sin base de datos | Responsabilidad real y acotada para los dos integrantes de C#; fácil de probar con xUnit | Que C# acceda a la base de datos: dos dueños del mismo dato generan inconsistencias |
| 5 | NestJS es el único dueño de PostgreSQL | Una sola fuente de verdad y un solo lugar donde aplicar permisos | — |
| 6 | Si C# no responde en 2 s, NestJS usa un adaptador local con la misma fórmula | La app no se cae si el servicio externo falla o se reinicia | Fallar el feed completo |
| 7 | El puntaje del plan y el nivel del usuario se guardan en su tabla | El feed se pagina y se filtra en SQL sin llamar a C# por cada tarjeta. Son valores calculados que se guardan como caché y se recalculan ante cada evento, lo cual es una excepción consciente a la normalización | Calcular en cada petición: lento y depende de que C# esté despierto |
| 8 | La IA solo convierte la frase en filtros validados | La IA nunca inventa lugares ni precios; gasta poca cuota; si falla hay búsqueda de texto | Que la IA redacte recomendaciones: riesgo de información falsa |
| 9 | El frontend llama a `/api` y Caddy lo redirige a NestJS en el mismo servidor | Mismo dominio: sin problemas de CORS ni de cookies bloqueadas por el navegador | Publicar la API en otro dominio: cookies de terceros bloqueadas en Safari y en modo incógnito |
| 10 | Token de acceso en memoria y token de refresco en cookie `httpOnly` | Un script malicioso no puede leer el token de refresco | `localStorage`: expuesto a XSS |
| 11 | Sin mapas en el MVP; enlace «Abrir en Google Maps» por parada | Mapas consumen tiempo y cuota de API; el enlace resuelve la necesidad | Integrar Google Maps o Leaflet |
| 12 | Nube en **AWS Lightsail**: una instancia Linux de 2 GB con Docker Compose (Caddy + NestJS + C# + PostgreSQL), pagada con los créditos gratuitos de AWS. Fotos en Cloudinary | Precio fijo (12 USD/mes) y siempre encendida: no se duerme como Render gratuito ni caduca la base de datos. Es el mismo Docker Compose de local y no necesita balanceador ni base de datos administrada (que costarían más que la instancia). App Runner ya no acepta clientes nuevos | Vercel + Render + Neon gratuitos: Render se duerme y tarda ~1 min en despertar, y su base de datos expira a los 30 días. Queda como plan B |
| 13 | Fusión solo con merge commit | Conserva los commits de cada integrante y la historia de ramas, que son evidencia de la evaluación individual | Squash: junta los commits en uno |
| 14 | `develop` es la rama por defecto | Los PR apuntan ahí sin cambiarlo a mano y `Closes #N` cierra los issues al fusionar | `main` por defecto: los issues no se cerrarían solos |
| 15 | Sin actualizaciones automáticas de Dependabot (solo alertas) | Un PR automático cerca de la sustentación crearía commits fuera de plazo | PR automáticos de seguridad |
| 16 | GitHub Actions compila las imágenes, las publica en GHCR y despliega por SSH al fusionar en `main` | El servidor solo descarga y reinicia: compilar en una máquina de 2 GB puede quedarse sin memoria. Despliegue repetible y con historial | Compilar en el servidor a mano: lento y sin registro |
| 17 | NestJS con arquitectura modular por capas (Layered): `controller → service → repository` en cada módulo (decisión del equipo, 15 dic; #63) | Es más simple de seguir para todo el equipo: Clean Architecture pedía puertos, casos de uso y cuatro carpetas por módulo. Sigue siendo una arquitectura del enunciado (pág. 9: «Clean Architecture, Hexagonal o Layered Architecture») | Seguir con Clean Architecture: más carpetas y archivos por cada funcionalidad |

## Riesgos conocidos y cómo los manejamos
- **Créditos de AWS**: la cuenta es del plan gratuito y **se cierra si el crédito llega a 0**. La instancia cuesta 12 USD/mes (unos 25–35 USD hasta la entrega) y hay alertas de presupuesto a los 10, 25 y 50 USD. No se crean otros recursos de pago sin avisar en el grupo.
- **Un solo servidor**: si se cae, se cae todo. Hay instantáneas automáticas diarias de Lightsail (copia del disco, incluida la base de datos) y el despliegue se puede repetir desde GitHub Actions. El plan B (Vercel + Render + Neon) está descrito en el issue #7.
- **Acceso a la cuenta**: nadie comparte la contraseña principal. El dueño de la cuenta crea un usuario IAM con MFA y permisos solo de Lightsail para quien despliega.
- **Cuota de IA pequeña**: caché de 24 h, límite de 10 búsquedas por minuto por IP y respaldo con búsqueda de texto.
- **La API key de IA aún no llega**: se desarrolla con un cliente falso basado en palabras clave (`IA_PROVIDER=fake`) con los mismos métodos que el real.
