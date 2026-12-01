---
type: database
fase: formacion
cumulo: mi-pov
tags:
  - base-de-datos
constellations:
  - "[[]]"
created: YYYY-MM-DD
updated: YYYY-MM-DD
author: Nombre_Apellido
sistema: "[[]]"
motor: sql-server | postgresql | mysql | sqlite | otro
verificado: YYYY-MM-DD   # última vez que se confirmó contra la fuente
---

# Nombre de la Base de Datos

> Fuente y vigencia: cada cifra, regla, decisión, nombre de objeto o rol lleva su fuente (ruta, reunión con fecha, commit o ADR). Lo que no tenga fuente se escribe como "por confirmar".

## Descripción

¿Qué datos contiene esta base de datos? ¿Qué sistema la alimenta?

## Conexión

| Campo | Valor |
|---|---|
| Motor | |
| Servidor | (sin credenciales; ver tu gestor de secretos) |
| Puerto | |
| Nombre BD | |
| Ambiente | Producción / Staging / Dev |

## Tablas principales

| Tabla | Descripción |
|---|---|
| [[tabla_name]] | |

## Esquemas

- `dbo` — tablas transaccionales
- `staging` — datos en tránsito
- `mart` — tablas de reporte

## Acceso

- Quién tiene acceso: 
- Cómo solicitar acceso: 
- Documenta: [[ADR sobre acceso a datos]]

## Notas

- Ventanas de mantenimiento:
- Respaldos:

## Historial

Una línea por cada cambio de verdad (no por typos): qué decía, qué dice ahora y la evidencia del cambio.

- `YYYY-MM-DD`: antes "...", ahora "...". Evidencia: [[changelog-o-reunion]] / commit `abc1234` / ruta:línea
