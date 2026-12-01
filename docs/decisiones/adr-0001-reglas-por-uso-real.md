# ADR-0001: Reglas de Nova ajustadas al uso real y a la vigencia del conocimiento

- **Estado:** aceptada
- **Fecha:** 2026-12-01

## Contexto

Las reglas de Nova se escribieron antes de que el sistema tuviera uso. Después de cerca de un año de uso diario en un vault de referencia se hicieron dos mediciones. Todas las cifras de este documento son de ese vault de referencia, no de este repositorio.

**Auditoría estructural** (scripts de solo lectura sobre el vault y sobre el historial de sesiones del agente):

| Señal | Valor |
|---|---|
| Dependencias sin backlink | 810 de 1,285 (63%) |
| Estrellas con `owner: por_asignar` | 120 |
| Constelaciones arriba del máximo de 35 estrellas | 10 (la mayor, ~145, era de las más útiles) |
| Estrellas con el mismo `cumulo` | 100% |
| Usos de wormholes, `/fusion`, `muerta`, `remanente` | 6, 0, 0, 0 |
| Reuniones sin link a una estrella de conocimiento | 84 de 247 |
| Archivos sin commitear | 409 |

**Auditoría de conocimiento** (subagentes de solo lectura con verificación adversarial; ver `/auditoria-conocimiento`):

| Clase | Afirmaciones | % |
|---|---|---|
| primaria | 1,193 | 42 |
| inferida | 474 | 17 |
| reunión | 363 | 13 |
| obsoleta | 285 | 10 |
| contradicha | 258 | 9 |
| plan | 151 | 5 |
| supuesto | 114 | 4 |
| **Total** | **2,838** | |

- Vault de referencia: 303 estrellas de conocimiento: 63 sólidas, 197 a revisar, 43 dudosas.
- La obsolescencia se concentró en los dominios con código vivo (13% a 17%): estrellas de código, SQL y pipelines que copiaban el repo y se quedaban atrás.
- Los dominios basados en documentos oficiales salieron como los más sanos (3% a 5% obsoleta).
- El verificador confirmó 411 de 543 hallazgos y descartó el 24%.

Nova nació para compartirse y en la práctica funcionó como el punto de vista (POV) de una persona y como contexto de trabajo de sus agentes.

## Decisión

Ajustar las reglas en tres bloques, cada uno con una métrica que lo justifica y que la misma auditoría puede volver a medir.

### Quitar o poner en pausa
- Máximo de estrellas por constelación: se reemplaza por `CONSTELLATION_MAX_TOKENS` (costo de cargar el archivo al contexto).
- Mínimo de 3 estrellas por constelación: se quita.
- `owner` obligatorio y `maintainer`: `owner` pasa a opcional; `maintainer` se elimina.
- Wormholes, `/fusion`, `muerta` y `remanente`: en pausa.

### Cambiar
- `cumulo` = POV: de quién es la verdad que contiene la estrella.
- Backlinks calculados por el índice (MCP) u Obsidian; `dependencies` solo declara la salida.
- `/aprobar` no commitea; el versionado se hace por lotes con mensajes que explican el porqué.
- Estrellas `code`, `query` y `pipeline` ancladas al repo (`repo`, `ruta`, `commit`); no copian el código.
- `/supernova` se dispara por evidencia posterior, la confirma antes de editar y registra el cambio en `## Historial`.

### Agregar
- Fuente obligatoria en cifras, reglas, decisiones, nombres de objeto y roles; lo que no tenga fuente se escribe como "por confirmar".
- Campo `verificado` y alertas de vigencia (`VIGENCIA_DAYS`, commits posteriores en el repo anclado, evidencia más nueva que la verificación).
- Jerarquía de evidencia y clases de afirmación (CLAUDE.md §15).
- Verificación adversarial antes de aplicar cualquier hallazgo de un agente.
- Alerta de reunión sin destino.
- `/auditoria-conocimiento` periódica por dominio.

### Se mantiene
- Una estrella, una idea.
- Fases con aprobación humana.
- Constelaciones como perspectivas.
- Originales de reuniones en `archive/`.
- Naming.
- Modo local y privacidad. El modo local se decidió el 2026-07-31 (sin remoto, sin `push` ni `pull`, sin `/sync`); el spec de ciclo de vida previo, que asumía un remoto, se retiró y queda en el historial de git.

## Opciones consideradas

- **Dejar las reglas y limpiar de vez en cuando.** No previene la deriva y una pasada completa cuesta ~9 M tokens.
- **Rediseñar desde cero.** Pierde lo que funciona y rompe las estrellas existentes.
- **Ajuste por evidencia (elegida).** Cada cambio sale de una métrica y ataca la causa de la deriva.

## Consecuencias

- Crear una estrella cuesta un poco más (fuente y `verificado`), a cambio de detectar la obsolescencia por fecha y no por auditoría.
- Las reglas base cargan menos contexto en cada sesión.
- Los backlinks calculados dependen del índice del MCP; mientras no exista, Obsidian los muestra.
- Los vaults existentes migran campos (`cumulo`, ancla al repo, `verificado`) junto con las correcciones de su primera auditoría.

## Metas

| Métrica | Línea base | Meta |
|---|---|---|
| Afirmaciones inferidas sin fuente | 17% | 5% |
| Afirmaciones obsoletas | 10% | 3% |
| Reuniones sin destino | 34% | 10% |
