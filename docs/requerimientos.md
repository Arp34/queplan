# Requerimientos funcionales y no funcionales de QuéPlan

**Proyecto:** QuéPlan  
**Responsable:** Sebastián Maz  
**Sprint:** 1  
**Issue:** [#46](https://github.com/Arp34/queplan/issues/46)

## 1. Introducción

Este documento define los requerimientos funcionales y no funcionales
del MVP de QuéPlan, una plataforma web orientada al descubrimiento,
publicación y valoración de planes en Barranquilla y su área metropolitana.

Los requerimientos se establecen de acuerdo con las historias de usuario,
las reglas de negocio, las decisiones técnicas y las convenciones de
desarrollo del proyecto.

Su propósito es establecer las funcionalidades y condiciones de calidad
que deberá cumplir el sistema, facilitando su implementación, validación
y posterior documentación técnica.

## 2. Documentos de referencia

- [Reglas de negocio](reglas-de-negocio.md)
- [Decisiones técnicas](decisiones.md)
- [Convenciones técnicas](convenciones.md)
- [Historias de usuario](historias-de-usuario.md)
- [Modelo de datos](modelo-de-datos.md)
- [Guía de contribución](../CONTRIBUTING.md)
- [Issue #46 — Requerimientos funcionales y no funcionales](https://github.com/Arp34/queplan/issues/46)
- [Issue #12 — Historias de usuario y priorización del backlog](https://github.com/Arp34/queplan/issues/12)

En caso de contradicción entre este documento y las reglas de negocio,
prevalecerán las reglas de negocio del proyecto.

## 3. Requerimientos funcionales

Los requerimientos funcionales describen las funcionalidades que el
sistema deberá ofrecer a visitantes, usuarios registrados y administradores.

Cada requerimiento cuenta con un identificador único y se relaciona
con las historias de usuario y los issues responsables de su implementación.

| ID | Requerimiento funcional | Historia de usuario | Issues de implementación |
|---|---|---|---|
| RF-01 | El sistema deberá permitir consultar el feed de planes publicados sin necesidad de iniciar sesión, excluyendo los planes ocultos. | HU-01 | #18, #24 |
| RF-02 | El sistema deberá permitir filtrar los planes por categoría, zona, rango de presupuesto y público recomendado, combinando los filtros seleccionados. | HU-01 | #18, #24 |
| RF-03 | El sistema deberá mostrar los planes de forma paginada, ordenados por puntaje descendente y, en caso de empate, por fecha de publicación más reciente. | HU-01 | #17, #18, #20, #24 |
| RF-04 | El sistema deberá mostrar el detalle de cada plan, incluyendo descripción, categoría, zona, costo, duración, público recomendado, paradas, fotografías, autor y calificaciones. Los planes ocultos solo podrán ser consultados por su autor o un administrador. | HU-02 | #13, #14, #15, #17, #24 |
| RF-05 | El sistema deberá generar un enlace externo a Google Maps para cada parada utilizando su nombre y dirección. | HU-02 | #13, #24 |
| RF-06 | El sistema deberá permitir realizar búsquedas mediante frases en lenguaje natural de 3 a 200 caracteres, sin exigir autenticación. | HU-03 | #22, #27 |
| RF-07 | El sistema deberá interpretar las consultas mediante IA, convertirlas en filtros válidos y devolver únicamente planes existentes en la base de datos, respetando las reglas de visibilidad e indicando los filtros aplicados y la fuente de búsqueda. | HU-03 | #18, #22, #27 |
| RF-08 | El sistema deberá permitir el registro de usuarios mediante un nombre de 2 a 60 caracteres, correo electrónico válido y único, normalizado y almacenado en minúsculas, y contraseña de mínimo 8 caracteres que contenga al menos una letra y un número. Las cuentas nuevas tendrán el rol usuario y el nivel nuevo explorador. | HU-04 | #4, #24 |
| RF-09 | El sistema deberá permitir iniciar sesión, renovar una sesión vigente y cerrar sesión invalidando el token de refresco correspondiente. | HU-05 | #4, #24 |
| RF-10 | El sistema deberá restringir el acceso a las operaciones privadas y administrativas según la autenticación y el rol del usuario, impidiendo la asignación de privilegios administrativos mediante el registro público. | HU-05 | #4 |
| RF-11 | El sistema deberá permitir que los usuarios autenticados publiquen planes con título de 5 a 80 caracteres, descripción de 20 a 1000 caracteres, categoría, zona, presupuesto entero entre 0 y 2.000.000 COP, duración entera entre 30 y 720 minutos y al menos un público recomendado. Los valores de categoría, zona y público recomendado deberán pertenecer a los catálogos oficiales. | HU-06 | #13, #25 |
| RF-12 | El sistema deberá permitir agregar entre 1 y 8 paradas por plan, con nombre, dirección y orden consecutivo, sin posiciones duplicadas. | HU-06 | #13, #25 |
| RF-13 | El sistema deberá permitir al autor agregar hasta cinco fotografías por plan, de máximo 5 MB cada una, en formatos JPG, PNG o WebP, validando el tipo real del archivo y almacenándolas en Cloudinary. | HU-07 | #14, #25 |
| RF-14 | El sistema deberá gestionar el orden, crédito y licencia de las fotografías, utilizando la primera como portada y exigiendo licencia en los planes de muestra. Si no existen fotografías, deberá mostrar una ilustración de la categoría. Si no existe crédito, deberá mostrar el nombre del autor. El autor podrá eliminar fotografías, actualizando su orden y eliminándolas de Cloudinary. | HU-02, HU-07 | #14, #24, #25 |
| RF-15 | El sistema deberá permitir que únicamente el autor edite o elimine sus planes. Al eliminar un plan, también deberán eliminarse sus paradas, fotografías, relaciones de público recomendado, comentarios, calificaciones, reportes y archivos asociados en Cloudinary. | HU-08 | #13, #25 |
| RF-16 | El sistema deberá permitir que los usuarios autenticados publiquen comentarios de 1 a 500 caracteres en planes visibles. | HU-09 | #15, #26 |
| RF-17 | El sistema deberá permitir que los autores editen o eliminen sus propios comentarios, identificando aquellos que hayan sido editados. | HU-09 | #15, #26 |
| RF-18 | El sistema deberá mostrar los comentarios visibles de cada plan de manera paginada, ordenados del más reciente al más antiguo, excluyendo los comentarios ocultos. | HU-09 | #15, #26 |
| RF-19 | El sistema deberá permitir que los usuarios autenticados califiquen planes ajenos mediante valores enteros de 1 a 5, manteniendo una única calificación por usuario y plan, que podrá actualizarse. | HU-10 | #15, #26 |
| RF-20 | El sistema deberá calcular y mostrar el promedio de calificaciones de cada plan con un decimal y su cantidad total de calificaciones. Si el plan no tiene calificaciones, deberá mostrar «Sin valoraciones todavía» y un total de cero, sin mostrar un promedio numérico. | HU-02, HU-10 | #15, #24, #26 |
| RF-21 | El sistema deberá calcular y actualizar el puntaje de los planes mediante la fórmula de ranking definida en las reglas de negocio. | HU-01, HU-10 | #17, #20 |
| RF-22 | El sistema deberá permitir consultar perfiles públicos, mostrando el nombre, biografía, fotografía si existe, nivel de reputación, progreso, contadores públicos y planes publicados, sin exponer datos privados. | HU-11 | #17, #19, #21, #28 |
| RF-23 | El sistema deberá calcular y actualizar automáticamente el nivel de reputación de los usuarios según sus contribuciones, calificaciones y reportes confirmados, aplicando las reglas de negocio. | HU-11 | #17, #21 |
| RF-24 | El sistema deberá permitir que los usuarios autenticados actualicen su propio nombre y biografía, validando los datos ingresados y limitando la biografía a 300 caracteres. Si la funcionalidad de fotografía de perfil está disponible, deberá utilizar el servicio de almacenamiento de imágenes sin exponer sus credenciales. | HU-12 | #14, #19, #28 |
| RF-25 | El sistema deberá permitir reportar planes o comentarios ajenos mediante los motivos spam, ofensivo, información falsa u otro. El detalle será obligatorio para el motivo otro y no podrá superar 300 caracteres. Se impedirán los reportes duplicados y sobre contenido propio. Cada reporte se creará en estado pendiente y estará asociado a un único contenido. | HU-13 | #16, #26 |
| RF-26 | El sistema deberá permitir que los administradores consulten, confirmen o descarten los reportes pendientes. Al confirmar un reporte, todos los reportes pendientes asociados al mismo contenido deberán pasar a estado confirmado, sin modificar los reportes descartados. | HU-14 | #16, #28 |
| RF-27 | El sistema deberá permitir que los administradores oculten contenido mediante la confirmación de reportes y restauren contenido previamente oculto. | HU-14 | #16, #28 |
| RF-28 | El sistema deberá permitir cambiar el idioma de la interfaz entre español e inglés, conservando el idioma original del contenido generado por los usuarios. | HU-15 | #29 |
| RF-29 | El sistema deberá permitir activar el modo oscuro y el modo adulto mayor, conservando las preferencias visuales y de idioma al recargar la aplicación. | HU-15 | #29 |

## 4. Requerimientos no funcionales

Los requerimientos no funcionales establecen las condiciones de calidad,
seguridad, rendimiento, accesibilidad, disponibilidad y mantenibilidad
que deberá cumplir la plataforma.

Cada requerimiento incluye un método de verificación que permitirá
comprobar objetivamente su cumplimiento.

| ID | Categoría | Requerimiento no funcional | Método de verificación |
|---|---|---|---|
| RNF-01 | Diseño responsive | La interfaz deberá adaptarse a resoluciones desde 375 px hasta 1440 px sin desplazamiento horizontal. | Verificar las pantallas en resoluciones de 375, 768, 1024 y 1440 px mediante las herramientas del navegador. |
| RNF-02 | Rendimiento | El endpoint del feed deberá responder en menos de 500 ms con 30 planes registrados, en condiciones normales de funcionamiento. | Medir el tiempo de respuesta del endpoint con los 30 planes de muestra, los servicios disponibles y el ranking previamente calculado. |
| RNF-03 | Seguridad | Las contraseñas deberán almacenarse mediante bcrypt con 10 rondas de hashing y nunca exponerse en las respuestas de la API ni en los logs del sistema. | Revisar los registros de la base de datos, la configuración del hashing, las respuestas de autenticación y los logs del sistema, verificando que no se expongan contraseñas. |
| RNF-04 | Seguridad de sesión | El token de acceso deberá durar 15 minutos y almacenarse únicamente en memoria. El token de refresco deberá durar 7 días y utilizar una cookie httpOnly, Secure en producción, SameSite=Lax y path=/api/auth. El backend almacenará únicamente el hash del token de refresco. | Inspeccionar los tokens, las cookies, la base de datos y el almacenamiento del navegador, verificando sus tiempos de expiración y atributos de seguridad. |
| RNF-05 | Protección de acceso | El sistema deberá limitar los intentos de registro e inicio de sesión a cinco solicitudes por minuto, conforme a las reglas de autenticación. | Realizar seis intentos consecutivos sobre la misma operación de autenticación, desde el mismo origen y en menos de un minuto, y verificar que la sexta solicitud reciba HTTP 429. |
| RNF-06 | Disponibilidad | La plataforma deberá estar disponible mediante una URL pública protegida con HTTPS. | Acceder desde una red externa y comprobar la disponibilidad de la aplicación y la validez del certificado HTTPS. |
| RNF-07 | Accesibilidad | La interfaz deberá alcanzar una puntuación de accesibilidad igual o superior a 90 en Lighthouse. | Ejecutar una auditoría de accesibilidad en las pantallas principales, incluyendo el feed y el detalle de un plan. |
| RNF-08 | Internacionalización | La interfaz deberá estar disponible en español e inglés, sin traducir el contenido publicado por los usuarios. | Cambiar el idioma y verificar los textos, formularios y mensajes de la interfaz, comprobando que el contenido generado por los usuarios permanezca en su idioma original. |
| RNF-09 | Tolerancia a fallos | Si el servicio C# falla o no responde en 2 segundos, el backend deberá utilizar el adaptador local con las mismas fórmulas de ranking y reputación. | Desactivar el servicio C# y comprobar que el ranking y la reputación continúan funcionando, comparando los resultados con las fórmulas establecidas. |
| RNF-10 | Tolerancia a fallos | Si el proveedor de IA falla, supera los 8 segundos de espera, no dispone de una clave configurada o agota su cuota, el sistema deberá utilizar la búsqueda de texto convencional. | Simular la indisponibilidad del proveedor y verificar que la búsqueda continúe funcionando y que la respuesta indique fuente texto. |
| RNF-11 | Mantenibilidad | El backend deberá implementar Clean Architecture, separando dominio, aplicación, infraestructura y presentación, respetando las dependencias entre capas. | Revisar la estructura de los módulos y comprobar que el dominio no dependa de NestJS, TypeORM ni otros componentes de infraestructura. |
| RNF-12 | Calidad del software | El proyecto deberá contar con integración continua que ejecute las comprobaciones de código, compilación y pruebas automatizadas correspondientes al frontend, backend y servicio C#. | Verificar la ejecución satisfactoria de los workflows de CI en GitHub Actions y comprobar que las pruebas y compilaciones correspondientes finalicen correctamente. |
| RNF-13 | Control de consumo | La búsqueda con IA deberá limitarse a 10 solicitudes por minuto por IP y almacenar las búsquedas normalizadas en caché durante 24 horas. | Superar el límite de solicitudes desde una misma IP y verificar la respuesta HTTP 429. Comprobar la reutilización de consultas equivalentes y la expiración de la caché después de 24 horas. |

## 5. Trazabilidad y validación

Los requerimientos funcionales se relacionan con las historias de usuario
definidas por el Product Owner y con los issues de implementación
registrados en el repositorio.

Los requerimientos no funcionales se fundamentan en las reglas de negocio,
las decisiones técnicas, las convenciones de desarrollo y los criterios
de aceptación establecidos en la issue #46.

La validación de los requerimientos deberá realizarse mediante la revisión
del equipo, las pruebas funcionales, las pruebas automatizadas y los
métodos de verificación definidos en este documento.

Cualquier modificación de los requerimientos deberá mantener la
trazabilidad con las historias de usuario y respetar el alcance del MVP.

## 6. Fuera del alcance

De acuerdo con las reglas de negocio, las siguientes funcionalidades
no forman parte del MVP de QuéPlan:

- Mapas interactivos integrados en la aplicación.
- Chat entre usuarios.
- Notificaciones.
- Seguimiento de usuarios.
- Planes favoritos.
- Calificación directa de perfiles.
- Gestión de horarios y fechas de eventos.
- Pagos en línea.
- Aplicación móvil nativa.
- Traducción automática del contenido generado por los usuarios.
- Recuperación de contraseña.
- Verificación de correo electrónico.
- Inicio de sesión mediante Google.
- Eliminación de cuentas.

Los enlaces externos a Google Maps para consultar las paradas de un plan
sí forman parte del alcance establecido.
