---
type: runbook
fase: formacion
cumulo: mi-pov
tags:
  - procedimiento
  - operaciones
constellations:
  - "[[]]"
created: YYYY-MM-DD
updated: YYYY-MM-DD
author: Nombre_Apellido
frecuencia: diario | semanal | mensual | bajo-demanda | incidente
tiempo_estimado: "X minutos"
verificado: YYYY-MM-DD   # última vez que se confirmó contra la fuente
---

# Runbook: Nombre del Procedimiento

> Fuente y vigencia: cada cifra, regla, decisión, nombre de objeto o rol lleva su fuente (ruta, reunión con fecha, commit o ADR). Lo que no tenga fuente se escribe como "por confirmar".

> Una línea que describe cuándo ejecutar este runbook y qué resuelve.

## Requisitos previos

- Acceso necesario: 
- Herramientas: 
- Conocimiento previo: [[]]

## Procedimiento

### Paso 1: Nombre del paso
1. Acción específica
2. Acción específica
   - Resultado esperado: 
   - Si falla: ver sección Troubleshooting → Error X

### Paso 2: Nombre del paso
1. Acción específica

### Paso 3: Validación
- [ ] Verificar que [condición]
- [ ] Confirmar en [sistema] que [resultado]

## Rollback

Si algo sale mal, estos son los pasos para revertir:
1. 
2. 

## Troubleshooting

### Error: "Mensaje de error"
- **Causa**: 
- **Solución**: 

### Error: "Otro mensaje"
- **Causa**: 
- **Solución**: 

## Escalación

Si el procedimiento falla y no puedes resolverlo:
- **Contacto primario**: [[Nombre_Apellido]]
- **Contacto secundario**: [[Nombre_Apellido]]
- **Canal de incidentes**: 

## Historial

Una línea por cada cambio de verdad (no por typos): qué decía, qué dice ahora y la evidencia del cambio.

- `YYYY-MM-DD`: antes "...", ahora "...". Evidencia: [[changelog-o-reunion]] / commit `abc1234` / ruta:línea
