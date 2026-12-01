---
type: query
fase: formacion
cumulo: tu-cumulo
tags:
  - 
constellations:
  - "[[]]"
created: YYYY-MM-DD
updated: YYYY-MM-DD
author: Nombre_Apellido
owner: Nombre_Apellido
database: 
tablas:
  - 
dependencies:
  - "[[]]"
summary: ""
repo: ""          # ruta local del repo donde vive el código (vacío si el código solo vive en esta estrella)
ruta: ""          # archivo dentro del repo
commit: ""        # hash leído al crear o verificar la estrella
verificado: YYYY-MM-DD   # última vez que se confirmó contra la fuente
---

# Nombre del Query

## Query

> Si el SQL vive en un repo, no lo copies: apunta a `repo`, `ruta` y `commit` y deja aquí solo el porqué. Si no tiene repo, esta estrella es la fuente.

```sql
-- Descripción breve del propósito
SELECT
  ...
FROM
  ...
WHERE
  ...
```

## Parámetros / Variables

| Variable | Tipo | Descripción | Ejemplo |
|---|---|---|---|
| `@fecha_inicio` | DATE | Inicio del periodo | `2026-01-01` |

## Notas de uso

- Cuándo ejecutar este query
- Precauciones o limitaciones conocidas
- Rendimiento estimado / ventana de datos

## Historial

Una línea por cada cambio de verdad (no por typos): qué decía, qué dice ahora y la evidencia del cambio.

- `YYYY-MM-DD`: antes "...", ahora "...". Evidencia: [[changelog-o-reunion]] / commit `abc1234` / ruta:línea
