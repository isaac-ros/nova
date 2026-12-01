---
type: dataset
fase: formacion
cumulo: mi-pov
tags:
  - datos
constellations:
  - "[[]]"
created: YYYY-MM-DD
updated: YYYY-MM-DD
author: Nombre_Apellido
sistema_fuente: "[[]]"
frecuencia_actualizacion: diaria | semanal | mensual | manual | tiempo_real
verificado: YYYY-MM-DD   # última vez que se confirmó contra la fuente
---

# Nombre del Dataset

> Fuente y vigencia: cada cifra, regla, decisión, nombre de objeto o rol lleva su fuente (ruta, reunión con fecha, commit o ADR). Lo que no tenga fuente se escribe como "por confirmar".

## Descripción

¿Qué información contiene este dataset? ¿Para qué se usa?

## Sistema fuente

- Origen: [[Sistema Fuente]]
- Tablas de origen: [[]], [[]]

## Estructura

| Campo | Tipo | Descripción | Valores posibles |
|---|---|---|---|
| id | INT | Identificador único | |
| fecha | DATE | Fecha del registro | |

## Cobertura temporal

- Desde: YYYY-MM-DD
- Hasta: Presente / YYYY-MM-DD
- Granularidad: diaria / mensual / transaccional

## Calidad de datos

- Issues conocidos:
- Campos con nulos frecuentes:
- Reglas de validación aplicadas:

## Quién lo usa

Los enlaces entrantes los calcula el índice (MCP) u Obsidian; no se listan a mano.

## Historial

Una línea por cada cambio de verdad (no por typos): qué decía, qué dice ahora y la evidencia del cambio.

- `YYYY-MM-DD`: antes "...", ahora "...". Evidencia: [[changelog-o-reunion]] / commit `abc1234` / ruta:línea
