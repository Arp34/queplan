# Historias de usuario — QuéPlan

**Producto:** QuéPlan  
**Contexto:** Barranquilla y su área metropolitana  
**Responsable de producto:** Juan (Product Owner)  
**Fuente funcional:** [`docs/reglas-de-negocio.md`](reglas-de-negocio.md)

## 1. Propósito y convenciones

Este documento expresa qué necesitan los usuarios de QuéPlan y cómo se comprobará que cada necesidad está resuelta. Las historias deben interpretarse junto con las reglas de negocio, que son la fuente única de verdad del producto.

**Formato:** «Como [tipo de usuario], quiero [necesidad] para [beneficio]».

**Prioridades MoSCoW:**

- **Must:** imprescindible para que el MVP cumpla su propósito y pueda demostrarse.
- **Should:** importante y esperado, pero puede aplazarse si el tiempo del sprint no alcanza.
- **Could:** mejora deseable que solo se incluye si queda capacidad después de Must y Should.

Las referencias de issues indican dónde se implementa cada historia; no significan que todos los issues relacionados deban pertenecer al mismo PR.

## 2. Resumen de historias y trazabilidad

| ID | Historia | Actor principal | Prioridad | Issues relacionados |
|---|---|---|---|---|
| HU-01 | Explorar el feed público y aplicar filtros | Visitante | Must | #17, #18, #20, #24 |
| HU-02 | Consultar el detalle de un plan | Visitante | Must | #13, #14, #15, #17, #24 |
| HU-03 | Buscar planes mediante lenguaje natural | Visitante / usuario | Must | #18, #22, #27 |
| HU-04 | Crear una cuenta | Visitante | Must | #4, #24 |
| HU-05 | Iniciar, mantener y cerrar sesión | Usuario | Must | #4, #24 |
| HU-06 | Publicar un plan con paradas ordenadas | Usuario | Must | #13, #25 |
| HU-07 | Agregar fotografías a un plan | Usuario | Must | #14, #25 |
| HU-08 | Editar o eliminar mis planes | Usuario | Must | #13, #25 |
| HU-09 | Comentar un plan | Usuario | Must | #15, #26 |
| HU-10 | Calificar un plan | Usuario | Must | #15, #17, #20, #26 |
| HU-11 | Consultar un perfil y su reputación | Visitante / usuario | Should | #17, #19, #21, #28 |
| HU-12 | Editar mi perfil | Usuario | Should | #14, #19, #28 |
| HU-13 | Reportar contenido inapropiado | Usuario | Must | #16, #26 |
| HU-14 | Revisar reportes y moderar contenido | Administrador | Should | #16, #28 |
| HU-15 | Personalizar idioma y presentación de la interfaz | Visitante / usuario | Should | #29 |

## 3. Historias de usuario y criterios de aceptación

### HU-01 — Explorar el feed público y aplicar filtros

**Como** visitante, **quiero** explorar los planes publicados y filtrarlos por sus características, **para** encontrar experiencias que se ajusten a mis intereses y presupuesto sin tener que crear una cuenta.

**Prioridad:** Must  
**Issues:** #17, #18, #20, #24

**Criterios de aceptación**

1. **Dado** que no he iniciado sesión, **cuando** ingreso al feed, **entonces** puedo consultar los planes cuyo estado sea `publicado`, sin recibir planes ocultos.
2. **Dado** que estoy en el feed, **cuando** selecciono uno o varios filtros de categoría, zona, rango de presupuesto o `idealPara`, **entonces** solo aparecen los planes que cumplen simultáneamente todos los filtros seleccionados.
3. **Dado** que hay más planes que los mostrados en una página, **cuando** solicito más resultados, **entonces** recibo la siguiente página sin duplicar los registros anteriores.
4. **Dado** que se muestran tarjetas de planes, **cuando** consulto una tarjeta, **entonces** puedo identificar el título, categoría, zona, presupuesto o rango, promedio y cantidad de calificaciones, autor y nivel del autor.
5. **Dado** que existen planes publicados con puntajes diferentes, **cuando** se carga el feed, **entonces** aparecen ordenados por puntaje descendente y, en caso de empate, por fecha de publicación más reciente.

### HU-02 — Consultar el detalle de un plan

**Como** visitante, **quiero** consultar la información completa de un plan, **para** decidir si quiero realizarlo y conocer sus paradas, costo y valoración.

**Prioridad:** Must  
**Issues:** #13, #14, #15, #17, #24

**Criterios de aceptación**

1. **Dado** que un plan está publicado, **cuando** abro su detalle, **entonces** veo su descripción, categoría, zona, presupuesto, duración, público recomendado, paradas ordenadas, fotografías disponibles y datos públicos de su autor.
2. **Dado** que el plan tiene fotografías, **cuando** consulto el detalle, **entonces** puedo verlas con su crédito correspondiente; si el crédito está vacío se muestra el nombre del autor, y la primera fotografía es la portada.
3. **Dado** que el plan no tiene fotografías, **cuando** consulto el detalle, **entonces** se muestra la ilustración correspondiente a su categoría.
4. **Dado** que el plan tiene calificaciones, **cuando** consulto el detalle, **entonces** veo su promedio con un decimal y el total de calificaciones; si no tiene calificaciones, se indica «Sin valoraciones todavía» y el total es 0, sin mostrar un promedio numérico.
5. **Dado** que una parada tiene nombre y dirección, **cuando** selecciono «Abrir en Google Maps», **entonces** se abre una búsqueda externa de Google Maps construida con esos datos; no se muestra un mapa embebido.
6. **Dado** que un plan está oculto, **cuando** lo consulta alguien que no es su autor ni administrador, **entonces** el sistema no revela el contenido y responde como recurso no disponible.

### HU-03 — Buscar planes mediante lenguaje natural

**Como** visitante o usuario, **quiero** escribir una frase cotidiana sobre el plan que busco, **para** encontrar opciones sin tener que conocer de antemano todos los filtros.

**Prioridad:** Must  
**Issues:** #18, #22, #27

**Criterios de aceptación**

1. **Dado** que escribo una frase válida de entre 3 y 200 caracteres, **cuando** envío la búsqueda, **entonces** el sistema interpreta únicamente filtros compatibles con los catálogos y rangos permitidos.
2. **Dado** que la búsqueda reconoce filtros, **cuando** presenta los resultados, **entonces** estos provienen de planes reales de la base de datos y cumplen los filtros aplicados.
3. **Dado** que la IA devuelve un valor de catálogo o rango que no existe, **cuando** NestJS valida la respuesta, **entonces** descarta ese valor y nunca lo utiliza como filtro válido.
4. **Dado** que la IA no está disponible, no tiene clave, supera 8 segundos o falla, **cuando** envío una búsqueda, **entonces** el sistema realiza una búsqueda de texto normal y señala `fuente = texto`.
5. **Dado** que la búsqueda devuelve resultados, **cuando** los consulto, **entonces** veo los mismos tipos de tarjetas y reglas de visibilidad del feed normal.

### HU-04 — Crear una cuenta

**Como** visitante, **quiero** registrarme en QuéPlan, **para** poder publicar planes y participar en la comunidad.

**Prioridad:** Must  
**Issues:** #4, #24

**Criterios de aceptación**

1. **Dado** que ingreso un nombre de 2 a 60 caracteres, un correo válido no registrado y una contraseña que cumple la política, **cuando** envío el formulario de registro, **entonces** se crea mi cuenta.
2. **Dado** que mi contraseña tiene al menos 8 caracteres, una letra y un número, **cuando** me registro, **entonces** el sistema almacena únicamente su hash usando bcrypt con 10 rondas y nunca devuelve la contraseña.
3. **Dado** que ingreso un correo ya registrado, **cuando** intento registrarme, **entonces** recibo un error de conflicto y no se crea una cuenta duplicada.
4. **Dado** que mi cuenta acaba de crearse, **cuando** consulto mi usuario, **entonces** mi rol inicial es `usuario` y mi nivel inicial es `nuevo-explorador`.
5. **Dado** que el formulario de registro recibe datos del cliente, **cuando** alguien intenta enviar `rol = admin`, **entonces** el backend no permite elevar privilegios mediante el registro público.

### HU-05 — Iniciar, mantener y cerrar sesión

**Como** usuario registrado, **quiero** iniciar sesión, conservar mi sesión al recargar la aplicación y poder cerrarla, **para** utilizar las funciones privadas de manera segura.

**Prioridad:** Must  
**Issues:** #4, #24

**Criterios de aceptación**

1. **Dado** que tengo una cuenta y credenciales correctas, **cuando** inicio sesión, **entonces** recibo un token de acceso de 15 minutos y el token de refresco de 7 días se establece en una cookie `httpOnly`, `Secure` en producción, `SameSite=Lax` y `path=/api/auth`; el token de acceso se mantiene solo en memoria del frontend.
2. **Dado** que recargo la aplicación y mi token de refresco sigue vigente, **cuando** el frontend solicita renovar la sesión, **entonces** recupero mi sesión sin volver a ingresar mis credenciales.
3. **Dado** que cierro sesión, **cuando** el backend procesa la solicitud, **entonces** invalida la sesión eliminando el hash del token de refresco almacenado.
4. **Dado** que ingreso credenciales incorrectas, **cuando** intento iniciar sesión, **entonces** recibo una respuesta no autorizada sin revelar si el correo existe.
5. **Dado** que una ruta requiere autenticación o rol de administrador, **cuando** un usuario no autorizado intenta acceder, **entonces** recibe 401 si no tiene sesión o 403 si no tiene el rol requerido.
6. **Dado** que alguien realiza intentos de registro o inicio de sesión repetidos, **cuando** supera cinco intentos en un minuto, **entonces** el sistema limita las solicitudes conforme a las reglas de autenticación.

### HU-06 — Publicar un plan con paradas ordenadas

**Como** usuario registrado, **quiero** publicar un plan con sus datos y recorrido, **para** compartir una experiencia que otras personas puedan descubrir.

**Prioridad:** Must  
**Issues:** #13, #25

**Criterios de aceptación**

1. **Dado** que he iniciado sesión, **cuando** publico un plan con título, descripción, categoría, zona, presupuesto, duración, público recomendado y entre 1 y 8 paradas, **entonces** el plan queda asociado a mi usuario y se crea con estado `publicado`.
2. **Dado** que ingreso el título y la descripción, **cuando** no cumplen los rangos de 5 a 80 y de 20 a 1000 caracteres respectivamente, **entonces** el sistema rechaza el formulario e identifica los campos inválidos.
3. **Dado** que ingreso un presupuesto, **cuando** no es un entero entre 0 y 2.000.000 COP, **entonces** el sistema rechaza el plan; el valor 0 representa un plan gratis.
4. **Dado** que ingreso una duración, **cuando** no es un entero entre 30 y 720 minutos, **entonces** el sistema rechaza el plan.
5. **Dado** que agrego paradas, **cuando** las guardo, **entonces** quedan ordenadas consecutivamente desde 1, sin huecos ni posiciones repetidas, y cada una contiene nombre y dirección válidos.
6. **Dado** que elijo categoría, zona y uno o más valores de `idealPara`, **cuando** envío el plan, **entonces** todos los valores existen en los catálogos oficiales.

### HU-07 — Agregar fotografías a un plan

**Como** autor de un plan, **quiero** agregar fotografías con su crédito y licencia, **para** mostrar visualmente la experiencia que estoy compartiendo.

**Prioridad:** Must  
**Issues:** #14, #25

**Criterios de aceptación**

1. **Dado** que soy el autor de un plan, **cuando** subo una fotografía JPG, PNG o WebP de máximo 5 MB, **entonces** se almacena en Cloudinary y sus datos quedan asociados al plan.
2. **Dado** que la fotografía no cumple el tipo real permitido o supera 5 MB, **cuando** intento subirla, **entonces** el sistema la rechaza aunque su extensión aparente ser válida.
3. **Dado** que el plan ya tiene cinco fotografías, **cuando** intento subir una sexta, **entonces** el sistema rechaza la operación.
4. **Dado** que una fotografía se agrega al plan, **cuando** guardo su información, **entonces** su orden es único y consecutivo; la fotografía con orden 1 se usa como portada.
5. **Dado** que un plan está marcado como `esMuestra`, **cuando** se agrega una fotografía, **entonces** se exige indicar su licencia; para otros planes, la licencia es opcional y el crédito también puede omitirse.
6. **Dado** que soy el autor del plan, **cuando** elimino una fotografía, **entonces** se elimina también del almacenamiento Cloudinary y se actualiza el orden de las fotografías restantes.

### HU-08 — Editar o eliminar mis planes

**Como** autor de un plan, **quiero** modificar o eliminar mis publicaciones, **para** mantener actualizada la información que compartí.

**Prioridad:** Must  
**Issues:** #13, #25

**Criterios de aceptación**

1. **Dado** que soy el autor de un plan, **cuando** envío cambios válidos, **entonces** se actualizan los datos del plan y, si envío una nueva lista de paradas, esta reemplaza la lista anterior respetando el orden.
2. **Dado** que intento editar un plan de otro usuario, **cuando** envío la solicitud, **entonces** el backend responde 403 y no modifica el plan.
3. **Dado** que intento eliminar un plan de otro usuario, **cuando** envío la solicitud, **entonces** el backend responde 403 y no elimina contenido.
4. **Dado** que elimino mi propio plan, **cuando** se completa la operación, **entonces** se eliminan sus paradas, fotografías, relaciones `plan_ideal_para`, comentarios, calificaciones y reportes; sus archivos de fotografía también se borran de Cloudinary.

### HU-09 — Comentar un plan

**Como** usuario registrado, **quiero** escribir comentarios en planes de otras personas y administrar mis propios comentarios, **para** compartir opiniones y aportar información a la comunidad.

**Prioridad:** Must  
**Issues:** #15, #26

**Criterios de aceptación**

1. **Dado** que he iniciado sesión y consulto un plan visible, **cuando** publico un comentario de 1 a 500 caracteres, **entonces** el comentario queda asociado al plan y a mi usuario.
2. **Dado** que consulto los comentarios de un plan, **cuando** se muestran los resultados, **entonces** aparecen paginados del más nuevo al más antiguo y no se incluyen los comentarios ocultos.
3. **Dado** que soy autor de un comentario, **cuando** lo edito, **entonces** se actualiza el texto y la interfaz indica que fue editado.
4. **Dado** que soy autor de un comentario, **cuando** lo elimino, **entonces** deja de aparecer en el detalle del plan.
5. **Dado** que intento editar o eliminar el comentario de otra persona, **cuando** envío la solicitud, **entonces** el backend rechaza la operación por falta de permisos.
6. **Dado** que un comentario está oculto por moderación, **cuando** un visitante consulta los comentarios, **entonces** ese comentario no aparece.

### HU-10 — Calificar un plan

**Como** usuario registrado, **quiero** calificar un plan de otra persona y actualizar mi calificación cuando cambie mi opinión, **para** aportar una señal útil a la comunidad y al ranking.

**Prioridad:** Must  
**Issues:** #15, #17, #20, #26

**Criterios de aceptación**

1. **Dado** que he iniciado sesión y el plan pertenece a otra persona, **cuando** envío una calificación entera entre 1 y 5, **entonces** se registra mi calificación.
2. **Dado** que ya califiqué ese plan, **cuando** envío una nueva calificación, **entonces** se actualiza la anterior y sigue existiendo una sola calificación mía para ese plan.
3. **Dado** que el plan es mío, **cuando** intento calificarlo, **entonces** el sistema rechaza la operación con 403.
4. **Dado** que se crea o actualiza una calificación, **cuando** consulto el detalle del plan, **entonces** el promedio y el total reflejan el cambio.
5. **Dado** que cambia una calificación, **cuando** se actualiza el ranking, **entonces** se recalcula el puntaje correspondiente según las reglas de negocio.

### HU-11 — Consultar un perfil y su reputación

**Como** visitante o usuario, **quiero** consultar el perfil público de una persona, **para** conocer su contribución a QuéPlan y encontrar otros planes publicados por ella.

**Prioridad:** Should  
**Issues:** #17, #19, #21, #28

**Criterios de aceptación**

1. **Dado** que conozco el identificador público de un usuario, **cuando** consulto su perfil, **entonces** veo su nombre, biografía, fotografía si existe, nivel, progreso hacia el siguiente nivel y contadores públicos.
2. **Dado** que consulto el perfil de otra persona, **cuando** se devuelve la información, **entonces** su correo electrónico y datos privados no se exponen.
3. **Dado** que un usuario tiene planes publicados, **cuando** consulto su perfil, **entonces** puedo ver sus planes mediante el feed filtrado por su autor.
4. **Dado** que el usuario cumple o deja de cumplir condiciones de reputación, **cuando** el sistema actualiza su nivel, **entonces** el perfil refleja el nivel y los requisitos pendientes definidos en las reglas de negocio.

### HU-12 — Editar mi perfil

**Como** usuario registrado, **quiero** actualizar mi información pública, **para** mantener mi perfil vigente y reconocible para la comunidad.

**Prioridad:** Should  
**Issues:** #14, #19, #28

**Criterios de aceptación**

1. **Dado** que he iniciado sesión, **cuando** actualizo mi nombre o biografía con datos válidos, **entonces** los cambios se guardan en mi propio perfil.
2. **Dado** que la biografía supera 300 caracteres, **cuando** intento guardarla, **entonces** el sistema rechaza el dato y muestra una validación comprensible.
3. **Dado** que intento modificar el perfil de otro usuario, **cuando** envío la solicitud, **entonces** el backend rechaza la operación.
4. **Dado** que la funcionalidad de fotografía de perfil está disponible, **cuando** subo una imagen permitida, **entonces** se almacena usando el servicio de fotos sin exponer credenciales de Cloudinary al frontend.

### HU-13 — Reportar contenido inapropiado

**Como** usuario registrado, **quiero** reportar un plan o comentario que incumpla las reglas, **para** ayudar a mantener una comunidad útil y respetuosa.

**Prioridad:** Must  
**Issues:** #16, #26

**Criterios de aceptación**

1. **Dado** que he iniciado sesión y el contenido pertenece a otra persona, **cuando** lo reporto, **entonces** puedo seleccionar uno de estos motivos: `spam`, `ofensivo`, `informacion_falsa` u `otro`.
2. **Dado** que selecciono el motivo `otro`, **cuando** envío el reporte sin detalle, **entonces** el sistema lo rechaza; el detalle no puede superar 300 caracteres.
3. **Dado** que ya reporté el mismo contenido, **cuando** intento reportarlo de nuevo, **entonces** el sistema responde 409 y no crea un reporte duplicado.
4. **Dado** que intento reportar mi propio contenido, **cuando** envío el reporte, **entonces** el sistema rechaza la operación.
5. **Dado** que reporto un plan o comentario, **cuando** se guarda el reporte, **entonces** queda pendiente de revisión y asociado a un único objetivo: el plan o el comentario, nunca ambos.

### HU-14 — Revisar reportes y moderar contenido

**Como** administrador, **quiero** revisar los reportes pendientes y confirmar, descartar o restaurar contenido, **para** aplicar las reglas de convivencia de QuéPlan.

**Prioridad:** Should  
**Issues:** #16, #28

**Criterios de aceptación**

1. **Dado** que tengo rol de administrador, **cuando** ingreso a la sección de reportes, **entonces** veo los reportes pendientes con una vista previa del contenido y la cantidad de reportes asociados.
2. **Dado** que un reporte está pendiente, **cuando** lo confirmo, **entonces** el plan pasa a `oculto` o el comentario queda oculto, según corresponda.
3. **Dado** que un reporte está pendiente, **cuando** lo descarto, **entonces** su estado cambia a `descartado` y el contenido no se oculta por ese reporte.
4. **Dado** que un administrador confirma un reporte sobre un plan o comentario, **cuando** existen otros reportes pendientes que apuntan al mismo contenido, **entonces** todos esos reportes pendientes también pasan a estado `confirmado`; los reportes descartados no cambian.
5. **Dado** que un contenido está oculto, **cuando** un administrador lo restaura, **entonces** vuelve a ser visible conforme a su estado y reglas originales.
6. **Dado** que un usuario sin rol de administrador intenta consultar o modificar la moderación, **cuando** realiza la solicitud, **entonces** el backend responde 403.

### HU-15 — Personalizar idioma y presentación de la interfaz

**Como** visitante o usuario, **quiero** cambiar el idioma y las opciones visuales de la interfaz, **para** usar QuéPlan con mayor comodidad y legibilidad.

**Prioridad:** Should  
**Issues:** #29

**Criterios de aceptación**

1. **Dado** que uso la aplicación, **cuando** selecciono español o inglés, **entonces** los textos de la interfaz cambian al idioma seleccionado.
2. **Dado** que selecciono el modo oscuro o el modo adulto mayor, **cuando** navego por las pantallas, **entonces** se aplican los estilos correspondientes sin perder legibilidad.
3. **Dado** que cambio idioma o modo visual, **cuando** recargo la aplicación, **entonces** mis preferencias continúan aplicadas.
4. **Dado** que activo el idioma inglés, **cuando** consulto planes o comentarios escritos por usuarios, **entonces** el contenido generado por usuarios permanece en su idioma original; solo se traduce la interfaz.
5. **Dado** que se evalúa la accesibilidad de las pantallas principales, **cuando** se ejecuta Lighthouse en feed y detalle, **entonces** la puntuación de accesibilidad es al menos 90.

## 4. Trazabilidad de prioridades del backlog

La siguiente propuesta alinea las etiquetas existentes con las prioridades de las historias. Debe revisarse con el equipo en la daily antes de modificar etiquetas en GitHub.

| Issue | Trabajo | Prioridad propuesta | Etiqueta esperada | Justificación |
|---|---|---|---|---|
| #4 | Autenticación, sesión y roles | Must | `prioridad: alta` | Necesario para registrar usuarios y ejecutar el flujo CP-01. |
| #13 | Planes y paradas | Must | `prioridad: alta` | Publicación y consulta de planes. |
| #14 | Fotos de planes | Must | `prioridad: alta` | CP-01 exige publicar una foto; también soporta el detalle. |
| #15 | Comentarios y calificaciones | Must | `prioridad: alta` | Interacción central y calificación de CP-01. |
| #16 | Reportes y moderación (API) | Must | `prioridad: alta` | Habilita el reporte y las reglas de seguridad del contenido. |
| #17 | Adaptadores de ranking y reputación | Must | `prioridad: alta` | Puntajes y niveles que muestra el producto. |
| #18 | Feed público y filtros | Must | `prioridad: alta` | Descubrimiento público y búsqueda del plan en CP-01. |
| #19 | Perfiles | Should | `prioridad: media` | Amplía la consulta y edición del perfil; el nivel en tarjetas se cubre en el feed. |
| #20 | Motor de ranking C# | Must | `prioridad: alta` | Calcula el orden del feed con la fórmula definida. |
| #21 | Motor de reputación C# | Must | `prioridad: alta` | Calcula el nivel que aparece asociado al autor. |
| #22 | Búsqueda con IA | Must | `prioridad: alta` | Capacidad diferenciadora definida en las reglas de negocio. |
| #23 | Datos semilla | Must | `prioridad: alta` | Proporciona contenido real de Barranquilla para la demo y validación. |
| #24 | Login, registro, feed y detalle (frontend) | Must | `prioridad: alta` | Interfaz del flujo principal. |
| #25 | Crear y editar un plan (frontend) | Must | `prioridad: alta` | Permite completar el flujo de publicación. |
| #26 | Interacción desde el detalle (frontend) | Must | `prioridad: alta` | Permite comentar, calificar y reportar. |
| #27 | Pantalla de búsqueda con IA | Must | `prioridad: alta` | Expone la búsqueda en lenguaje natural en la interfaz. |
| #28 | Pantallas de perfil y moderación | Should | `prioridad: media` | Vistas secundarias que pueden completarse después del flujo principal. |
| #29 | Inglés, modo oscuro y modo adulto mayor | Should | `prioridad: media` | Mejora accesibilidad y alcance, pero no bloquea CP-01. |
| #46 | Requerimientos funcionales y no funcionales | Must | `prioridad: alta` | Entregable académico y base del documento técnico. |

**Nota:** #12 es la issue de este documento. Las issues de infraestructura y modelo de datos #1, #2, #3, #5 y #6 están cerradas. Las issues #8 (servicio ASP.NET Core / ranking), asignada a Emanuel, y #9 (endpoint de reputación), asignada a Eider, siguen abiertas en el Sprint 1; se mantienen trazadas como trabajo pendiente y no se describen como completadas.

## 5. Fuera del alcance
No se deben crear historias para funcionalidades excluidas del MVP. En particular: mapas interactivos, chat, notificaciones, seguir usuarios, favoritos, valorar perfiles, horarios o fechas de eventos, pagos, aplicación móvil nativa, traducción del contenido generado por usuarios, recuperación de contraseña, verificación de correo, inicio de sesión con Google y eliminación de cuenta.

El enlace externo «Abrir en Google Maps» por parada sí está contemplado; no equivale a integrar un mapa interactivo.

## 6. Revisión con el equipo

Estas historias deben leerse en la daily para confirmar que todos entienden el comportamiento esperado. Los acuerdos, dudas y cambios aprobados se registran en el acta correspondiente. Si una historia contradice las reglas de negocio, prevalecen las reglas y se propone su cambio mediante el proceso acordado; no se modifica el alcance unilateralmente.