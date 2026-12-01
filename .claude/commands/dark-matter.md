# /dark-matter

Health check del vault. Detecta problemas, conexiones faltantes y oportunidades de organización.

## Uso

```
/dark-matter
/dark-matter --solo-criticos
/dark-matter --tipo orphans
```

## Instrucciones

Ejecuta los siguientes checks y presenta un reporte consolidado.

### Check 1: Estrellas huérfanas (Orphans)

Busca estrellas en `stars/` con `fase: activa` que:
- No tienen ningún link saliente (`dependencies` vacío Y sin wikilinks `[[]]` en el cuerpo)
- No tienen ningún link entrante (ninguna otra nota las referencia)

Umbral: reportar si llevan más de `ORPHAN_ALERT_DAYS` días sin conexiones (ver `health_thresholds` en `nova.config.yaml`).

### Check 2: Estrellas stale en formacion

Busca en `stars/` (todas las subcarpetas) archivos con `fase: formacion` cuyo `created` o `updated` tenga más de `STALE_DRAFT_DAYS` días (ver `health_thresholds` en `nova.config.yaml`). Estas están listas para revisión: sugiere `/aprobar`.

### Check 3: Candidatos a Fusión Estelar

Busca pares de estrellas con similitud semántica >= `FUSION_THRESHOLD` (ver `health_thresholds` en `nova.config.yaml`).

Si el MCP está disponible: usa `report_dark_matter(check_fusion_candidates=true)`.

Si no hay MCP: busca estrellas con el mismo título o títulos muy similares, o estrellas con exactamente los mismos tags y mismo tipo.

Agrupa en clusters de 3+ estrellas cuando aplique. Son candidatos a `/fusion`, que está en pausa (CLAUDE.md §8): solo informa, no ejecutes ni propongas ejecutar la fusión.

### Check 4: Materia oscura — conexiones implícitas faltantes

Busca pares de estrellas con 3+ tags en común que no están conectadas entre sí. Estos son links probablemente faltantes.

### Check 5: Constelaciones en mal estado

**Pesadas**: archivos de constelación de más de `CONSTELLATION_MAX_TOKENS` tokens (aprox. caracteres / 4; ver `health_thresholds` en `nova.config.yaml`) → sugerir sub-secciones o constelaciones hermanas. No hay mínimo ni máximo de estrellas.

**Estrellas sin constelación**: estrellas `activa` que no aparecen en ninguna constelación y no tienen `constellations` en su frontmatter.

### Check 6: Constelaciones emergentes

Detecta clusters de estrellas que comparten múltiples tags y no tienen constelación propia, con al menos `CONSTELLATION_MIN_CLUSTER` estrellas (ver `health_thresholds` en `nova.config.yaml`).

Para cada cluster, propone:
- Nombre sugerido de la constelación (inferido de los tags comunes)
- Lista de estrellas candidatas

### Check 7: Wormholes (en pausa)

Solo aplica cuando haya más de un cúmulo activo (CLAUDE.md §5.5). Mientras tanto, omite este check.

### Check 8: Errores de transcripción (glosario)

Si existe `glosario.md` en la raíz, busca en `stars/` y `constellations/` los errores de las secciones confirmadas (columna "Errores"). Ignora las líneas que documentan correcciones (las que empiezan con `> Correcciones de transcripción` o `> Nota`). No busques en `archive/`: ahí viven las transcripciones crudas como registro original.

- Errores con regla `auto`: repórtalos como corrección directa.
- Errores con regla `contextual`: repórtalos con la línea de contexto para que el usuario decida.

No corrijas nada desde este check; solo reporta.

### Check 9: Vigencia

- **Técnicas con ancla**: para cada estrella con `repo` y `ruta`, revisa si hay commits posteriores a `commit` en esa ruta (`git -C <repo> log --oneline <commit>..HEAD -- <ruta>`, solo lectura). Si los hay, es candidata a supernova. Si el `repo` no existe en disco, informa "repo no encontrado" y sigue con el resto; no falla.
- **Evidencia posterior**: estrellas cuyo `verificado` es anterior a una reunión, changelog o ADR que las enlaza.
- **Sin verificar**: estrellas `activa` sin `verificado` o con `verificado` de hace más de `VIGENCIA_DAYS` días.

### Check 10: Reuniones sin destino

Reuniones `activa` que no enlazan ninguna estrella de conocimiento (todo lo que no sea `meeting`, `person`, `changelog` o `claude_conversation`) y no dicen explícitamente que no hubo nada que aterrizar. Son conocimiento que se quedó en la reunión.

---

## Formato del reporte

```
# Reporte de Materia Oscura — YYYY-MM-DD

## Resumen
- 🔴 Crítico: X problemas
- 🟡 Atención: Y situaciones
- 🟢 Oportunidades: Z sugerencias

---

## 🔴 Estrellas huérfanas (X)
- [[estrella-huerfana]] — X días sin conexiones

## 🔴 Estrellas stale en formacion (X)
- [[archivo]] — X días sin aprobarse → sugerir `/aprobar`

## 🟡 Candidatos a Fusión Estelar (X pares / Y clusters)
- [[estrella-a]] ↔ [[estrella-b]] — similitud: 0.94
  Cluster: [[a]], [[b]], [[c]] → candidatos a /fusion (en pausa, solo informar)

## 🟡 Conexiones implícitas faltantes (X)
- [[estrella-x]] ↔ [[estrella-y]] — 4 tags en común: tag1, tag2, tag3, tag4

## 🟡 Constelaciones en mal estado (X)
- [[Mi_Constelacion]]: ~12k tokens → organizar en sub-secciones o constelaciones hermanas

## 🟢 Estrellas sin constelación (X)
- [[estrella-sin-moc]] — tipo: query, tags: sql, reportes

## 🟢 Constelaciones emergentes sugeridas (X)
- Sugerencia: "Nombre_Sugerido" — 6 estrellas candidatas: [[a]], [[b]]...

## 🟡 Vigencia (X)
- [[estrella-tecnica]]: 3 commits en `ruta` desde `abc1234` → /supernova
- [[estrella]]: verificado 2026-01-10, enlazada por [[reunion-2026-03-02]] → revisar

## 🟡 Reuniones sin destino (X)
- [[reunion-2026-03-02]]: no enlaza estrellas de conocimiento

## 🟡 Errores de transcripción (X)
- [[estrella]]: "Variante" → Correcto (auto)
- [[estrella]]: "Variante" → ¿Correcto? (contextual) — línea de contexto

---

## Acciones recomendadas

1. Revisar el cluster [[a]], [[b]], [[c]] (candidato a `/fusion`, en pausa: solo informar)
2. Aprobar o descartar estrellas stale en `stars/`
3. Crear constelación "Integraciones_ERP" — responder: sí/no
4. Agregar links faltantes entre [[x]] ↔ [[y]]
```

---

**Notas:**
- El reporte es de solo lectura. `/fusion` está en pausa (CLAUDE.md §8): los clusters se informan y no se ejecutan sin petición explícita.
- Para crear constelaciones emergentes: el usuario confirma y Claude ejecuta.
- Sin MCP disponible, los checks de similitud semántica son aproximados (basados en título y tags).
