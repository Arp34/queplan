# Reglas de negocio de QuéPlan

> **Fuente única de verdad.** Si un issue, un mockup o el código contradicen este documento, manda este documento.
> Para cambiar una regla, abre un PR que modifique este archivo y avísalo en la daily: nunca la cambies solo en tu código.

## 1. Usuarios y roles

| Rol | Puede |
|---|---|
| Visitante (sin cuenta) | Ver el feed, ver planes, ver perfiles y buscar (incluida la búsqueda con IA) |
| Usuario | Todo lo anterior + publicar, editar y borrar sus planes, comentar, calificar y reportar |
| Admin | Todo lo anterior + revisar reportes y ocultar o restaurar contenido |

- Registro: `nombre` (2–60 caracteres), `email` (único, se guarda en minúsculas), `contraseña` (mínimo 8 caracteres, al menos una letra y un número).
- Las contraseñas se guardan con bcrypt (10 rondas). Nunca se devuelven en ninguna respuesta.
- El admin se crea con el script `npm run seed:admin` (issue #4), que también reutiliza la semilla general. No existe un endpoint para volverse admin.
- **Fuera del MVP:** verificación de correo, recuperar contraseña, iniciar sesión con Google y eliminar la cuenta.

### Sesión
- Token de acceso (JWT): dura **15 minutos** y el frontend lo guarda **solo en memoria** (nunca en `localStorage`).
- Token de refresco: dura **7 días** y viaja en una cookie `httpOnly`, `Secure`, `SameSite=Lax` y `path=/api/auth`.
- En la base de datos se guarda solo el **hash** del token de refresco (una sesión activa por usuario). Al cerrar sesión se borra.
- Al recargar la página, el frontend llama a `POST /api/auth/refresh` para recuperar la sesión.

## 2. Catálogos (tablas fijas, se cargan en la migración inicial)

**Categorías** (`slug` – nombre): `comida` – Comida y bebida · `cultura` – Cultura y arte · `naturaleza` – Naturaleza y aire libre · `playa` – Playa y río · `rumba` – Rumba y música · `deporte` – Deporte · `familiar` – En familia · `compras` – Compras y mercados

**Zonas** (`slug` – nombre): `riomar` – Riomar · `norte-centro-historico` – Norte-Centro Histórico · `suroccidente` – Suroccidente · `suroriente` – Suroriente · `metropolitana` – Metropolitana · `puerto-colombia` – Puerto Colombia · `soledad` – Soledad · `malambo` – Malambo

**Ideal para** (`slug`): `pareja` · `amigos` · `familia` · `solo`

Los catálogos se exponen en `GET /api/categorias`, `GET /api/zonas` y `GET /api/ideal-para`. El frontend **nunca** escribe estas listas a mano: siempre las pide a la API.

## 3. Planes

| Campo | Regla |
|---|---|
| `titulo` | 5–80 caracteres |
| `descripcion` | 20–1000 caracteres |
| `categoria` | Una, del catálogo |
| `zona` | Una, del catálogo (la zona principal del plan) |
| `idealPara` | Uno o más valores del catálogo |
| `costoPorPersona` | Entero en pesos colombianos (COP), de 0 a 2.000.000. **0 = gratis**. Nunca con decimales |
| `duracionMinutos` | Entero de 30 a 720 |
| `estado` | `publicado` u `oculto` (solo lo cambia un admin a través de un reporte) |
| `esMuestra` | `true` en los planes de la semilla. La app muestra «Plan de muestra · equipo QuéPlan» |
| `paradas` | De 1 a 8, ordenadas |
| `fotos` | De 0 a 5 |

**Rangos de presupuesto** (los usa el filtro y la IA):

| Rango | `costoPorPersona` |
|---|---|
| `gratis` | 0 |
| `economico` | 1 – 30.000 |
| `moderado` | 30.001 – 80.000 |
| `alto` | más de 80.000 |

- Solo el autor edita o borra su plan. Borrar un plan borra también sus paradas, fotos (también en Cloudinary), comentarios, calificaciones y reportes.
- Un plan `oculto` no aparece en el feed, la búsqueda ni el perfil público. El autor y los admins sí lo ven, con un aviso.

### Paradas
| Campo | Regla |
|---|---|
| `orden` | 1..n, sin huecos ni repetidos |
| `nombre` | 3–80 caracteres |
| `direccion` | 5–150 caracteres |
| `nota` | Opcional, máximo 200 caracteres |
| `latitud` / `longitud` | Opcionales (se reservan para una mejora futura) |

- **El enlace a Google Maps no se guarda**: el frontend lo arma así:
  `https://www.google.com/maps/search/?api=1&query=` + `encodeURIComponent(nombre + ", " + direccion + ", Barranquilla")`

### Fotos
- Máximo **5** por plan, máximo **5 MB** cada una, solo **JPG, PNG o WebP** (se valida el tipo real del archivo, no solo la extensión).
- Se guardan en Cloudinary; en la base de datos se guardan `url`, `publicId`, `orden`, `credito` y `licencia`.
- La primera foto (`orden = 1`) es la portada. Si el plan no tiene fotos, el frontend muestra la ilustración de su categoría.
- `credito`: opcional; si va vacío, se muestra el nombre del autor del plan. `licencia`: opcional, pero **obligatoria si `esMuestra = true`** (por ejemplo `CC BY-SA 4.0` o `Unsplash License`).
- Prohibido usar imágenes de Google Imágenes o de sitios web sin licencia.

## 4. Comentarios
- 1–500 caracteres. Solo usuarios con sesión.
- El autor edita o borra su comentario. Un comentario editado muestra «(editado)».
- Un admin oculta un comentario confirmando un reporte.

## 5. Calificaciones
- Entero de **1 a 5**. Solo usuarios con sesión.
- **Una calificación por usuario y plan**: si el usuario vuelve a calificar, se actualiza la anterior (`PUT /api/planes/:id/calificacion`).
- **No se puede calificar un plan propio.**
- El detalle del plan muestra el promedio (1 decimal) y la cantidad de calificaciones. El promedio se calcula con SQL; no se guarda.

## 6. Reportes y moderación
- Se reporta un **plan** o un **comentario** con un `motivo`: `spam`, `ofensivo`, `informacion_falsa` u `otro`. El `detalle` es opcional (máximo 300 caracteres) y obligatorio si el motivo es `otro`.
- Un usuario no puede reportar dos veces lo mismo (responde **409**). No se puede reportar contenido propio.
Estados: `pendiente` → `confirmado` (el contenido pasa a oculto) o `descartado`.
- Al confirmar un reporte, el contenido asociado se oculta y todos los demás reportes en estado `pendiente` que apunten al mismo contenido —el mismo `plan_id` o el mismo `comentario_id`— también pasan a `confirmado`. Los reportes que ya estén `descartado` no cambian.
- El admin puede restaurar un contenido oculto. Restaurarlo no modifica retroactivamente los estados de los reportes confirmados.
- Los reportes confirmados de los últimos 30 días cuentan para la reputación del autor.

## 7. Ranking del feed (lo calcula el servicio C#)

Para cada plan publicado:

```
bayes    = (v / (v + m)) * R + (m / (v + m)) * C
novedad  = 0.5 * max(0, 1 - diasDesdePublicacion / 14)
puntaje  = redondear(bayes + novedad, 4)
```

- `R` = promedio de calificaciones del plan; `v` = número de calificaciones del plan.
- `diasDesdePublicacion` = (`ahora` − `publicadoEn`) en días **con decimales** (horas / 24). `ahora` lo envía NestJS en la petición para que el cálculo sea reproducible en los tests.
- Se redondea solo el resultado final (`bayes` y `novedad` se suman sin redondear).
- `m` = **5** (votos de confianza); `C` = promedio de **todas** las calificaciones de la plataforma (3.5 si todavía no hay ninguna).
- Un plan sin calificaciones tiene `bayes = C`.
- Por qué: con esta fórmula, un plan con un solo voto de 5 no supera a uno con 40 votos de 4,6, y un plan nuevo tiene una ventaja pequeña durante sus primeras dos semanas.
- NestJS envía los datos (`R`, `v`, `publicadoEn`, `m`, `C`) y C# devuelve el puntaje. C# **no** consulta la base de datos.
- El puntaje se **guarda** en `planes.puntaje` junto con `puntaje_calculado_en`, y el feed ordena por esa columna (luego por fecha de publicación, de la más nueva a la más vieja).
- Se recalculan **todos** los puntajes cuando: se publica u oculta un plan, cambia una calificación, o se pide el feed y el último cálculo tiene más de **60 minutos** (la novedad cambia con el tiempo).
- Si el servicio C# no responde en **2 segundos**, NestJS usa el adaptador local con la misma fórmula y lo registra en el log.

## 8. Reputación y niveles (lo calcula el servicio C#)

Datos de cada usuario que NestJS envía a C#:
- `planesPublicados`: sus planes en estado `publicado`.
- `calificacionesDadas`: calificaciones que ha hecho a planes de otros.
- `promedioRecibido` y `votosRecibidos`: promedio y cantidad de **todas** las calificaciones recibidas en sus planes.
- `reportesConfirmados30d`: reportes confirmados contra su contenido en los últimos 30 días.

C# calcula `promedioAjustado` con la fórmula `bayes` de la sección 7 (`m = 5`, mismo `C`) usando `promedioRecibido` y `votosRecibidos`.

Los niveles se evalúan **de arriba hacia abajo** y se asigna el primero que se cumpla:

| Nivel (`slug`) | Requisitos |
|---|---|
| Referente (`referente`) | planes ≥ 15, promedioAjustado ≥ 4.3 y reportesConfirmados30d = 0 |
| Guía local (`guia-local`) | planes ≥ 8 y promedioAjustado ≥ 4.0 |
| Explorador activo (`explorador-activo`) | planes ≥ 3 y calificacionesDadas ≥ 5 |
| Nuevo explorador (`nuevo-explorador`) | al registrarse (sin requisitos) |

- C# devuelve el nivel actual, el siguiente nivel (`null` si ya es Referente) y lo que falta para el siguiente, con **exactamente** estos textos:
  - `Publicar {n} plan(es) más`
  - `Dar {n} calificación(es) más`
  - `Subir tu promedio ajustado a {objetivo} (actual {actual})`, con 2 decimales y punto decimal, por ejemplo `Subir tu promedio ajustado a 4.00 (actual 3.87)`
  - `No tener reportes confirmados en los últimos 30 días`

  Solo se listan los requisitos del **siguiente** nivel que aún no se cumplen, en el orden de arriba.
- El nivel se **guarda** en `usuarios.nivel` y se recalcula cuando el usuario publica u oculta un plan, da una calificación, recibe una calificación o recibe un reporte confirmado.
- La insignia que se ve en las tarjetas del feed es ese nivel guardado (así no se llama a C# por cada tarjeta).

## 9. Búsqueda con IA

1. El usuario escribe una frase de 3 a 200 caracteres. Ejemplo: «plan barato para ir en pareja por Riomar».
2. NestJS le pide a la IA que convierta la frase **solo** a este JSON (todo opcional):
   ```json
   { "categoria": "comida", "zona": "riomar", "rango": "economico", "idealPara": "pareja", "texto": "atardecer" }
   ```
   El prompt incluye los `slug` válidos de los catálogos.
3. NestJS **valida** el JSON: lo que no sea un `slug` válido se descarta. Luego busca con los mismos filtros del feed.
4. La respuesta incluye `filtrosAplicados` y `fuente`: `"ia"` o `"texto"`.
- **La IA nunca escribe resultados**: solo traduce la frase a filtros. Todos los planes, lugares y precios vienen de la base de datos.
- Si la IA falla, tarda más de 8 segundos, no hay API key o se acabó la cuota, se hace una búsqueda de texto normal (título, descripción y nombres de paradas) y `fuente = "texto"`.
- Las búsquedas repetidas (texto normalizado: minúsculas, sin tildes ni espacios dobles) se guardan en caché 24 horas para ahorrar cuota.
- Límite de 10 búsquedas por minuto por IP.
- Palabras de tiempo como «hoy» o «el sábado» se ignoran: el MVP no maneja horarios ni fechas.

## 10. Datos semilla
- 30 planes reales de Barranquilla y su área metropolitana (5 por integrante, en zonas distintas), todos con `esMuestra = true`.
- Usuarios de semilla: 1 admin y 6 usuarios «equipo QuéPlan». Sus calificaciones y comentarios también se marcan como de muestra.
- Fotos: Wikimedia Commons, Unsplash, Pexels o fotos propias, siempre con `credito` y `licencia`.
- El script es idempotente: ejecutarlo dos veces no duplica nada.

## 11. Casos de referencia (los tests de C# y del adaptador local deben dar lo mismo)

Con `m = 5`, `C = 4.0` y `ahora = 2026-12-20T12:00:00Z`:

| Plan | R | v | Días desde publicación | bayes | novedad | puntaje |
|---|---|---|---|---|---|---|
| A | 5 | 1 | 30 | 4.1667 | 0 | **4.1667** |
| B | 4.6 | 40 | 30 | 4.5333 | 0 | **4.5333** |
| C | — | 0 | 0 | 4.0 | 0.5 | **4.5** |
| D | 3 | 10 | 7 | 3.3333 | 0.25 | **3.5833** |
| E | 4 | 2 | 20 | 4.0 | 0 | **4.0** |

Orden esperado del feed: B, C, A, E, D. Por eso un plan con un solo voto de 5 (A) queda por debajo de uno con 40 votos de 4,6 (B).

| Usuario | planes | calif. dadas | promedio / votos recibidos | reportes 30d | promedioAjustado | nivel | siguiente | faltantes |
|---|---|---|---|---|---|---|---|---|
| U1 | 2 | 10 | 5 / 3 | 0 | 4.375 | `nuevo-explorador` | `explorador-activo` | `Publicar 1 plan(es) más` |
| U2 | 3 | 5 | 3.8 / 10 | 0 | 3.8667 | `explorador-activo` | `guia-local` | `Publicar 5 plan(es) más`, `Subir tu promedio ajustado a 4.00 (actual 3.87)` |
| U3 | 8 | 0 | 4.5 / 20 | 0 | 4.4 | `guia-local` | `referente` | `Publicar 7 plan(es) más` |
| U4 | 20 | 3 | 4.8 / 50 | 1 | 4.7273 | `guia-local` | `referente` | `No tener reportes confirmados en los últimos 30 días` |
| U5 | 0 | 0 | — / 0 | 0 | 4.0 | `nuevo-explorador` | `explorador-activo` | `Publicar 3 plan(es) más`, `Dar 5 calificación(es) más` |

## 12. Fuera del alcance del MVP
Mapas interactivos, chat, notificaciones, seguir usuarios, favoritos, valorar perfiles, horarios y fechas de eventos, pagos, app móvil nativa, traducir el contenido que escriben los usuarios (solo se traduce la interfaz), recuperar contraseña y verificar correo.
Si algo de esta lista parece necesario, se propone en la daily: **no se programa por iniciativa propia**.
