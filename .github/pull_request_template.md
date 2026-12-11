<!--
  Título del PR: tipo(área): descripción     Ej.: feat(planes): crear plan con paradas
  Destino: develop (nunca main, salvo el PR de entrega al cerrar un sprint).
  Borra las secciones y casillas que no apliquen a tu PR. Los comentarios como este no se ven.
-->

## 🔗 Issue
Closes #

## 📝 Qué cambia
<!-- 1 a 3 líneas: qué hace este PR y por qué. -->


## 🏷️ Tipo de cambio
- [ ] ✨ Funcionalidad nueva (`feat`)
- [ ] 🐛 Corrección de un bug (`fix`)
- [ ] ♻️ Refactor sin cambio de comportamiento (`refactor`)
- [ ] 🧪 Solo tests (`test`)
- [ ] 📚 Documentación (`docs`)
- [ ] 🔧 Configuración, CI o dependencias (`chore`)

## 🧪 Cómo probarlo
<!-- Pasos exactos para que quien revisa lo compruebe en su computador. Usa los de «Cómo probar que funciona» del issue. -->
1. `git fetch && git checkout <tu-rama>`
2.
3.

**Resultado esperado:**

## 📸 Evidencia
<!-- Capturas o GIF si cambia la interfaz; respuesta de Swagger o Postman si es un endpoint; salida de los tests si es lógica. -->


## ✅ Lista de chequeo general
- [ ] Cumple **todos** los criterios de aceptación del issue
- [ ] Sigue las [convenciones](https://github.com/Arp34/queplan/blob/develop/docs/convenciones.md) y las [reglas de negocio](https://github.com/Arp34/queplan/blob/develop/docs/reglas-de-negocio.md)
- [ ] Mi rama tiene lo último de `develop` y no hay conflictos
- [ ] `lint` y tests pasan en local, y agregué tests si hay lógica nueva
- [ ] Sin claves, contraseñas, `.env`, `console.log` de depuración ni código comentado
- [ ] Solo hay cambios de este issue (otros arreglos van en otro PR)
- [ ] Me revisé el diff completo en GitHub antes de pedir revisión

### Backend (NestJS)
- [ ] El controller solo llama a un caso de uso; la lógica vive en `application` o `domain`
- [ ] DTOs con `class-validator` y Swagger actualizado
- [ ] Si cambió la base de datos: migración nueva (no edité una existente) y probé `migration:run` y `migration:revert`
- [ ] Los permisos se comprueban en el caso de uso (por ejemplo: solo el autor edita)
- [ ] Variables nuevas agregadas al `.env.example`

### Frontend (React)
- [ ] Todo texto visible usa `t('clave')` y todo color usa los tokens del tema
- [ ] Estados de carga, vacío y error
- [ ] Probado en móvil (375 px) y escritorio
- [ ] Las llamadas a la API van en hooks de `features/*/api`, no en componentes
- [ ] Imágenes con `alt`, botones con texto o `aria-label`, y se puede usar con teclado

### Servicio C#
- [ ] Respeta el [contrato](https://github.com/Arp34/queplan/blob/develop/docs/contrato-csharp.yaml) (si lo cambié, actualicé el YAML en este PR)
- [ ] La lógica está en `Domain`, sin estado ni base de datos
- [ ] Tests xUnit, incluidos los casos de referencia si toqué una fórmula

## ⚠️ Notas para quien revisa
<!-- Lo que conviene mirar con atención, dudas, decisiones que tomaste, deuda técnica o algo que quedó pendiente para otro issue. Si no hay nada, escribe «Nada». -->


## 🚀 Impacto al desplegar
- [ ] Ninguno
- [ ] Requiere variables de entorno nuevas en el servidor (`.env` de Lightsail) o en los secrets de GitHub: <!-- cuáles -->
- [ ] Incluye migración de base de datos
- [ ] Cambia el contrato entre NestJS y C#

## 🤖 Uso de IA (obligatorio)
- [ ] No usé IA en este PR
- [ ] Usé IA. **Herramienta:** … · **Para qué:** … · **Qué verifiqué o cambié:** … (y lo registré en `docs/uso-de-ia.md`)
- [ ] Puedo explicar y modificar cada línea de este PR sin ayuda
