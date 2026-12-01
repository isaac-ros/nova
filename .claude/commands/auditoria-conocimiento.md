# /auditoria-conocimiento

Clasifica las afirmaciones de las estrellas de conocimiento según su evidencia (CLAUDE.md §15) y verifica de forma adversarial las que parecen contradichas u obsoletas. Responde dos preguntas: qué del vault está respaldado, y qué ya no es verdad.

**Es de solo lectura sobre las estrellas.** No corrige nada. Los hallazgos confirmados se aplican después con `/supernova`, estrella por estrella, con historial.

## Uso

```
/auditoria-conocimiento <constelación o dominio>
/auditoria-conocimiento todo                # oleadas por dominio, una a la vez
```

## Por qué existe

En un vault de referencia, una auditoría de 303 estrellas encontró que 1 de cada 5 afirmaciones estaba obsoleta o contradicha, mientras que los supuestos eran solo 4%. Sin auditoría, esa deriva no se ve: las estrellas siguen en `activa` y los agentes las usan como verdad.

## Instrucciones

### 1. Definir el alcance

- **Sujeto:** estrellas de conocimiento, es decir, todos los tipos menos `meeting`, `person`, `changelog`, `claude_conversation` y `constellation`. Las reuniones y changelogs son evidencia, no sujeto.
- Lista las estrellas del dominio (por constelación) y pártelas en **lotes de 15 a 18** por subtema. Lotes temáticos encuentran más contradicciones internas.
- Excluye estrellas que se estén editando en la misma sesión (por ejemplo, la estrella que documenta la propia auditoría).

### 2. Definir las fuentes de evidencia

Pregunta al usuario o infiere de las estrellas:
- Repos de código del dominio (rutas locales, solo lectura).
- Documentos originales en `archive/` o `inbox/`.
- Carpeta de memoria del agente, si existe (evidencia débil).

Si una familia de estrellas viene de documentos que **no están en disco** (procedimientos, formatos, manuales), dilo en `fuentes`: el auditor verifica coherencia contra otras estrellas y reuniones, y no penaliza la falta del original.

### 3. Lanzar el workflow

Usa `.claude/auditoria/workflow-auditoria.js` con:

```json
{
  "vault": "<ruta absoluta del vault>",
  "memoria": "<ruta de memoria del agente, opcional>",
  "dominio": "<nombre y descripción corta del dominio>",
  "fuentes": "<lista de repos y carpetas de evidencia, una por línea con '- '>",
  "model": "<opcional, por defecto sonnet>",
  "effort": "<opcional, por defecto high>",
  "lotes": [{ "clave": "kebab-case", "nombre": "Subtema", "estrellas": ["stars/.../a.md"] }]
}
```

- **Modelo:** subagentes en un modelo de costo medio con esfuerzo alto. La orquestación queda en el modelo principal.
- **Tamaño:** hasta 5 lotes por corrida. Cada lote usa un auditor y un verificador (10 agentes), más hasta un auditor extra por lote si el primero omite estrellas y se re-auditan (tope real: 15 agentes). Para todo el vault, corre oleadas por dominio una tras otra.
- **Costo de referencia (de un vault de referencia):** ~0.25 a 0.35 M tokens por lote de 15 a 18 estrellas (auditor más verificador).
- El script re-audita las estrellas que el auditor omita y verifica todas las `contradicha` y `obsoleta`.

### 4. Guardar resultados

El journal es el archivo `journal.jsonl` de la corrida del workflow; la ruta la informa el propio workflow al terminar (o la carpeta de corridas de tu entorno).

```
python -I .claude/auditoria/guardar_auditoria.py <journal.jsonl del workflow> <nombre> archive/auditoria-conocimiento-<YYYY-MM-DD>/
```

Escribe `resultados-<nombre>.json` (cada afirmación con texto, línea, clase, evidencia con ruta y cita) y `resumen-<nombre>.md` (por lote: veredicto por estrella, hallazgos confirmados y descartados, supuestos).

### 5. Registrar

Crea un `changelog` en `stars/registros/changelog-auditoria-conocimiento-<dominio>-<YYYY-MM-DD>.md` (`fase: formacion`) con:
- Alcance, run, costo en tokens y fuentes usadas.
- La línea "**Nada de esto se aplicó a las estrellas.**"
- El contenido de `resumen-<nombre>.md`.

Enlázalo en la sección `### Registros` de cada constelación del dominio (la trae `templates/constellation.md`; agrégala si falta).

Si el usuario pide versionar, el commit usa el prefijo `[audit]` (CLAUDE.md §13), por lotes y con la lista exacta de archivos.

### 6. Calibrar (primera vez o al cambiar el prompt)

Antes de auditar todo el vault, corre un piloto en un dominio y arma una muestra de unos 20 hallazgos estratificada por clase (confirmados, descartados, supuestos, inferidas, reunión, primaria). El usuario marca cada uno: ok, mal (con la clase correcta) o no sé. Ajusta el prompt si hay errores sistemáticos.

### 7. Reporte

```
✦ Auditoría de conocimiento: <dominio>
   Estrellas: N (sólidas X · revisar Y · dudosas Z)
   Afirmaciones: N (primaria % · reunión % · inferida % · supuesto % · contradicha % · obsoleta % · plan %)
   Verificador: C de V hallazgos confirmados
   Dudosas (revisar primero): [[a]], [[b]], ...
   Changelog: [[changelog-auditoria-conocimiento-<dominio>-<fecha>]]
   Siguiente: /supernova sobre los hallazgos confirmados, empezando por las dudosas
```

---

**Reglas:**
- Los agentes solo leen: no editan estrellas, no ejecutan SQL, notebooks ni llamadas a servicios.
- Un hallazgo sin verificar no se aplica. En un vault de referencia el verificador descartó 1 de cada 4.
- Compara contra la auditoría anterior del mismo dominio cuando exista: lo que importa es la tendencia de `obsoleta`, `contradicha` e `inferida`.
