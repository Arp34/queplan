# Modelo de datos

Base de datos PostgreSQL 17. El esquema se crea **solo con migraciones** (`backend/src/shared/database/migrations`):

| Migración | Qué crea |
|---|---|
| `CrearCatalogos` (issue #2) | `categorias`, `zonas` e `ideal_para`, con sus datos fijos |
| `CrearModeloMvp` (issue #3) | Todas las demás tablas del MVP |

Las entidades de TypeORM están en `backend/src/modules/<módulo>/infrastructure/persistence/*.entity.ts`. En el código las propiedades van en `camelCase` y en la base de datos en `snake_case` (`costoPorPersona` ↔ `costo_por_persona`): la conversión la hace la `SnakeNamingStrategy`.

## Diagrama

```mermaid
erDiagram
    usuarios ||--o{ planes : "publica"
    usuarios ||--o{ comentarios : "escribe"
    usuarios ||--o{ calificaciones : "da"
    usuarios ||--o{ reportes : "reporta"
    usuarios |o--o{ reportes : "resuelve (admin)"
    categorias ||--o{ planes : "clasifica"
    zonas ||--o{ planes : "ubica"
    planes ||--|{ paradas : "tiene (1 a 8)"
    planes ||--o{ fotos : "tiene (0 a 5)"
    planes ||--|{ plan_ideal_para : "es ideal para"
    ideal_para ||--o{ plan_ideal_para : ""
    planes ||--o{ comentarios : "recibe"
    planes ||--o{ calificaciones : "recibe"
    planes |o--o{ reportes : "reportado"
    comentarios |o--o{ reportes : "reportado"

    usuarios {
        uuid id PK
        varchar nombre
        varchar email UK "en minúsculas"
        varchar password_hash
        varchar rol "usuario | admin"
        varchar nivel "guardado (decisión 7)"
        varchar bio
        varchar foto_url
        varchar refresh_token_hash
        timestamptz creado_en
        timestamptz actualizado_en
    }
    categorias {
        uuid id PK
        varchar slug UK
        varchar nombre
        smallint orden
    }
    zonas {
        uuid id PK
        varchar slug UK
        varchar nombre
        smallint orden
    }
    ideal_para {
        uuid id PK
        varchar slug UK
        varchar nombre
        smallint orden
    }
    planes {
        uuid id PK
        varchar titulo
        varchar descripcion
        uuid categoria_id FK
        uuid zona_id FK
        integer costo_por_persona "COP, 0 = gratis"
        smallint duracion_minutos "30 a 720"
        varchar estado "publicado | oculto"
        boolean es_muestra
        numeric puntaje "guardado (decisión 7)"
        timestamptz puntaje_calculado_en
        timestamptz publicado_en
        uuid autor_id FK
        timestamptz creado_en
        timestamptz actualizado_en
    }
    plan_ideal_para {
        uuid plan_id PK, FK
        uuid ideal_para_id PK, FK
    }
    paradas {
        uuid id PK
        uuid plan_id FK
        smallint orden "1 a 8"
        varchar nombre
        varchar direccion
        varchar nota
        numeric latitud
        numeric longitud
    }
    fotos {
        uuid id PK
        uuid plan_id FK
        varchar url
        varchar public_id "Cloudinary"
        smallint orden "1 a 5, 1 = portada"
        varchar credito
        varchar licencia
    }
    comentarios {
        uuid id PK
        uuid plan_id FK
        uuid autor_id FK
        varchar texto
        boolean editado
        boolean oculto
        boolean es_muestra
        timestamptz creado_en
        timestamptz actualizado_en
    }
    calificaciones {
        uuid id PK
        uuid plan_id FK
        uuid usuario_id FK
        smallint valor "1 a 5"
        boolean es_muestra
        timestamptz creado_en
        timestamptz actualizado_en
    }
    reportes {
        uuid id PK
        uuid reportante_id FK
        uuid plan_id FK "o comentario_id, nunca los dos"
        uuid comentario_id FK
        varchar motivo
        varchar detalle
        varchar estado "pendiente | confirmado | descartado"
        uuid resuelto_por_id FK
        timestamptz resuelto_en
        timestamptz creado_en
    }
```

## Tablas

| Tabla | Qué guarda | Reglas que cuida la base de datos |
|---|---|---|
| `usuarios` | Cuentas, rol, nivel y el hash del token de refresco (una sesión por usuario) | `email` único y en minúsculas; `rol` y `nivel` solo con valores válidos |
| `categorias`, `zonas`, `ideal_para` | Catálogos fijos (reglas de negocio, sección 2) | `slug` único |
| `planes` | El plan con su categoría, zona, costo, duración, estado y puntaje | Costo de 0 a 2.000.000; duración de 30 a 720; `estado` válido |
| `plan_ideal_para` | Para quién es ideal cada plan (uno o más valores) | Clave primaria (plan, valor): no se repite el mismo valor |
| `paradas` | Lugares del plan, en orden | Orden de 1 a 8 y sin repetir dentro del plan |
| `fotos` | URL y datos de Cloudinary, crédito y licencia | Orden de 1 a 5 y sin repetir dentro del plan |
| `comentarios` | Comentarios, con las marcas de editado y oculto | — |
| `calificaciones` | Una nota de 1 a 5 por usuario y plan | Valor de 1 a 5; **una sola por usuario y plan** |
| `reportes` | Reportes de planes o comentarios y su resolución | Apunta a un plan **o** a un comentario; motivo y estado válidos; detalle obligatorio si el motivo es `otro`; un usuario no reporta dos veces lo mismo |

### Qué pasa al borrar

- **Borrar un plan** borra en cascada sus paradas, fotos, `plan_ideal_para`, comentarios, calificaciones y reportes (los de sus comentarios también, porque se borran los comentarios). Las fotos de Cloudinary las borra el código.
- **Catálogos y usuarios** usan `RESTRICT`: no se puede borrar una categoría con planes ni un usuario con contenido. Borrar la cuenta está fuera del MVP.

### Reglas que valida el código (no la base de datos)

Dependen de otra tabla y un `CHECK` de PostgreSQL no puede consultar otras tablas:

- De 1 a 8 paradas y de 0 a 5 fotos por plan (la base solo impide pasar de 8 y de 5).
- No calificar ni reportar contenido propio.
- `licencia` obligatoria en las fotos de los planes de muestra.
- Largos mínimos (título de 5 caracteres, descripción de 20…): los valida el DTO; la base solo pone el máximo.

### Índices

Además de las claves primarias y los `UNIQUE` (que ya crean su índice), hay índices en las claves foráneas que se usan para filtrar (`categoria_id`, `zona_id`, `autor_id`, `plan_id` de comentarios y reportes, `usuario_id` de calificaciones, `ideal_para_id`) y en `reportes.estado` para la pantalla de moderación.

El feed usa un índice propio, `IDX_planes_feed (estado, puntaje DESC NULLS LAST, publicado_en DESC)`, que coincide con su orden: primero el mayor puntaje, los planes aún sin puntaje al final y, a igual puntaje, el más reciente. TypeORM no sabe declarar `DESC`, así que se escribe a mano en la migración y en la entidad se marca con `synchronize: false`.

## Por qué está en tercera forma normal (3FN)

- **1FN:** cada celda tiene un solo valor. Los valores múltiples van en su propia tabla: las paradas y las fotos de un plan, y los «ideal para» en la tabla puente `plan_ideal_para`, no en una lista dentro de `planes`.
- **2FN:** todas las tablas tienen una clave primaria de una sola columna (`id`), salvo `plan_ideal_para`, cuya clave es la pareja completa y no tiene más columnas. No hay datos que dependan solo de una parte de la clave.
- **3FN:** ningún dato depende de otro que no sea la clave. Por ejemplo, el plan guarda `categoria_id` y no el nombre de la categoría; el reporte guarda `plan_id` o `comentario_id` y no el autor del contenido (se obtiene con un `JOIN`); el promedio de calificaciones no se guarda, se calcula con `AVG`.

### Excepción consciente: `planes.puntaje` y `usuarios.nivel`

Los dos son valores calculados a partir de otras filas (calificaciones, planes, reportes), así que guardarlos rompe la 3FN. Se hace a propósito (decisión 7 de [decisiones.md](decisiones.md)): el feed se pagina y se ordena en SQL sin llamar al servicio C# por cada tarjeta. Funcionan como una caché que se recalcula cuando ocurre algo que los cambia (reglas de negocio, secciones 7 y 8), y `puntaje_calculado_en` dice cuándo se calculó el puntaje por última vez.

## Comandos

```bash
cd backend
npm run migration:run       # aplica las migraciones pendientes
npm run migration:revert    # deshace la última migración
npm run migration:show      # lista las migraciones y cuáles están aplicadas
# Después de cambiar una entidad:
npm run migration:generate -- src/shared/database/migrations/NombreDelCambio
```
