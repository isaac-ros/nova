---
type: pipeline
fase: formacion
cumulo: mi-pov
tags:
  - pipeline
  - etl
constellations:
  - "[[]]"
created: YYYY-MM-DD
updated: YYYY-MM-DD
author: Nombre_Apellido
sistema_fuente: "[[]]"
sistema_destino: "[[]]"
frecuencia: diaria | semanal | mensual | event-driven | manual
repo: ""          # ruta local del repo donde vive el código (vacío si el código solo vive en esta estrella)
ruta: ""          # archivo dentro del repo
commit: ""        # hash leído al crear o verificar la estrella
verificado: YYYY-MM-DD   # última vez que se confirmó contra la fuente
---

# Nombre del Pipeline

## Propósito

¿Qué datos mueve este pipeline? ¿De dónde a dónde y para qué?

## Arquitectura

```
[Fuente] → [Staging] → [Transformación] → [Destino]
  Sistema X     tabla_staging     lógica de negocio    mart_tabla
```

## Pasos del pipeline

1. **Extracción**: de [[Sistema Fuente]] — frecuencia, ventana de datos
2. **Transformación**: qué lógica se aplica
3. **Carga**: hacia [[tabla destino]] — modo (append / overwrite / upsert)

## Dependencias

- Upstream (depende de): [[]]
- Downstream: Los enlaces entrantes los calcula el índice (MCP) u Obsidian; no se listan a mano.

## Monitoreo

- Dónde ver el estado: 
- Alertas configuradas: 
- Tiempo de ejecución esperado: 

## Manejo de errores

- Qué pasa si falla: 
- Cómo reiniciar: 
- Dónde revisar logs: 

## Historial de incidentes

| Fecha | Incidente | Resolución |
|---|---|---|
| YYYY-MM-DD | | |

## Historial

Una línea por cada cambio de verdad (no por typos): qué decía, qué dice ahora y la evidencia del cambio.

- `YYYY-MM-DD`: antes "...", ahora "...". Evidencia: [[changelog-o-reunion]] / commit `abc1234` / ruta:línea
