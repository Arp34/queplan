# Documento de producto — QuéPlan

**Proyecto:** QuéPlan  
**Eslogan:** Barranquilla se vive. Las experiencias se comparten.  
**Contexto geográfico:** Barranquilla y su área metropolitana  
**Product Owner:** Juan  
**Versión:** Borrador para revisión del equipo — diciembre de 2026

## 1. Resumen del producto

QuéPlan es una plataforma web comunitaria para descubrir, compartir y valorar planes y experiencias en Barranquilla y su área metropolitana. Cualquier persona puede explorar planes sin registrarse. Los usuarios con cuenta pueden publicar experiencias con fotografías, paradas, presupuesto aproximado y duración; también pueden comentar, calificar y reportar contenido.

El producto combina filtros tradicionales con una búsqueda en lenguaje natural. La inteligencia artificial no recomienda lugares por cuenta propia ni genera planes: interpreta la frase del usuario y la convierte en filtros válidos. Los resultados siempre proceden de planes reales almacenados en la plataforma. El ranking organiza los planes a partir de las calificaciones y la novedad; la reputación asigna niveles a los usuarios según sus aportes y las reglas definidas.

## 2. Problema y contexto

### 2.1 Problema que aborda

Una persona que quiere hacer algo en Barranquilla o sus alrededores necesita descubrir opciones, comparar información y decidir si una experiencia se ajusta a sus intereses, presupuesto y ubicación. Esa información puede encontrarse distribuida entre distintos canales y publicaciones, con formatos y niveles de detalle diferentes. Esto dificulta comparar rápidamente aspectos como el costo aproximado, la zona, la duración, las paradas de un recorrido y las opiniones de otras personas.

Desde el lado de quienes conocen la ciudad, compartir un recorrido o recomendar varios lugares también puede requerir explicar por separado dónde queda cada sitio, cuánto puede costar y para quién resulta adecuado.

QuéPlan aborda esta necesidad mediante un espacio común en el que los planes se describen con una estructura compartida y la comunidad puede descubrirlos y aportar información.

> **Alcance de esta descripción:** es la definición del problema que orienta el producto. No representa un estudio cuantitativo del mercado ni afirma cifras de usuarios, turismo o competidores. Cualquier dato de mercado que se agregue después debe contar con una fuente verificable.

### 2.2 Contexto local

El producto se concentra en Barranquilla y el área metropolitana, incluyendo zonas y municipios definidos en los catálogos del proyecto: Riomar, Norte-Centro Histórico, Suroccidente, Suroriente, Metropolitana, Puerto Colombia, Soledad y Malambo.

Los planes pueden corresponder a categorías como comida y bebida, cultura y arte, naturaleza y aire libre, playa y río, rumba y música, deporte, actividades familiares, compras y mercados. También se pueden organizar por público recomendado —pareja, amigos, familia o solo— y por rangos de presupuesto.

Esta estructura permite que la búsqueda parta de necesidades concretas: qué actividad realizar, en qué zona, para quién y con qué presupuesto.

## 3. Usuarios objetivo

| Tipo de usuario | Necesidad principal | Qué puede hacer |
|---|---|---|
| Visitante | Descubrir planes sin asumir el compromiso de crear una cuenta. | Consultar el feed, filtrar y buscar planes, ver detalles y perfiles públicos. |
| Usuario registrado | Compartir experiencias y participar en la comunidad. | Publicar, editar y eliminar sus planes; agregar fotos; comentar, calificar y reportar contenido; administrar su perfil. |
| Administrador | Mantener la convivencia y aplicar las reglas del producto. | Revisar reportes, confirmar o descartar reportes y ocultar o restaurar contenido. |

## 4. Propuesta de valor

**QuéPlan reúne en un solo lugar planes locales estructurados y compartidos por la comunidad para que las personas puedan descubrir qué hacer en Barranquilla y alrededores según sus intereses, zona y presupuesto.**

La propuesta se concreta en cinco elementos:

1. **Descubrimiento abierto:** el visitante puede explorar planes sin registrarse.
2. **Información comparable:** cada plan organiza datos como categoría, zona, presupuesto, duración, público recomendado, paradas y fotografías.
3. **Búsqueda natural con resultados controlados:** la IA interpreta la intención y la convierte en filtros; no inventa lugares, precios ni resultados.
4. **Señales de comunidad:** las calificaciones, el ranking y los niveles de reputación ayudan a ordenar y contextualizar las contribuciones.
5. **Participación responsable:** los usuarios pueden comentar y reportar, mientras los administradores moderan el contenido conforme a las reglas.

## 5. Objetivos del producto

### Objetivo general

Desarrollar una plataforma web comunitaria que facilite descubrir, compartir y valorar planes reales de Barranquilla y su área metropolitana, utilizando información estructurada, búsqueda por filtros y lenguaje natural, y mecanismos de reputación y moderación.

### Objetivos específicos

- Permitir que cualquier visitante explore planes publicados y consulte su información principal sin iniciar sesión.
- Facilitar la creación de planes con paradas ordenadas, información de presupuesto, duración y fotografías.
- Habilitar la participación de usuarios mediante comentarios, calificaciones y reportes.
- Organizar los resultados del feed mediante un ranking basado en las reglas de negocio acordadas.
- Reconocer la contribución de los usuarios mediante niveles de reputación calculados con criterios explícitos.
- Facilitar búsquedas por categoría, zona, presupuesto, público recomendado, texto y lenguaje natural.
- Proporcionar mecanismos de moderación para gestionar contenido reportado.

## 6. Alcance del producto

### 6.1 Incluido en el MVP

El MVP contempla las siguientes capacidades:

- **Exploración pública:** feed paginado de planes publicados, tarjetas con información principal y filtros por categoría, zona, rango de presupuesto, público recomendado y texto.
- **Detalle de planes:** descripción, costo, duración, categoría, zona, paradas, fotografías, promedio y cantidad de calificaciones, autor y nivel.
- **Búsqueda con IA:** interpretación de frases de 3 a 200 caracteres y conversión a filtros válidos; si la IA falla o no está disponible, se utiliza búsqueda de texto como respaldo.
- **Cuentas y sesión:** registro, inicio de sesión, renovación de sesión y cierre de sesión, con roles de usuario y administrador.
- **Publicación y gestión de planes:** crear, editar y eliminar planes propios, con entre 1 y 8 paradas ordenadas.
- **Fotografías:** entre 0 y 5 fotos por plan, almacenadas en Cloudinary, con validación de formato y tamaño y registro de crédito/licencia.
- **Interacción comunitaria:** comentarios y calificaciones de 1 a 5; cada usuario mantiene una calificación por plan y puede actualizarla.
- **Reportes y moderación:** reportar planes o comentarios; permitir que el administrador revise, confirme o descarte reportes y restaure contenido oculto.
- **Ranking y reputación:** cálculo de puntajes de planes y niveles de usuario mediante el servicio C#; NestJS conserva un cálculo local equivalente como respaldo.
- **Perfiles:** consulta de información pública del usuario, sus planes y su nivel; edición de la información propia según las capacidades disponibles.
- **Datos iniciales:** 30 planes reales de Barranquilla y el área metropolitana, con fotografías y licencias registradas, conforme al reparto del equipo.

### 6.2 Mejoras de menor prioridad dentro del plan de trabajo

Las historias de prioridad Should —perfiles completos, administración visual de reportes, edición del perfil y opciones de idioma/presentación— son parte de las capacidades planificadas, pero se pueden reprogramar si el avance real del equipo no permite completarlas antes de la entrega. El Product Owner debe confirmar cualquier recorte en la review y dejarlo registrado; no se asume que una capacidad está terminada solo porque existe un issue.

La interfaz contempla español e inglés, modo oscuro y modo adulto mayor según la tarea #29. Solo se traduce la interfaz, no el contenido escrito por los usuarios.

### 6.3 Fuera del MVP

De acuerdo con las reglas de negocio, quedan fuera del alcance:

- Mapas interactivos o mapas embebidos.
- Chat entre usuarios.
- Notificaciones.
- Seguir usuarios.
- Guardar favoritos.
- Valorar perfiles de usuarios.
- Horarios y fechas de eventos.
- Pagos dentro de la plataforma.
- Aplicación móvil nativa.
- Traducir automáticamente planes, comentarios u otro contenido creado por los usuarios.
- Recuperación de contraseña.
- Verificación de correo electrónico.
- Inicio de sesión con Google.
- Eliminación de cuenta.

**Aclaración:** sí se permite un enlace externo «Abrir en Google Maps» construido a partir del nombre y la dirección de cada parada. Esto no implica integrar mapas interactivos.

Cualquier funcionalidad nueva que no esté contemplada debe proponerse y acordarse en la daily antes de incorporarse. No se programa por iniciativa individual.

## 7. Definición del MVP

### 7.1 Qué se considera MVP

El MVP es la versión más pequeña de QuéPlan que permite demostrar el ciclo principal de valor: una persona crea una cuenta, publica una experiencia local estructurada, otra persona la descubre y la califica, y la plataforma presenta el resultado con información del plan y señales de reputación.

Para este alcance se consideran imprescindibles las historias **Must** de `docs/historias-de-usuario.md`: feed público, detalle del plan, búsqueda con lenguaje natural y respaldo por texto, registro, sesión, publicación de planes y paradas, fotografías, comentarios, calificaciones y reportes. La priorización de cada implementación se mantiene trazada a sus issues.

### 7.2 Flujo de demostración principal — CP-01

El caso CP-01 de [`docs/pruebas/README.md`](pruebas/README.md) define la demostración de punta a punta:

1. Una primera persona se registra.
2. Inicia sesión.
3. Publica un plan con dos paradas y una fotografía.
4. Una segunda persona inicia sesión y califica el plan con 5.
5. Se busca el plan en el feed.
6. Se comprueba que el resultado muestra la calificación, el autor y su nivel.

**Resultado esperado:** el plan creado está disponible en el feed, la calificación de la segunda persona queda reflejada y la tarjeta identifica correctamente al autor y su nivel.

### 7.3 Qué valida CP-01

| Parte del flujo | Capacidad validada | Issues principales |
|---|---|---|
| Registro e inicio de sesión | Gestión de cuentas y sesión | #4, #24 |
| Publicar plan y dos paradas | Creación y persistencia del plan | #13, #25 |
| Subir una fotografía | Almacenamiento y asociación de imágenes | #14, #25 |
| Calificar con 5 | Regla de calificación y persistencia | #15, #26 |
| Actualizar ranking/nivel | Cálculo y actualización de señales | #17, #20, #21 |
| Buscar y encontrar el plan en el feed | Visibilidad, consulta y presentación de tarjetas | #18, #24 |

CP-01 es el flujo principal de aceptación, pero no sustituye los criterios individuales de las demás historias ni los casos de prueba adicionales de la plataforma.

## 8. Indicadores de aceptación del producto

Los siguientes indicadores se derivan de criterios ya acordados; no son métricas de mercado:

- El CP-01 se completa de extremo a extremo en la versión desplegada.
- Un visitante puede consultar el feed y los detalles sin autenticarse.
- Los filtros combinados devuelven únicamente planes que cumplen todos los criterios seleccionados.
- La búsqueda con IA nunca genera lugares, nombres o precios ajenos a la base de datos y cuenta con respaldo por texto.
- Las reglas de calificación, permisos, reportes y visibilidad se cumplen tanto desde la interfaz como desde la API.
- El feed con 30 planes responde en menos de 500 ms en local, según el criterio de la issue #18.
- La interfaz responde desde 375 px hasta 1440 px sin desplazamiento horizontal y alcanza Lighthouse Accesibilidad ≥ 90, conforme a los requisitos de la issue #46 y la tarea #29.

## 9. Dependencias y trazabilidad documental

| Documento o issue | Relación con este documento |
|---|---|
| [`docs/reglas-de-negocio.md`](reglas-de-negocio.md) | Fuente única para comportamientos, límites, validaciones y funcionalidades fuera del MVP. |
| [`docs/historias-de-usuario.md`](historias-de-usuario.md) | Detalla las necesidades por actor, criterios verificables, prioridad MoSCoW e issues implementadores. |
| `docs/requerimientos.md` — issue #46 | Sebastián documenta RF y RNF; cada RF debe trazar a una HU y a su issue. |
| [`docs/pruebas/README.md`](pruebas/README.md) | Define CP-01 y los demás escenarios de prueba. |
| [`docs/decisiones.md`](decisiones.md) | Registra las decisiones técnicas que sostienen la solución. |
| `docs/modelo-de-datos.md` | Describe las entidades y relaciones persistidas. |
| `docs/scrum/README.md` | Define roles, sprints, ceremonias y registro de acuerdos. |

## 10. Supuestos y límites

- QuéPlan es una plataforma web; no se contempla una aplicación móvil nativa en el MVP.
- La IA interpreta texto y devuelve filtros; los datos publicados provienen de PostgreSQL.
- NestJS es el único responsable de persistir y consultar los datos del producto.
- El servicio C# calcula ranking y reputación, pero no accede directamente a la base de datos.
- Las fotografías se almacenan en Cloudinary; PostgreSQL conserva sus referencias y metadatos.
- No se incorporan horarios ni fechas de eventos; las expresiones temporales de una búsqueda se ignoran durante el MVP.
- No se incluyen estadísticas de mercado sin investigación y fuentes verificables.
