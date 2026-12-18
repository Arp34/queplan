# Pruebas y validación

El enunciado pide: casos o escenarios de prueba, evidencias de funcionamiento, registro de errores, correcciones realizadas y validación del flujo principal del MVP. Así lo cubrimos:

| Exigencia | Dónde queda |
|---|---|
| Casos de prueba | Tabla de abajo (manuales) + tests automáticos (Jest, xUnit, E2E) |
| Evidencias | Capturas en `docs/pruebas/evidencias/` y el historial de CI en GitHub Actions |
| Registro de errores | Issues con la etiqueta `bug` (plantilla Bug) |
| Correcciones | PR `fix/*` enlazados a cada bug con `Closes #N` |
| Validación del flujo principal | Caso CP-01, ejecutado en la versión desplegada antes de la entrega |

## Tipos de prueba
- **Unitarias**: reglas puras (`*.rules.ts`) y services (Jest en el backend, xUnit en C#). Las escribe quien programa el issue.
- **E2E del backend**: flujos completos contra una base de datos de prueba (issue #30).
- **Manuales**: los casos de abajo, en la app desplegada, con evidencia (captura).

## Casos de prueba manuales

| ID | Historia | Escenario | Pasos | Resultado esperado | Resultado | Evidencia |
|---|---|---|---|---|---|---|
| CP-01 | Flujo principal | Publicar y descubrir un plan | Registrarse → iniciar sesión → publicar un plan con 2 paradas y 1 foto → con otro usuario, calificarlo con 5 → buscarlo en el feed | El plan aparece en el feed con su calificación y su autor con su nivel | Pendiente | |
| CP-02 | Búsqueda IA | Frase en lenguaje natural | Buscar «plan barato en pareja por Riomar» | Se muestran los filtros entendidos y solo planes reales que los cumplen | Pendiente | |
| CP-03 | Búsqueda IA | La IA no responde | Con la API key inválida, repetir CP-02 | Responde con búsqueda de texto y avisa que no se usó la IA | Pendiente | |
| CP-04 | Calificaciones | Calificar el plan propio | Abrir un plan propio | No aparecen las estrellas; la API responde 403 si se fuerza | Pendiente | |
| CP-05 | Moderación | Reporte confirmado | Reportar un plan → el admin lo confirma | El plan desaparece del feed y del perfil público | Pendiente | |
| CP-06 | Ranking | El servicio C# está caído | Apagar el servicio C# y abrir el feed | El feed carga igual, ordenado con el cálculo local | Pendiente | |
| CP-07 | Fotos | Archivo inválido | Subir un PDF y una imagen de 6 MB | Ambos rechazados con un mensaje claro | Pendiente | |
| CP-08 | Responsive | Uso en celular | Recorrer CP-01 en un celular | Todo se ve y funciona sin desplazamiento horizontal | Pendiente | |
| CP-09 | Accesibilidad | Modo adulto mayor e inglés | Activar el modo adulto mayor y cambiar a inglés | Letra más grande; ningún texto de la interfaz queda en español | Pendiente | |

Cada responsable agrega aquí los casos de su funcionalidad al cerrar su issue.
