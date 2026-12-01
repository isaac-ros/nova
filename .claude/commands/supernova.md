# /supernova

Re-enriquece una estrella `activa` cuando aparece evidencia posterior que contradice, precisa o reemplaza lo que afirma (CLAUDE.md §7). **Aplica a todos los tipos de conocimiento**, no solo a código.

## Uso

```
/supernova [path o título de la estrella]
```

Si no se especifica una estrella, busca candidatas por vigencia:
- Estrellas técnicas cuyo repo anclado (`repo`, `ruta`) tiene commits posteriores a `commit` (`git -C <repo> log --oneline <commit>..HEAD -- <ruta>`, solo lectura).
- Estrellas cuyo `verificado` es anterior a una reunión, changelog o ADR que las enlaza.
- Hallazgos confirmados de la última auditoría de conocimiento (`/auditoria-conocimiento`).

## Instrucciones

### 1. Verificación y selección de ruta

Lee la estrella indicada. Confirma que:
- `fase: activa` — si está en otro estado, informa al usuario y detente.

Identifica el `type` y selecciona la **ruta de enriquecimiento**. El re-enriquecimiento se adapta al tipo:

- **Ruta técnica** — tipos en `llm_enrichment_types` de `nova.config.yaml` (`query`, `code`, `endpoint`): extracción de metadata estructurada.
- **Ruta de conocimiento** — el resto de los tipos de conocimiento (`concept`, `system`, `project`, `dataset`, `database`, `table`, `pipeline`, `brd`, `dashboard_spec`, `runbook`, `document`, `adr`): re-evaluación de contenido narrativo, resumen, links y secciones.
- **Sin re-enriquecimiento**: `meeting`, `changelog`, `person`, `claude_conversation` y `constellation`. Las reuniones y los changelogs son evidencia (CLAUDE.md §15), no se reescriben: si algo cambió, se crea una estrella nueva y se reporta la anterior como candidata si aplica. Detente y díselo al usuario.

### 2. Confirmar la evidencia

Antes de editar, cita la afirmación actual (ruta y línea) y la evidencia nueva (ruta y línea, con fecha). Si la evidencia nueva es más débil que la fuente original según la jerarquía de CLAUDE.md §15, o si solo difiere en alcance, periodo o nivel de detalle, no es supernova: repórtalo y detente.

### 3. Clasificar el cambio: significativo o menor

Con la evidencia ya confirmada en el paso 2, un cambio es **significativo** (cualquier tipo de conocimiento) si:
- Cambió el contenido sustantivo, no solo formato o redacción.
- Se agregaron o eliminaron **dependencias, integraciones, secciones, hechos, números o fechas**.
- Cambió el **propósito, estado o alcance** de la estrella.
- El contenido nuevo **contradice o supera** lo previo.

Señales adicionales por ruta:
- **Técnica**: cambió la lógica central del query/código; cambiaron tablas, imports, servicios o el output.
- **Conocimiento**: se agregaron hechos/roles/integraciones o secciones nuevas; cambió un estado documentado (p. ej. "en desarrollo" → "en producción"); el resumen/definición ya no refleja el contenido.

Un cambio es **menor** si: solo se corrigieron typos, se mejoró redacción, o se actualizó un link o tag.
→ **No cambies `fase`**, edita lo mínimo y confirma al usuario. (No continúes a los pasos 4 a 6.)

### 4. Re-enriquecimiento (cambios significativos)

**Ruta técnica (`query` / `code` / `endpoint`):**
- Si la estrella tiene ancla (`repo`, `ruta`), lee el código del repo en su versión actual; no copies el código a la estrella. Actualiza `commit`.
- Extrae tablas, dependencias, imports y servicios actualizados.
- Regenera el `summary` con **exactamente 2 oraciones** (qué hace + qué toca/usa).
- Actualiza los campos específicos del tipo (`database`/`tablas`, `lenguaje`, `method`/`url`/`servicio`).

**Ruta de conocimiento (resto de tipos):**
- Re-lee el contenido completo e identifica con precisión **qué cambió**.
- Regenera el campo de resumen que el tipo tenga, sin inflarlo:
  - `summary` (si el frontmatter lo usa, p. ej. `document`, `dataset`): 1–2 oraciones.
  - `concept`: la oración-definición del blockquote inicial.
  - `system`: la descripción / línea de estado.
  - `meeting`: el blockquote de objetivo y, si aplica, decisiones/acción items.
  - `project` / `brd` / `runbook`: el resumen ejecutivo o de propósito.
- Actualiza `tags` para reflejar los temas nuevos.
- **No reescribas lo que no cambió.** Agrega o actualiza solo las secciones afectadas (p. ej. una sub-sección fechada con la fuente del cambio).

En **ambas rutas**, agrega una línea en `## Historial` por cada afirmación que cambió: `YYYY-MM-DD`: antes "...", ahora "...". Evidencia: ... Así queda registrado cómo cambió la verdad.

En **ambas rutas**, actualiza el frontmatter:
- `dependencies` / `constellations`: agrega los wikilinks nuevos detectados.
- `updated` y `verificado`: fecha actual.
- `fase`: `activa` → `formacion`.

Si el MCP está disponible, regenera los embeddings con `index_star` (CLAUDE.md §7).

### 5. Verificar links

Revisa que los wikilinks (en el cuerpo y en `dependencies` / `constellations`) tengan estrella existente en el vault. Si alguno no existe:
- Indica cuáles faltan.
- Pregunta al usuario si quiere crear las estrellas faltantes.

### 6. Propagación hacia arriba (gravedad bidireccional)

Aplica el §1.8 y la regla §5.6 del `CLAUDE.md`. Para **cada wikilink destino** de la estrella re-enriquecida, evalúa si el contenido nuevo deja **stale** a esa estrella destino (agrega hechos/números/fechas ausentes, integraciones/roles no documentados, o contradice/actualiza un estado).

Si es así, márcala como **candidata a supernova** y repórtala con un diff descriptivo:

```
∆ Candidato a supernova: [[nombre-destino]]
   Razón: [qué cambió / qué falta en el destino]
   Sugerencia: /supernova nombre-destino
```

**Regla por defecto: reportar, no editar.** La única edición permitida es agregar la estrella al archivo de la constelación correspondiente (§5.4). No agregues backlinks a mano en el destino: los calcula el índice (MCP) u Obsidian (§5.3).

### 7. Manejo de conflictos

Si detectas situaciones que no puedes resolver automáticamente:
- Dependencias ambiguas (una referencia que puede ser varias cosas).
- Cambios que afectan a múltiples estrellas conectadas.
- El nuevo contenido contradice otra estrella `activa`.

En estos casos no muevas el archivo: déjalo en su carpeta con `fase: formacion` y describe el conflicto al usuario para resolución manual.

### 8. Reporte

```
✦ Supernova: [nombre-estrella.md]
   Tipo / Ruta: [type] / [técnica | conocimiento]
   Fase: activa → formacion (pendiente de re-aprobación)
   Resumen anterior: "[anterior]"
   Resumen nuevo:    "[nuevo]"          # o "Secciones actualizadas: [...]"
   Dependencias: +[[nueva]], -[[eliminada]]
   Candidatos a supernova (hacia arriba): [[destino]] — razón  (o: ninguno)
   Conflictos: ninguno / [descripción si hay]
   Acción: revisar los cambios y re-aprobar con /aprobar
```

---

**Notas:**
- Aplica a todos los tipos de conocimiento (no a reuniones, changelogs, personas, conversaciones ni constelaciones). La diferencia entre rutas es solo qué se re-enriquece (metadata técnica vs. contenido/resumen narrativo).
- La fase regresa a `formacion` automáticamente en cambios significativos. El usuario aprueba explícitamente.
- No hay supernova automática: siempre la invoca el usuario o otro comando. Un hallazgo de auditoría solo se aplica si el verificador lo confirmó.
- Para re-aprobar usa `/aprobar`; no cambies `fase` a mano.
- Cambios menores (typos, links, tags) no son supernova: no cambian `fase` (CLAUDE.md §7).
