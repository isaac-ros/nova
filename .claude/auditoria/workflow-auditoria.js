export const meta = {
  name: 'auditoria-conocimiento',
  description: 'Auditoría de conocimiento por dominio: clasificar afirmaciones de estrellas, re-auditar omitidas y verificar contradicciones',
  phases: [
    { title: 'Auditar', detail: 'un auditor por lote' },
    { title: 'Verificar', detail: 'un verificador adversarial por lote para contradicha y obsoleta' },
  ],
}

// args: { vault, memoria?, dominio, fuentes, model?, effort?, lotes: [{ clave, nombre, estrellas: [rutas relativas al vault] }] }
// model por defecto 'sonnet', effort por defecto 'high'. Tope real de agentes: 2 por lote (auditor y verificador) más 1 por lote si hay re-auditoría de omitidas.
// Lotes de 15 a 18 estrellas. En un vault de referencia cada par auditor + verificador costó ~0.25 a 0.35 M tokens.
const LOTES = args.lotes
const DOMINIO = args.dominio
const VAULT = args.vault
const MEMORIA = args.memoria ? `\n- Memoria del agente: ${args.memoria}. Es evidencia débil: notas de sesiones anteriores, pueden estar desactualizadas.` : ''
const OPTS = { model: args.model || 'sonnet', effort: args.effort || 'high' }

const CLAIM_SCHEMA = {
  type: 'object',
  properties: {
    estrellas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          estrella: { type: 'string' },
          veredicto: { type: 'string', enum: ['solida', 'revisar', 'dudosa'] },
          resumen: { type: 'string', description: 'Una o dos oraciones sobre la salud de la estrella' },
          afirmaciones: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', description: 'slug-de-estrella#n' },
                texto: { type: 'string' },
                linea: { type: 'integer' },
                clase: { type: 'string', enum: ['primaria', 'reunion', 'inferida', 'supuesto', 'contradicha', 'obsoleta', 'plan'] },
                evidencia: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: { ruta: { type: 'string' }, linea: { type: 'integer' }, cita: { type: 'string' } },
                    required: ['ruta', 'cita'],
                  },
                },
                confianza: { type: 'string', enum: ['alta', 'media', 'baja'] },
                nota: { type: 'string' },
              },
              required: ['id', 'texto', 'clase', 'evidencia', 'confianza', 'nota'],
            },
          },
        },
        required: ['estrella', 'veredicto', 'resumen', 'afirmaciones'],
      },
    },
    costo_observaciones: { type: 'string', description: 'Qué fuentes faltaron o fueron difíciles de usar' },
  },
  required: ['estrellas'],
}

const VERDICT_SCHEMA = {
  type: 'object',
  properties: {
    veredictos: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          confirmado: { type: 'boolean' },
          clase_final: { type: 'string', enum: ['primaria', 'reunion', 'inferida', 'supuesto', 'contradicha', 'obsoleta', 'plan'] },
          fuente_estrella: { type: 'object', properties: { ruta: { type: 'string' }, linea: { type: 'integer' }, cita: { type: 'string' } }, required: ['ruta', 'cita'] },
          fuente_contraria: { type: 'object', properties: { ruta: { type: 'string' }, linea: { type: 'integer' }, cita: { type: 'string' } }, required: ['ruta', 'cita'] },
          cual_es_vigente: { type: 'string', description: 'Qué versión parece vigente hoy y por qué; o "indeterminado"' },
          razon: { type: 'string' },
        },
        required: ['id', 'confirmado', 'clase_final', 'razon'],
      },
    },
  },
  required: ['veredictos'],
}

const FUENTES = `
Fuentes de evidencia (solo lectura):
- Vault Nova en ${VAULT}: reuniones en stars/reuniones/ (campo fecha y fuente_archivo), changelogs en stars/registros/, ADRs en stars/decisiones/, originales de reuniones (Transcript.txt, Recap.txt, meeting.json) en archive/<carpeta>/, insumos en inbox/.
${args.fuentes}${MEMORIA}
Busca con Grep/Glob antes de leer archivos completos. No ejecutes SQL, notebooks ni llamadas a servicios. No edites ningún archivo.`

const CLASES = `
Clases (una por afirmación):
- primaria: respaldada por un artefacto verificable (código o SQL en los repos, documento oficial, ley, resultado registrado).
- reunion: respaldada por lo dicho en una reunión; en nota indica quién y la fecha.
- inferida: deducida por el autor o un agente; plausible, sin fuente directa encontrada.
- supuesto: sin fuente, o el propio texto la marca como supuesto o por confirmar.
- contradicha: otra fuente del vault o de los repos dice otra cosa distinta HOY; cita ambas.
- obsoleta: fue cierta, pero hay evidencia posterior (con fecha) que la cambió; cita la evidencia posterior.
- plan: intención o paso futuro; en nota di si ya se ejecutó, sigue pendiente o se abandonó, con evidencia.
Jerarquía de evidencia: primaria > ADR o changelog > reunión con transcript > resumen de reunión > memoria del agente > inferencia.
Reglas:
- Una afirmación es un hecho verificable: dato, cifra, regla, nombre de tabla o columna, decisión, rol, fecha, estado. Ignora redacción y opiniones.
- Por estrella, extrae entre 5 y 12 afirmaciones, priorizando las que un agente usaría para ejecutar trabajo (cifras, reglas de negocio, nombres de objetos, decisiones, estados) y las que suenan dudosas.
- Toda evidencia lleva ruta y una cita corta literal; incluye línea cuando puedas. Si no encontraste fuente, evidencia es [] y la clase es inferida o supuesto.
- Marca contradicha u obsoleta solo con una cita concreta de la otra fuente. Una diferencia de nivel de detalle no es contradicción.
- Que la estrella cite una reunión no prueba la afirmación: verifica que la reunión lo diga.
- veredicto: solida (casi todo primaria/reunion, sin contradicciones), revisar (hay supuestos importantes u obsolescencia), dudosa (contradicciones o afirmaciones clave sin respaldo).`

const auditar = (lote, sufijo = '') => agent(
  `Eres auditor de conocimiento del vault Nova, dominio ${DOMINIO}. Lote "${lote.nombre}".
Evalúa si lo que afirman estas estrellas está respaldado por evidencia, es un supuesto, o se contradice con otras fuentes.

Estrellas del lote (rutas relativas a ${VAULT}):
${lote.estrellas.map(s => '- ' + s).join('\n')}
${FUENTES}
${CLASES}

Busca contradicciones también entre las estrellas del lote y con otras estrellas del vault del mismo dominio. Devuelve un objeto por cada estrella del lote, sin omitir ninguna. Usa el slug del archivo como prefijo de id (ej. "mi-estrella#3").`,
  { label: `auditar:${lote.clave}${sufijo}`, phase: 'Auditar', schema: CLAIM_SCHEMA, ...OPTS }
)

// En el uso real un auditor omitió 3 de 13 estrellas de su lote. Se detectan las omitidas
// comparando slugs y se auditan en una segunda llamada antes de verificar.
const slug = (p) => p.split('/').pop().replace(/\.md$/, '')
const audit = async (lote) => {
  const res = await auditar(lote)
  if (!res) return null
  const vistas = new Set(res.estrellas.map(e => slug(e.estrella)))
  const faltan = lote.estrellas.filter(p => !vistas.has(slug(p)))
  if (!faltan.length) return res
  log(`${lote.clave}: ${faltan.length} estrellas omitidas, re-auditando`)
  const extra = await auditar({ ...lote, estrellas: faltan }, ':omitidas')
  return extra ? { ...res, estrellas: [...res.estrellas, ...extra.estrellas] } : res
}

const verify = (res, lote) => {
  if (!res) return null
  const sospechosas = res.estrellas.flatMap(e => e.afirmaciones
    .filter(a => a.clase === 'contradicha' || a.clase === 'obsoleta')
    .map(a => ({ estrella: e.estrella, ...a })))
  if (!sospechosas.length) return { lote: lote.clave, auditoria: res, verificacion: { veredictos: [] } }
  return agent(
    `Eres verificador adversarial de una auditoría de conocimiento del vault Nova (${VAULT}), dominio ${DOMINIO}. Un auditor marcó estas afirmaciones como contradichas u obsoletas. Tu trabajo es intentar REFUTAR cada hallazgo.

Hallazgos:
${JSON.stringify(sospechosas, null, 1)}
${FUENTES}

Para cada hallazgo:
1. Abre la estrella y confirma que la afirmación está ahí (ruta y línea, cita literal).
2. Abre la fuente contraria y confirma que dice otra cosa (ruta y línea, cita literal).
3. Decide si es una contradicción real o un falso positivo: diferencia de alcance, de nivel de detalle, de periodo o de unidad; la estrella ya documenta el cambio; la fuente contraria es más vieja; o el auditor leyó mal.
4. Si es obsoleta, confirma que la evidencia posterior tiene fecha posterior.
confirmado=true solo si encontraste y citaste ambas fuentes y la discrepancia es real. Ante duda, confirmado=false y explica en razon. clase_final es la clase que corresponde después de tu revisión. En cual_es_vigente di qué versión parece vigente hoy.`,
    { label: `verificar:${lote.clave}`, phase: 'Verificar', schema: VERDICT_SCHEMA, ...OPTS }
  ).then(v => ({ lote: lote.clave, auditoria: res, verificacion: v }))
}

const results = await pipeline(LOTES, (l) => audit(l), verify)
const ok = results.filter(Boolean)
log(`Lotes completos: ${ok.length}/${LOTES.length}`)
return ok
