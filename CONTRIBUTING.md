# Cómo trabajamos en QuéPlan

Lee esto **antes de tu primer commit**. Cumplirlo es lo que hace visible tu trabajo en la evaluación individual.

## 1. Preparación (una sola vez)

1. Acepta la invitación del repo: https://github.com/Arp34/queplan/invitations
2. Configura Git con **el mismo correo de tu cuenta de GitHub**. Si no coincide, tus commits **no cuentan como tuyos** en GitHub:
   ```bash
   git config --global user.name "Tu Nombre"
   git config --global user.email "el-correo-de-tu-cuenta@github"
   git config --global core.autocrlf input
   ```
   Para comprobarlo, abre cualquiera de tus commits en GitHub: debe salir tu foto y tu usuario. Si sale un ícono gris, el correo no coincide.
3. Clona el repo y trabaja siempre desde `develop`:
   ```bash
   git clone https://github.com/Arp34/queplan.git
   cd queplan
   ```
4. Instala lo indicado en [docs/convenciones.md](docs/convenciones.md#1-versiones-y-herramientas-todos-iguales).

## 2. Ramas (GitFlow)

| Rama | Para qué | Quién escribe |
|---|---|---|
| `main` | Versiones entregables (`v0.1.0`, `v1.0.0`). Lo que se sustenta | Solo con PR desde `develop`, al cerrar un sprint |
| `develop` | Integración: lo último que funciona | Solo con PR desde `feature/*` o `fix/*` |
| `feature/<n>-<nombre>` | Un issue nuevo. Ej.: `feature/13-planes-paradas` | Su responsable |
| `fix/<n>-<nombre>` | Corregir un bug registrado. Ej.: `fix/41-feed-sin-paginar` | Quien lo corrige |

- **Prohibido**: commits directos a `main` o `develop`, `git push --force` sobre ellas y borrarlas. GitHub lo bloquea.
- Cada rama sale de `develop` actualizado y vuelve a `develop` por PR. El nombre de rama exacto viene en cada issue.

## 3. Día a día

```bash
git checkout develop
git pull origin develop
git checkout -b feature/13-planes-paradas   # la rama que dice tu issue
# ...trabajas y haces commits pequeños...
git add .
git commit -m "feat(planes): crear plan con paradas"
git pull origin develop                      # traer lo nuevo de los demás y resolver conflictos AQUÍ
git push -u origin feature/13-planes-paradas
```
Luego abres el PR en GitHub hacia `develop`.

- Haz `push` al menos **una vez al día** aunque no hayas terminado: así el equipo ve tu avance y no se pierde tu trabajo.
- Si una rama lleva más de 3 días sin integrarse, divídela o avisa en la daily.

## 4. Commits

Formato: `tipo(área): descripción en presente y en español`

| Tipo | Cuándo |
|---|---|
| `feat` | Funcionalidad nueva |
| `fix` | Corrige un error |
| `test` | Agrega o arregla tests |
| `docs` | Documentación |
| `refactor` | Cambia código sin cambiar lo que hace |
| `style` | Formato (espacios, comas), sin cambio de lógica |
| `chore` | Configuración, dependencias, scripts |

Áreas: `auth`, `usuarios`, `planes`, `fotos`, `comentarios`, `calificaciones`, `reportes`, `feed`, `ranking`, `reputacion`, `busqueda`, `frontend`, `ci`, `deploy`, `docs`, `db`.

Ejemplos: `feat(calificaciones): impedir calificar un plan propio` · `fix(auth): renovar el token vencido` · `test(ranking): caso de plan sin votos`.

Un commit = un cambio con sentido. Nada de `"cambios"`, `"avance"` ni `"asdf"`.

## 5. Pull Requests

- **Título** con el mismo formato que los commits. **Descripción**: completa la plantilla y pon `Closes #N` para que el issue se cierre solo al fusionar.
- Antes de abrirlo: lint y tests pasan en local, y tu rama tiene lo último de `develop`.
- Necesita **1 aprobación** de otro integrante y el CI en verde (cuando exista). Los comentarios del revisor se resuelven antes de fusionar.
- Se fusiona con **«Create a merge commit»** (es la única opción activa: conserva tus commits y la historia de ramas como evidencia).
- La rama se borra sola al fusionar.

### Revisar un PR
- Responde en máximo **24 h** (48 h en vacaciones). Si no puedes, avisa para que otro lo tome.
- Revisa contra la lista de la plantilla y contra los criterios del issue. Pide cambios con respeto y explicando el porqué.
- **Backend**: revisa Axel (y Luis revisa los de Axel). **Frontend**: revisa Juan (y Axel revisa los de Juan). **C#**: revisan Emanuel y Eider entre ellos. **Docs**: cualquiera.

## 6. Uso de IA (obligatorio documentarlo)

El enunciado exige que el uso de IA sea responsable y verificable:
- Puedes usar IA para aprender, generar código o revisar, **pero debes poder explicar y modificar cada línea** que entregas. En la sustentación te pueden preguntar por cualquier parte de tu código.
- En cada PR, completa la sección «Uso de IA» de la plantilla.
- El uso relevante se registra en [docs/uso-de-ia.md](docs/uso-de-ia.md).
- No se pegan claves, contraseñas ni datos personales en herramientas de IA.

## 7. Bugs
Todo error encontrado se registra como issue con la plantilla **Bug** (es nuestro registro de defectos, que pide el enunciado). La corrección va en una rama `fix/<n>-...` y en el PR se escribe `Closes #N`.

## 8. Fechas que no se negocian
- **Viernes 9 de enero de 2027, 6:00 p. m.:** último PR fusionado a `develop` (congelamiento de código).
- **Viernes 9 de enero, 8:00 p. m.:** PR de `develop` a `main` y etiqueta `v1.0.0`.
- **Después de eso, ni un commit más.** El enunciado penaliza con −20 puntos cualquier commit hecho a menos de 2 horas de la sustentación.

## 9. Si te bloqueas
Comenta en tu issue qué intentaste y dónde te trabaste, y avisa en el grupo. Bloquearse es normal; quedarse callado no.
