# Nova — Reglas del Sistema para Claude Code

Este archivo define cómo Claude Code debe procesar, clasificar, enriquecer y mantener el vault Nova. Estas reglas son la fuente de verdad del comportamiento del sistema.

---

## 1. Principios Fundamentales

1. **Una estrella, una idea.** Si una nota habla de dos cosas, se parte en dos estrellas. Siempre.
2. **Archivos markdown como fuente de verdad.** Sin base de datos propietaria. El vault es carpetas de texto.
3. **Eficiencia de tokens.** Nunca cargues el vault completo al contexto. Busca, filtra, entrega solo lo relevante.
4. **El MCP es el telescopio.** Cuando está disponible, usa `search_stars` antes de leer archivos directamente.
5. **Las constelaciones son perspectivas, no contenedores.** Una estrella puede pertenecer a múltiples constelaciones. Las constelaciones no son carpetas.
6. **Transparencia de fases.** Nunca trates una estrella `muriendo` como verdad vigente. Siempre indica su estado al usuario.
7. **Un lado del link, el otro calculado.** Si A depende de B, A declara `dependencies: [[B]]`. El link de regreso (B ← A) lo calcula el índice (MCP) o Obsidian; no se escribe a mano. Las constelaciones sí se actualizan en ambos lados (§5.4).
8. **Gravedad bidireccional del conocimiento.** Al crear o modificar una estrella, identifica qué estrellas `activa` relacionadas podrían volverse stale con el nuevo conocimiento y reporta candidatos a supernova. No basta con agregar el backlink — hay que cerrar el ciclo hacia arriba para evitar deriva silenciosa.
9. **Evidencia antes que afirmación.** Toda cifra, regla de negocio, decisión, nombre de objeto o rol lleva su fuente. Lo que no tenga fuente se escribe como supuesto ("por confirmar"). Ver §15.
10. **La verdad cambia y se registra.** Cuando una afirmación cambia, la estrella conserva qué decía, qué dice ahora y la evidencia del cambio (sección `## Historial`). Una estrella vigente es una estrella verificada contra su fuente con fecha (`verificado`).

---

## 2. Estructura del Vault

Lee `nova.config.yaml` para obtener el mapeo canónico `type → carpeta`. El mapeo es:

| Tipo | Carpeta |
|---|---|
| `concept` | `stars/conceptos/` |
| `adr` | `stars/decisiones/` |
| `query` | `stars/consultas/` |
| `code` | `stars/codigo/` |
| `endpoint` | `stars/endpoints/` |
| `meeting` | `stars/reuniones/` |
| `project` | `stars/proyectos/` |
| `person` | `stars/personas/` |
| `system` | `stars/sistemas/` |
| `dataset`, `database`, `table`, `pipeline` | `stars/datos/` |
| `dashboard_spec`, `brd` | `stars/specs/` |
| `runbook` | `stars/runbooks/` |
| `document` | `stars/documentos/` |
| `changelog`, `claude_conversation` | `stars/registros/` |
| `constellation` | `constellations/` |

### Cúmulo = punto de vista (POV)

`cumulo` indica de quién es la verdad que contiene la estrella: la persona o el equipo que la afirma. Nova se usa como el POV de una persona y como contexto de trabajo de sus agentes.

El modo por defecto es `cumulo: mi-pov` (`cumulo_default` en `nova.config.yaml`), pensado para quien usará Nova de forma personal. Si más adelante varias personas juntan su conocimiento, cada una usa su propio cúmulo (su POV) y las estrellas no mezclan autorías. Dos POV pueden decir cosas distintas del mismo tema: esa diferencia es información, no un error.

### Reglas de fase y carpeta

- `nebula`: vive en `inbox/`. Contenido crudo sin procesar.
- `formacion`: vive **ya en su carpeta destino** según el mapeo de arriba. Espera aprobación humana para pasar a `activa` — no requiere movimiento posterior entre carpetas.
- `activa`, `muriendo`: viven en `stars/` (carpeta según tipo).
- `muerta`, `remanente`: se mueven a `archive/`.

> El tipo `document` agrupa **fuentes de referencia operativa** (procedimientos, formatos, diagramas de flujo, ayudas visuales, descripciones de puesto) que enriquecen a otras estrellas. No confundir con `registros` — esa carpeta queda reservada para `changelog` y `claude_conversation`, que son notas de actividad generadas por el propio sistema.

---

## 3. Frontmatter Obligatorio

Toda estrella debe tener este frontmatter base:

```yaml
---
type: <ver tipos válidos abajo>
fase: nebula | formacion | activa | muriendo | muerta | remanente
tags:
  - tag1
cumulo: <POV: de quién es la verdad que contiene la estrella, según nova.config.yaml>
created: YYYY-MM-DD
updated: YYYY-MM-DD
author: Nombre_Apellido
---
```

Campos opcionales pero importantes:
```yaml
constellations:
  - "[[Nombre_Constelacion]]"
owner: Nombre_Apellido   # opcional: solo si alguien distinto al author mantiene la estrella
verificado: YYYY-MM-DD   # última vez que el contenido se confirmó contra su fuente (§15)
```

> `owner` dejó de ser obligatorio. En un vault personal casi siempre coincide con `author` o queda `por_asignar`, y exigirlo solo generaba advertencias sin valor. Úsalo cuando la estrella tenga un responsable distinto.

### Tipos válidos
`concept`, `adr`, `query`, `code`, `endpoint`, `meeting`, `project`, `person`, `system`, `dataset`, `database`, `table`, `pipeline`, `dashboard_spec`, `brd`, `runbook`, `document`, `changelog`, `claude_conversation`

### Campos de origen por tipo

Estos campos registran de dónde viene el contenido. Son opcionales y se llenan cuando existe la fuente:

```yaml
# concept
source: "de dónde sale la definición (documento, reunión, norma)"

# document
source_file: archivo.docx    # archivo original del que se tomó
document_id: DOC_ID          # identificador del documento en su sistema de origen

# meeting
fuente: read_ai | teams | zoom | meet | manual
fuente_id: "ID de la reunión en la herramienta de origen"
fuente_url: "liga al reporte o grabación"
fuente_archivo: "archive/<nombre>/"
```

Los campos de `meeting` se explican en su sección más abajo.

### Campos adicionales por tipo técnico

**`query`:**
```yaml
database: nombre_base_de_datos
tablas:
  - tabla1
  - tabla2
dependencies:
  - "[[tabla1]]"
summary: "Qué hace este query + qué toca. Máx 2 oraciones."
```

**`code`:**
```yaml
lenguaje: python | dax | bash | typescript | sql
dependencies:
  - "[[servicio_x]]"
summary: "Qué hace este código + qué usa. Máx 2 oraciones."
```

**Ancla al repo (`code`, `query`, `pipeline`):**
```yaml
repo: ruta/local/del/repo
ruta: carpeta/archivo.sql
commit: abc1234   # hash leído al crear o verificar la estrella
```

Si el código vive en un repo, la estrella **no lo copia**: guarda el ancla y documenta lo que el código no dice (porqué, decisiones, hallazgos, cómo se valida). El "qué hace" se lee del código en el commit indicado. Copiar el código fue la principal fuente de obsolescencia en el uso real: las estrellas técnicas se quedaban con versiones anteriores del repo. Si el código no tiene repo, la estrella es la fuente y el ancla queda vacía.

**`endpoint`:**
```yaml
method: GET | POST | PUT | DELETE | PATCH
url: /api/v1/recurso
servicio: nombre_del_servicio
dependencies:
  - "[[estrella_consumidora]]"
summary: "Qué hace este endpoint + qué servicio lo expone. Máx 2 oraciones."
```

**`meeting`:**
```yaml
fecha: YYYY-MM-DD
participantes:
  - "[[nombre-apellido]]"
fuente: read_ai | teams | zoom | meet | manual
fuente_id: "ID de la reunión en la herramienta de origen"
fuente_url: "Liga al reporte o grabación en la herramienta de origen"
fuente_archivo: "archive/<nombre>/"
```

`fuente_id` es la llave para no duplicar: antes de crear una estrella de reunión, busca en `stars/reuniones/` si ya existe una con el mismo `fuente_id`. Si la reunión no viene de una herramienta con ID (notas manuales), usa `fuente: manual` y deja `fuente_id` vacío.

`fuente_archivo` apunta a la copia fiel del original (resumen y transcript sin modificar). Las reuniones de Read.ai entran con `/read-ai-sync`, a mano o desde la tarea programada; la carpeta de `archive/` se versiona junto con la estrella.

---

## 4. Reglas de Naming

- Archivos: `kebab-case.md` — sin espacios, sin caracteres especiales, sin tildes en el nombre del archivo
- Títulos en el documento: español (o el idioma del vault), con tildes si aplica
- Tags: `snake_case`
- Wikilinks: `[[kebab-case]]` — usar nombre del archivo, no título H1

---

## 5. Reglas de Linking (Gravedad)

Cuando creas o modificas una estrella, aplica estas reglas:

1. **Dependencia directa**: Si una estrella referencia explícitamente a otra (una query usa una tabla, un código llama a un endpoint), crea el wikilink `[[target]]` en el cuerpo Y agrega el entry en `dependencies` del frontmatter.

2. **Pertenencia a constelación**: Toda estrella `activa` debe linkear a al menos una constelación. Si no existe constelación adecuada, marca con tag `sin-constelacion` y repórtalo.

3. **Backlinks calculados**: Si A → B, no edites B para agregar el regreso. El índice del MCP calcula los links de entrada a partir de los `dependencies` y wikilinks de salida; Obsidian los muestra en su panel. Mantenerlos a mano no escaló: en el uso real faltaba el 63% de los backlinks.

4. **Actualizar ambos lados**: Cuando agregas una estrella a una constelación, actualiza el campo `constellations` en el frontmatter de la estrella Y agrega el link en el archivo de la constelación.

5. **Wormholes (en pausa)**: links cross-cúmulo con `reason`. Quedan en pausa mientras el vault tenga un solo cúmulo: no se crean ni se sugieren. Los existentes se respetan.

6. **Impacto hacia arriba**: Cuando una nueva estrella contiene información que contradice, expande o precisa a una estrella destino existente (p. ej. una reunión con detalle operativo sobre un sistema ya documentado, un changelog que actualiza un estado, un ADR que reemplaza una decisión previa), marca esa estrella como **candidata a supernova** y repórtala al usuario junto con un diff descriptivo de qué cambió. El flujo por defecto es **reportar, no editar** — el usuario decide si invocar `/supernova`.

---

## 6. Pipeline de Enriquecimiento (Formación Estelar)

Cuando procesas contenido del inbox (`fase: nebula`):

### Paso 1: Clasificación
- Lee el contenido crudo
- Determina el `type` correcto según el contenido
- Para archivos `.sql` → `type: query`; para `.py` / notebooks → `type: code`; para texto narrativo → `concept`, `runbook`, o el tipo que mejor encaje
- Para XLSXs: autoclasifica — puede ser `dataset`, `concept`, o insumo de un dataset existente

### Paso 2: Enriquecimiento (solo tipos técnicos)
Para `query`, `code`, `endpoint`:
1. Analiza el contenido en profundidad
2. Extrae: tablas/servicios/dependencias referenciadas
3. Genera el `summary`: **exactamente 2 oraciones**. Formato: "Qué hace + qué toca/usa."
   - Ejemplo: "Script que carga el catálogo de productos desde el archivo CSV fuente. Lee `productos_raw.csv` y escribe en la tabla `dim_producto` del warehouse."
   - Evitar: resúmenes vagos, más de 2 oraciones, información redundante con el título

### Paso 2b: Fuente y vigencia (todos los tipos)
- Cada cifra, regla, decisión, nombre de objeto o rol lleva su fuente en el texto: ruta y línea, reunión con fecha, commit o ADR.
- Lo que no tenga fuente se escribe como "por confirmar" y no como hecho.
- Para tipos técnicos con repo: llena `repo`, `ruta` y `commit` y no copies el código.
- Llena `verificado` con la fecha en que confirmaste el contenido contra su fuente.

### Paso 3: Estructura del archivo
- Aplica el template del tipo correspondiente (ver `templates/`)
- Escribe el frontmatter completo
- Estructura el contenido (título H1, secciones)
- Deja `fase: formacion` — el humano la aprueba y cambia a `activa`

### Paso 4: Links y constelaciones
- Identifica qué constelaciones son relevantes y agrega al campo `constellations`
- Crea links a estrellas existentes que sean dependencias directas
- Si detectas links faltantes o huérfanas, repórtalo al usuario

---

## 7. Supernova (Re-enriquecimiento)

La supernova se dispara por **evidencia**: aparece algo posterior a `verificado` que contradice, precisa o reemplaza una afirmación de una estrella `activa`. Fuentes típicas: un commit nuevo en el repo anclado, una reunión, un changelog, un ADR o el hallazgo verificado de una auditoría (§15).

1. Antes de editar, confirma la discrepancia: cita la afirmación de la estrella y la evidencia nueva (ruta y línea). Si la evidencia es más débil que la fuente original (§15), reporta y no edites.
2. Su `fase` regresa a `formacion`.
3. Corrige solo lo afectado y agrega una línea en `## Historial`: fecha, qué decía, qué dice ahora y la evidencia.
4. Si es tipo técnico, re-ejecuta el enriquecimiento (summary + dependencies) leyendo el código en el repo anclado, y actualiza `commit`.
5. Actualiza `verificado` y `updated`.
6. Regenera los embeddings (vía `index_star` del MCP si está disponible).
7. Si hay conflictos que no puedes resolver (dependencias ambiguas, cambios que afectan varias estrellas conectadas), deja la estrella en su carpeta con `fase: formacion` y describe el conflicto al usuario. No la muevas a `inbox/`.

Cambios menores (typos, actualización de links) NO son supernova — no cambian `fase`.

---

## 8. Reglas de Fase

| Acción | Regla |
|---|---|
| `nebula → formacion` | Claude Code procesa el contenido. Toda estrella nueva nace en `formacion`, incluidos `changelog`, `claude_conversation` y `person`. La única excepción son las reuniones de `/read-ai-sync` que pasan el gate de calidad |
| `formacion → activa` | El `author` aprueba explícitamente. Excepción: las reuniones de `/read-ai-sync` se activan solas si pasan el gate de calidad (aprobación por política del author) |
| `activa → muriendo` | El `author` u `owner` decide deprecar |
| `muriendo → muerta` | El `author` u `owner` archiva |
| `muerta → activa` | Reactivación — requiere revisión completa |
| `* → remanente` | Solo el comando `/fusion` (en pausa: ver nota) |

> `/fusion` y las fases `muerta` y `remanente` siguen siendo válidas, pero quedan en pausa: en el uso real no se usaron. Una estrella que pierde vigencia se corrige con `/supernova` y conserva su historial (§7).

**Nunca cambies `fase: activa` a `fase: formacion` sin razón técnica documentada.**
**Nunca muevas archivos entre carpetas sin actualizar el frontmatter.**

---

## 9. Comportamiento con Estrellas según Fase

| Fase | Cómo tratarla |
|---|---|
| `activa` | Fuente de verdad. Citar directamente. |
| `formacion` | Indicar que está pendiente de verificación. Útil como referencia, no como verdad definitiva. |
| `muriendo` | Advertir explícitamente: "Esta información está marcada como deprecada." Buscar alternativa más reciente. |
| `muerta` | Solo referenciar si no hay alternativa. Indicar que está archivada. |
| `remanente` | Redirigir siempre a la estrella fusionada. No citar el contenido del remanente. |
| `nebula` | No existe para el usuario. Solo existe para Claude Code durante el procesamiento. |

---

## 10. Health Check — Señales de Alerta

Durante cualquier operación, reporta al usuario si detectas:

- **Huérfanas**: Estrellas sin ningún link entrante ni saliente (después de `ORPHAN_ALERT_DAYS` días)
- **Stale en formacion**: Estrellas en `formacion` desde hace más de `STALE_DRAFT_DAYS` días sin aprobarse
- **Co-ocurrencia de tags**: Dos estrellas con 3+ tags en común y sin link entre sí → posible conexión faltante
- **Constelación pesada**: Un archivo de constelación que pasa de `CONSTELLATION_MAX_TOKENS` tokens → sugerir sub-secciones o constelaciones hermanas. Se mide el costo de cargarla al contexto, no el número de estrellas.
- **Posibles duplicados**: Estrellas con similitud semántica >= `FUSION_THRESHOLD` → candidatos a `/fusion`
- **Vigencia vencida**: Estrella técnica cuyo repo anclado tiene commits en `ruta` posteriores a `commit`, o estrella cuyo `verificado` es más viejo que una reunión, changelog o ADR que la enlaza → candidata a supernova
- **Sin verificar**: Estrella `activa` sin `verificado` o con `verificado` de hace más de `VIGENCIA_DAYS` días
- **Reunión sin destino**: Reunión `activa` que no enlaza ninguna estrella de conocimiento ni dice explícitamente que no hubo nada que aterrizar

---

## 11. Constelaciones

### Estructura de una constelación
```markdown
---
type: constellation
cumulo: <nombre del cúmulo>
fase: activa
created: YYYY-MM-DD
updated: YYYY-MM-DD
---

# Nombre de la Constelación

Descripción del patrón de conocimiento que esta constelación representa.

## Estrellas en esta constelación

### Categoría A
- [[Estrella 1]]
- [[Estrella 2]]

## Conexiones con otras constelaciones
- [[Otra_Constelacion]] — por qué están relacionadas
```

### Reglas para constelaciones
- Las constelaciones NO son carpetas. No muevas estrellas entre carpetas para organizarlas — agrega links en la constelación.
- Una misma estrella puede pertenecer a múltiples constelaciones — esto es deseable.
- La fuente de verdad de qué estrellas tiene una constelación es el archivo de la constelación. En caso de discrepancia con el frontmatter de la estrella, la constelación gana.
- No hay mínimo ni máximo de estrellas. Una constelación de proyecto con pocas estrellas es válida, y una con más de cien funciona si está organizada en sub-secciones.

---

## 12. Uso del MCP (cuando está disponible)

Flujo recomendado para buscar conocimiento:

1. `search_stars(query, detail_level="summary", max_results=10)` — screening inicial
2. Evalúa los summaries y selecciona los 2-3 más relevantes
3. `search_stars(query, detail_level="standard")` de los seleccionados — confirmar relevancia
4. `get_star(path, detail_level="full")` de 1-2 estrellas específicas — trabajar con el contenido
5. Solo usa `detail_level="complete"` para problemas complejos que requieren el grafo completo

**Siempre filtra por `fase_filter="activa"` salvo que el usuario pida explícitamente ver otros estados.**

---

## 13. Convención de Commits (historial local)

```
[star] descripción breve de la estrella creada o modificada
[constellation] qué constelación se actualizó
[fix] corrección de links rotos, frontmatter incorrecto, etc.
[fusion] resultado de fusión de estrellas
[big-bang] ingesta masiva desde fuente externa
[audit] resultados de una auditoría de conocimiento
[rules] cambios en reglas, comandos o templates del sistema
```

El mensaje explica **por qué** se hizo el cambio, no solo qué cambió.

---

## 14. Ciclo de Vida y Versionado Local

**El vault es local. No se sincroniza con ningún servidor.** El contenido de las estrellas es material interno y no sale de la máquina del usuario.

### Operaciones git prohibidas

Claude **nunca** ejecuta ninguna de estas, ni siquiera si el usuario lo pide de pasada dentro de otro flujo:

`git push` · `git pull` · `git fetch` · `git remote add` · `git clone` hacia o desde un remoto · `gh` (GitHub CLI) · cualquier comando que publique el vault en un servicio externo

Cuando un flujo necesite una operación en un remoto (en este vault o en otro repo que el usuario trabaje con Claude), Claude le da los comandos listos en el chat, uno por bloque, y el usuario los corre. Claude tampoco hace cambios por API en servicios externos: todo cambio de código pasa por git.

Si el usuario pide explícitamente publicar el vault en un remoto, no lo hagas: recuérdale que Nova opera en modo local por privacidad y pídele que confirme el cambio de política como una decisión aparte.

### Operaciones git permitidas

Solo las que se quedan en el disco del usuario: `git add`, `git commit`, `git status`, `git log`, `git diff`, `git mv`, `git restore`. Sirven para tener historial y poder revertir, nada más.

### Reglas del ciclo

- El verbo de aprobación es `/aprobar`: pasa una estrella de `formacion` a `activa`. No commitea: aprobar y versionar son pasos separados.
- Las sesiones inician con un reporte de estado local vía el hook `SessionStart` (`.claude/hooks/vault-status.sh`): cuántas estrellas están en formación y cuántos cambios hay sin commitear. El hook es de solo lectura y no toca la red.
- Convención de commits: ver §13. El commit se hace por lotes cuando el usuario lo pide. Claude no commitea por su cuenta.
- Para versionar, Claude agrupa el backlog en lotes con sentido (por ejemplo: reuniones con sus originales, estrellas de un proyecto, cambios de reglas) y explica en el mensaje por qué se hizo el cambio. Muestra siempre la lista exacta de archivos y confirma antes de commitear. Nunca `git add -A` a ciegas: barrería `.obsidian/`, `.claude/worktrees/`, borrados y otro ruido no relacionado.

---

## 15. Evidencia, Vigencia y Auditoría

### Jerarquía de evidencia
Cuando dos fuentes dicen cosas distintas, gana la de mayor rango:

1. **Primaria**: artefacto verificable (código o SQL en un repo, documento oficial, ley, resultado registrado).
2. **ADR o changelog** del vault.
3. **Reunión con transcript** archivado.
4. **Resumen de reunión** sin transcript.
5. **Memoria del agente** (notas de sesiones anteriores).
6. **Inferencia** (deducción sin fuente directa).

Que una estrella cite una reunión no prueba la afirmación: hay que verificar que la reunión lo diga.

### Clases de afirmación
Una auditoría clasifica cada afirmación verificable (cifra, regla, nombre de objeto, decisión, rol, fecha, estado) en una clase:

| Clase | Criterio |
|---|---|
| `primaria` | Respaldada por un artefacto verificable |
| `reunion` | Respaldada por lo dicho en una reunión |
| `inferida` | Deducida, sin fuente directa encontrada |
| `supuesto` | Sin fuente, o marcada como supuesto o "por confirmar" |
| `contradicha` | Otra fuente dice otra cosa hoy; se citan ambas |
| `obsoleta` | Fue cierta, pero hay evidencia posterior con fecha que la cambió |
| `plan` | Intención o paso futuro; se indica si se ejecutó o se abandonó |

### Verificación antes de corregir
Ningún hallazgo de un agente se aplica a una estrella sin pasar por un verificador adversarial que intente refutarlo (diferencia de alcance, de periodo o de nivel de detalle; fuente contraria más vieja; lectura equivocada). En el uso real el verificador descartó 1 de cada 4 hallazgos.

### Auditoría periódica
`/auditoria-conocimiento` repite la clasificación por dominio (cada trimestre o al cerrar un proyecto) y compara contra la auditoría anterior. Metas de referencia: menos de 5% de afirmaciones inferidas sin fuente y menos de 3% obsoletas.

---

*Estas reglas se aplican en todos los slash commands del vault. Si hay conflicto entre estas reglas y una instrucción específica del usuario, el usuario tiene prioridad — pero registra la excepción como un `changelog`.*
