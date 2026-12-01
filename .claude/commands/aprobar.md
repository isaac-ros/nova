# /aprobar

Pasa una estrella de `fase: formacion` a `fase: activa`. Aprobar y versionar son pasos separados: el commit se hace por lotes cuando el usuario lo pide (CLAUDE.md §14).

Es el verbo diario de cierre del ciclo.

**El vault es local.** Este comando nunca hace `push`, `pull` ni `fetch`. Nada sale de la máquina (CLAUDE.md §14).

## Uso

```
/aprobar                  # interactivo: lista todas las estrellas en formacion y el usuario elige
/aprobar [nombre|path]    # aprueba una estrella específica
/aprobar todas            # aprueba todas las que estén en formacion
```

## Instrucciones

### 1. Descubrir estrellas en formación

Busca en `stars/` (todas las subcarpetas) los archivos con `fase: formacion`.

No busques en `inbox/`: bajo el modelo actual (CLAUDE.md §2) las estrellas en formación ya viven en su carpeta destino.

Si se pasó un nombre o path, filtra a esa estrella. Si no hay ninguna, informa "No hay estrellas en formación pendientes" y detente.

### 2. Presentar para revisión

Muestra una tabla con: nombre, tipo, carpeta, resumen corto (`summary` o la definición del blockquote inicial), días en formación, `updated`.

Marca como stale las que superen `STALE_DRAFT_DAYS` de `health_thresholds` en `nova.config.yaml`.

Si la invocación fue sin argumento, pregunta cuáles aprobar: todas, una lista específica, o cancelar.

### 3. Gate de calidad (antes de activar cada estrella)

Una estrella `activa` es fuente de verdad, así que valida lo mínimo antes de promoverla:

- **Frontmatter obligatorio completo**: `type`, `fase`, `tags`, `cumulo`, `created`, `updated`, `author`. `owner` es opcional.
- **`author`**: si está en `por_asignar`, adviértelo. No bloquea la aprobación.
- **Constelación**: al menos una entrada en `constellations`, o el tag `sin-constelacion` (CLAUDE.md §5.2). Las reuniones de `/read-ai-sync` son más estrictas: ahí el tag no basta.
- **Wikilinks del cuerpo**: que resuelvan a un archivo existente en `stars/`, `constellations/` o `archive/`. Reporta los rotos.
- **`verificado`**: en estrellas de conocimiento (todos los tipos menos `meeting`, `changelog`, `claude_conversation`, `constellation` y `person`), que exista y tenga fecha. Si la estrella vuelve de un `/supernova`, que sea posterior al `updated` anterior y que `## Historial` tenga la línea del cambio (CLAUDE.md §7, §15).
- **Ancla al repo** (`code`, `query`, `pipeline`): si `repo` está lleno, que `ruta` y `commit` también lo estén y que el cuerpo no copie el código (CLAUDE.md §3).
- **Fuente**: cifras, reglas, decisiones, nombres de objeto y roles con su fuente en el texto, o marcados como "por confirmar" (CLAUDE.md §6 Paso 2b).

Estas tres últimas validaciones son advertencias, no bloquean la aprobación.

Si algo falla, repórtalo y pregunta: aprobar de todas formas, o corregir primero. Nunca auto-corrijas contenido sustantivo sin permiso.

### 4. Aplicar la transición

Para cada estrella aprobada:
- `fase: formacion` → `fase: activa`
- `updated`: fecha actual
- No muevas archivos. Ya están en su carpeta destino.

### 5. Sin commit

`/aprobar` no commitea. Atar la aprobación al commit hizo que se acumularan cientos de archivos sin versionar: cuando la persona aprobaba en Obsidian o en otro flujo, el commit nunca llegaba. El versionado se hace por lotes cuando el usuario lo pide (CLAUDE.md §14). Al terminar, reporta cuántos archivos quedan sin commitear.

### 6. Cerrar el ciclo hacia arriba (gravedad bidireccional)

Aplica el principio §1.8 y la regla §5.6 de CLAUDE.md.

Para las estrellas recién activadas, evalúa si alguna deja stale a otra estrella `activa` (agrega hechos, contradice un estado, documenta una integración nueva). Reporta candidatos a `/supernova`.

**Regla por defecto:** reportar, no editar.

### 7. Reporte final

```
✦ Aprobadas: N estrellas → activa
   - [[estrella-1]] (tipo)
   - [[estrella-2]] (tipo)
   Sin commitear: N archivos (versionar cuando lo pidas)
   Candidatos a supernova (hacia arriba): [[destino]] — razón   (o: ninguno)
   Advertencias: [author en por_asignar: X · wikilinks rotos: Y · sin verificado: Z · sin ancla al repo: W · sin fuente: V]
```

---

**Reglas:**
- El usuario aprueba. Claude nunca auto-aprueba. Toda re-aprobación (por ejemplo después de un `/supernova`) también pasa por `/aprobar`; no se cambia `fase` a mano.
- `/aprobar` solo toca estrellas en `formacion` y no commitea. El versionado se pide aparte: lista exacta de archivos (incluida la carpeta de `fuente_archivo` de las reuniones) y confirmación antes de commitear.
- Nunca `push`, `pull`, `fetch` ni ningún comando que contacte un remoto. El vault no se publica en ningún servicio externo.
