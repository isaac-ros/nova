# Instrucciones de uso de Nova

Nova es tu vault de conocimiento, editado a través de Claude Code (y visible en Obsidian). Todo el contenido son archivos de texto (`.md`), organizados en carpetas, con links entre sí. Este documento explica cómo usarlo sin necesidad de saber de git ni de markdown.

## El vault es local

Nada de lo que hay en Nova sale de tu máquina. No hay servidor, no hay repositorio remoto, no hay sincronización con la nube. Claude puede guardar un historial de cambios en tu propio disco para que puedas revertir si algo sale mal, y ahí termina. Claude no sube ni descarga nada.

## Antes de empezar

- Necesitas Claude Code instalado y abierto en la carpeta del vault.
- No hace falta memorizar comandos: basta con escribir en lenguaje normal lo que quieres hacer, y Claude decide qué comando o acción usar.
- Cada vez que abres una sesión nueva, Claude te dice cuántas notas están esperando tu revisión y cuántos archivos del vault tienen cambios sin guardar en el historial local.
- Los comandos de abajo se escriben empezando con `/` directamente en el chat.
- Todavía no existe el buscador semántico (el MCP). Claude lee los archivos directamente, y Obsidian te muestra qué notas enlazan a cada nota (backlinks).

## Tu punto de vista: `mi-pov`

Cada nota tiene un campo `cumulo` que dice de quién es la verdad que contiene. Por defecto vale `mi-pov`, que es el modo pensado para quien usará Nova de forma personal: todo lo que escribes es tu punto de vista. No tienes que hacer nada para activarlo.

Si más adelante varias personas juntan su conocimiento, cada una usa su propio cúmulo (su punto de vista). Cuando dos puntos de vista dicen cosas distintas sobre un mismo tema, esa diferencia es información y no un error.

## El ciclo de una idea dentro de Nova

Una nota nueva pasa por tres momentos:

1. **Llega cruda.** Pegas un texto, subes un archivo, o le cuentas a Claude algo que pasó en una reunión.
2. **Claude la procesa.** La convierte en una nota estructurada (una "estrella"), le pone título, tipo, resumen y la conecta con notas relacionadas. Queda marcada como pendiente de revisión. Toda nota nueva empieza así.
3. **Tú la apruebas.** Lees la nota, confirmas que está bien, y Claude la marca como vigente.

Guardar los cambios en el historial local es un paso aparte (ver "Guardar en el historial local"). El paso 3 es el único que requiere tu decisión sobre el contenido. Los pasos 1 y 2 los hace Claude.

## Fuente, "por confirmar" y vigencia

- **Toda cifra, regla, decisión, nombre de objeto o rol lleva su fuente**: un archivo y línea, una reunión con fecha, un commit o una decisión registrada. Lo que no tiene fuente se escribe como "por confirmar" y no se presenta como un hecho.
- **`verificado`** es la fecha en que se confirmó el contenido de la nota contra su fuente. Si una nota vigente lleva más de 90 días sin verificarse, o apareció evidencia más nueva que ella, Claude te lo avisa.
- **`## Historial`** es la sección de la nota donde queda anotado qué decía antes, qué dice ahora y con qué evidencia cambió.
- Las notas de código, consultas y pipelines no copian el código: guardan dónde vive (repositorio, ruta y commit) y explican lo que el código no dice.

## Comandos principales

### `/nebula-process`: procesar contenido nuevo

Úsalo cuando tengas material sin organizar: notas de una junta, un correo largo, un archivo Excel, un PDF. Claude lo lee, decide de qué tipo de nota se trata, y construye el archivo correspondiente. Al terminar te muestra un resumen de todo lo que creó y dónde quedó.

### `/formacion`: revisar lo pendiente

Muestra las notas que esperan aprobación y las revisa antes de que decidas: qué tan importantes son, si tienen fuente y si pasan el control de calidad. Es de solo lectura.

### `/aprobar`: dar por buena una nota

Es el comando del día a día. Pasa una nota de "pendiente de revisión" (`formacion`) a "vigente" (`activa`). No guarda nada en el historial: aprobar y guardar son pasos separados.

```
/aprobar                  # te muestra todas las pendientes y eliges
/aprobar nombre-de-la-nota
/aprobar todas
```

Antes de aprobar, Claude revisa lo mínimo (datos obligatorios, constelación, links que funcionan) y te muestra las advertencias. Si algo falla, tú decides si aprobar igual o corregir primero. También te avisa si la nota nueva deja desactualizada a otra nota vigente, para que decidas si usar `/supernova`.

### `/read-ai-sync`: traer reuniones de Read.ai

Trae las reuniones nuevas de Read.ai, guarda el original (resumen y transcripción) en `archive/` y crea la nota de la reunión. No duplica reuniones que ya existen. Las reuniones que pasan el control de calidad se activan solas; las demás quedan pendientes de tu revisión.

### `/supernova`: actualizar una nota que ya cambió

Si aparece evidencia nueva que contradice o precisa una nota vigente (una reunión, un cambio en el código, una decisión), este comando primero confirma la diferencia citando las dos fuentes. Luego corrige solo lo afectado, anota el cambio en el `## Historial` de la nota (qué decía, qué dice ahora y con qué evidencia), actualiza `verificado` y la deja otra vez en revisión para que pase por `/aprobar`. Si la evidencia nueva es más débil que la original, solo te avisa y no edita.

### `/dark-matter`: revisión de salud del vault

Un chequeo general: notas sin conexión con nada más, notas que llevan mucho tiempo esperando aprobación, posibles duplicados, temas relacionados que no están conectados, notas con vigencia vencida y reuniones que no aterrizaron en ninguna nota de conocimiento. Es de solo lectura: no cambia nada por su cuenta, solo te avisa y te sugiere qué hacer.

### `/auditoria-conocimiento`: auditoría de qué tan confiable es lo que hay

Revisa cada afirmación de un conjunto de notas y la clasifica según su evidencia (respaldada por un artefacto, por una reunión, inferida, supuesto, contradicha, obsoleta o plan). Cada hallazgo pasa por una verificación que intenta refutarlo antes de proponerte un cambio. Es de solo lectura y conviene correrla cada trimestre o al cerrar un proyecto.

### `/big-bang`: carga masiva

Para migrar de golpe una carpeta grande de archivos externos al vault. Claude hace un inventario primero, y procesa en lotes pequeños para que puedas revisar sobre la marcha. No corre solo, cada lote espera tu confirmación.

### `/fusion`: unir notas duplicadas (en pausa)

Este comando existe, pero está en pausa porque en la práctica no se ha usado. Si dos notas dicen lo mismo, lo más simple es corregir una con `/supernova`. Si decides usarlo, te muestra la nota combinada antes de aplicar nada.

## Guardar en el historial local

Guardar los cambios en el historial no ocurre solo ni al aprobar. Cuando quieras versionar, pídeselo a Claude ("guarda los cambios en el historial"). Claude agrupa el trabajo pendiente en lotes con sentido (por ejemplo, unas reuniones con sus originales, o las notas de un proyecto), te muestra la lista exacta de archivos y el mensaje, que explica por qué se hizo el cambio, y espera tu confirmación. Nunca guarda todo a ciegas.

## Preguntas frecuentes

**¿Tengo que aprender git?**
No. Cuando quieras guardar en el historial, se lo pides a Claude y él lo hace por lotes, con tu confirmación. `/aprobar` no guarda nada en el historial.

**¿Puedo simplemente contarle algo a Claude sin usar un comando?**
Sí. Describe lo que pasó o pega el contenido, y Claude identifica si conviene procesarlo como nota nueva.

**¿Qué pasa si apruebo algo por error?**
Si todavía no guardaste en el historial, pídele a Claude que devuelva la nota a "pendiente de revisión". Si ya lo guardaste, se puede revertir desde el historial local.

**¿Quién ve lo que apruebo?**
Solo tú. El vault vive únicamente en tu máquina: no se sube a ningún servidor ni se comparte con nadie. Si en algún momento quieres compartir una nota, tienes que sacarla del vault a mano y de forma deliberada.

**¿Puedo buscar por significado, como en un buscador?**
Todavía no. El buscador semántico (el MCP) está planeado pero no existe. Por ahora Claude busca leyendo los archivos y tú puedes usar la búsqueda y el panel de backlinks de Obsidian.
