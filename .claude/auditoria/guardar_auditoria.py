"""Guarda los resultados de una corrida de /auditoria-conocimiento.
Uso: python -I guardar_auditoria.py <journal.jsonl> <nombre> <carpeta_salida>
Lee el journal del workflow y escribe resultados-<nombre>.json y resumen-<nombre>.md en la carpeta de salida.
Une las etiquetas auditar:<lote> y auditar:<lote>:omitidas.
"""
import json, os, sys, collections
JOURNAL, NOMBRE, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
labels, results, order = {}, {}, []
for l in open(JOURNAL, encoding='utf-8'):
    o = json.loads(l)
    if o.get('type') == 'started':
        labels[o['key']] = o['label']
    if o.get('type') == 'result' and o.get('result') is not None:
        lab = labels.get(o['key'], o['key'])
        r = o['result']
        if isinstance(r, str):
            try: r = json.loads(r)
            except Exception: pass
        results[lab] = r
lotes = [k.split(':')[1] for k in results if k.startswith('auditar:') and not k.endswith(':omitidas')]
data = {}
for lo in lotes:
    a = results.get('auditar:' + lo)
    om = results.get('auditar:' + lo + ':omitidas')
    if isinstance(a, dict) and isinstance(om, dict) and om.get('estrellas'):
        a = {**a, 'estrellas': a['estrellas'] + om['estrellas']}
    data[lo] = {'auditoria': a, 'verificacion': results.get('verificar:' + lo)}
json.dump(data, open(f'{OUT}/resultados-{NOMBRE}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

def esc(s):
    return (s or '').replace('|', '/').replace('\n', ' ')

md = []; tot_cls = collections.Counter(); tot_ver = collections.Counter(); conf_tot = ver_tot = 0; por_lote = []
for lo in lotes:
    a = data[lo]['auditoria']
    if not isinstance(a, dict) or not isinstance(a.get('estrellas'), list):
        print('aviso: lote', lo, 'sin resultado de auditoría válido, se omite')
        continue
    for e in a['estrellas']:
        tot_ver[e['veredicto']] += 1
        for af in e['afirmaciones']:
            tot_cls[af['clase']] += 1
    vs = (data[lo]['verificacion'] or {}).get('veredictos') or []
    c = sum(1 for x in vs if x.get('confirmado')); conf_tot += c; ver_tot += len(vs)
    por_lote.append(f'{lo} {c} de {len(vs)}')
md.append('## Resumen\n')
md.append(f"- Lotes: {', '.join(lotes)}.")
md.append(f"- Estrellas auditadas: {sum(tot_ver.values())} ({', '.join(f'{k}: {v}' for k, v in tot_ver.most_common())}).")
tot = sum(tot_cls.values()) or 1
md.append(f"- Afirmaciones clasificadas: {sum(tot_cls.values())} ({', '.join(f'{k}: {v} ({100 * v / tot:.0f}%)' for k, v in tot_cls.most_common())}).")
dudosas = [os.path.basename(e['estrella'])[:-3] if e['estrella'].endswith('.md') else os.path.basename(e['estrella'])
           for lo in lotes if isinstance(data[lo]['auditoria'], dict) for e in data[lo]['auditoria']['estrellas'] if e['veredicto'] == 'dudosa']
md.append('- Dudosas (revisar primero): ' + (', '.join(f'[[{d}]]' for d in dudosas) if dudosas else 'ninguna') + '.')
md.append(f"- Contradicciones u obsolescencias confirmadas por el verificador: {conf_tot} de {ver_tot} ({'; '.join(por_lote)}).\n")
for lo in lotes:
    a = data[lo]['auditoria']; v = data[lo]['verificacion'] or {}
    if not isinstance(a, dict) or not isinstance(a.get('estrellas'), list):
        continue
    vd = {x['id']: x for x in (v.get('veredictos') or [])}
    md.append(f'## Lote `{lo}`\n')
    md.append('| Estrella | Veredicto | Resumen |\n|---|---|---|')
    for e in a['estrellas']:
        slug = os.path.basename(e['estrella']); slug = slug[:-3] if slug.endswith('.md') else slug
        md.append(f"| [[{slug}]] | {e['veredicto']} | {esc(e['resumen'])} |")
    md.append('')
    if vd:
        conf = [x for x in vd.values() if x.get('confirmado')]
        md.append(f'### Contradicciones y obsolescencias verificadas: {len(conf)} confirmadas de {len(vd)}\n')
        md.append('| Afirmación | Clase final | Vigente | Razón |\n|---|---|---|---|')
        for x in conf:
            md.append(f"| `{x['id']}` | {x['clase_final']} | {esc(x.get('cual_es_vigente'))} | {esc(x['razon'])} |")
        rej = [x for x in vd.values() if not x.get('confirmado')]
        if rej:
            md.append(f"\nDescartadas por el verificador: {', '.join('`' + x['id'] + '`' for x in rej)}.")
        md.append('')
    sup = [af for e in a['estrellas'] for af in e['afirmaciones'] if af['clase'] == 'supuesto']
    if sup:
        md.append(f'### Supuestos ({len(sup)})\n')
        for af in sup:
            md.append(f"- `{af['id']}`: {esc(af['texto'])}")
        md.append('')
open(f'{OUT}/resumen-{NOMBRE}.md', 'w', encoding='utf-8').write('\n'.join(md))
print(NOMBRE, 'lotes', lotes, dict(tot_ver), dict(tot_cls), f'confirmadas {conf_tot}/{ver_tot}', por_lote)
