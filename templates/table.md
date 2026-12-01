---
type: table
fase: formacion
cumulo: mi-pov
tags:
  - tabla
constellations:
  - "[[]]"
created: YYYY-MM-DD
updated: YYYY-MM-DD
author: Nombre_Apellido
database: "[[]]"
schema: dbo | staging | mart
verificado: YYYY-MM-DD   # última vez que se confirmó contra la fuente
---

# nombre_tabla

> Fuente y vigencia: cada cifra, regla, decisión, nombre de objeto o rol lleva su fuente (ruta, reunión con fecha, commit o ADR). Lo que no tenga fuente se escribe como "por confirmar".

> Una línea: qué contiene esta tabla y en qué contexto.

## Columnas

| Columna | Tipo | Nulable | Descripción |
|---|---|---|---|
| `id` | INT | No | Clave primaria |
| `fecha_registro` | DATE | No | |
| `descripcion` | VARCHAR(500) | Sí | |

## Claves

- **PK**: `id`
- **FK**: `fk_columna` → `[[otra_tabla]].id`
- **Índices**: `idx_fecha` sobre `fecha_registro`

## Volumen y frecuencia

- Registros aprox: 
- Crecimiento: registros/día o mes
- Fecha del dato más antiguo: 

## Quién la usa

Los enlaces entrantes los calcula el índice (MCP) u Obsidian; no se listan a mano.

## Notas técnicas

- Particionado: 
- Issues conocidos de calidad:

## Historial

Una línea por cada cambio de verdad (no por typos): qué decía, qué dice ahora y la evidencia del cambio.

- `YYYY-MM-DD`: antes "...", ahora "...". Evidencia: [[changelog-o-reunion]] / commit `abc1234` / ruta:línea
