/* =========================================================
   LEWYS HUB — Espace (cœur commun navigateur + serveur)
   Modèle de données, nettoyage du texte, application des modifications
   et journal (qui a fait quoi, quand). Le même code tourne dans le
   navigateur (affichage immédiat) et sur le serveur (référence).
   ========================================================= */

export const COLORS = ['default', 'gray', 'brown', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'red'];
export const BLOCK_TYPES = ['p', 'h1', 'h2', 'h3', 'todo', 'ul', 'ol', 'quote', 'callout', 'divider', 'toggle', 'code', 'link'];
export const COL_TYPES = ['title', 'text', 'number', 'select', 'multi', 'status', 'date', 'person', 'check', 'url', 'email', 'phone'];
export const VIEW_TYPES = ['table', 'board', 'gallery', 'dist'];
export const PAGE_KINDS = ['doc', 'db', 'home', 'months', 'onboarding', 'folder'];
/* Statuts de distribution (fiches hôtels) */
export const DIST = [
  { name:'Connecté', color:'green', short:'OK' }, { name:'Connecté (HC)', color:'yellow', short:'HC' }, { name:'En cours', color:'blue', short:'…' },
  { name:'À relancer', color:'brown', short:'↻' }, { name:'Pas encore démarché', color:'purple', short:'·' }, { name:'Non connecté', color:'gray', short:'–' },
  { name:'Pas possible', color:'pink', short:'✕' }, { name:'Refusé', color:'red', short:'✕' }, { name:'Terminé', color:'default', short:'■' }
];

const LIM = { blocks:3000, text:30000, rows:3000, cols:80, views:20, title:300, opts:200, cell:20000 };
const okId = id => typeof id === 'string' && /^[\w-]{1,48}$/.test(id);
const s = (v, n = 300) => String(v == null ? '' : v).slice(0, n);
const clone = o => JSON.parse(JSON.stringify(o));
export const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
export class EspaceError extends Error {}
const bad = m => { throw new EspaceError(m) };

/* ---------- Texte enrichi : seules quelques balises sûres sont conservées ---------- */
const KEEP = { b:'b', strong:'b', i:'i', em:'i', u:'u', s:'s', strike:'s', del:'s', code:'code', a:'a', span:'span', mark:'span' };
const BREAK = /^(br|div|p|li|tr)$/;
const decodeAttr = v => v.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const escAttr = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const escHtml = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
export function safeHref(u){
  u = String(u || '').trim();
  return /^(https?:\/\/|mailto:|tel:|#\/)/i.test(u) && !/[\s<>"]/.test(u) ? u : '';
}
export function sanitize(html){
  html = String(html == null ? '' : html).slice(0, LIM.text)
    .replace(/<(script|style|iframe|object|embed|template|svg|math)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  let out = '', last = 0; const stack = [];
  const text = t => t.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/&(?![a-zA-Z]{2,8};|#\d{1,6};|#x[0-9a-fA-F]{1,6};)/g, '&amp;');
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^<>]*)>/g; let m;
  while((m = re.exec(html))){
    out += text(html.slice(last, m.index)); last = re.lastIndex;
    const close = !!m[1], tag = m[2].toLowerCase(), attrs = m[3] || '';
    if(BREAK.test(tag)){ if(tag === 'br') out += '<br>'; else if(!close && out && !/<br>$/.test(out)) out += '<br>'; continue }
    const k = KEEP[tag]; if(!k) continue;
    if(close){ const i = stack.lastIndexOf(k); if(i < 0) continue; while(stack.length > i){ out += '</' + stack.pop() + '>' } continue }
    if(k === 'a'){ const h = attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i); const href = h ? safeHref(decodeAttr(h[1] || h[2] || h[3] || '')) : '';
      if(!href) continue; out += `<a href="${escAttr(href)}" target="_blank" rel="noopener">`; stack.push('a'); continue }
    if(k === 'span'){ const c = attrs.match(/class\s*=\s*(?:"([^"]*)"|'([^']*)')/i); const cls = c ? (c[1] || c[2] || '').split(/\s+/).filter(x => /^c-(gray|brown|orange|yellow|green|blue|purple|pink|red)(-bg)?$/.test(x)).join(' ') : '';
      if(!cls) continue; out += `<span class="${cls}">`; stack.push('span'); continue }
    out += '<' + k + '>'; stack.push(k);
  }
  out += text(html.slice(last));
  while(stack.length) out += '</' + stack.pop() + '>';
  return out.replace(/(<br>)+$/, '');
}
export const htmlToText = h => String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/* Markdown très simple -> blocs (modèles, réponses de Mira, collage de texte) */
export function mdInline(t){
  let h = escHtml(t);
  h = h.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|tel:)[^)\s]+)\)/g, (m, a, u) => `<a href="${escAttr(u)}">${a}</a>`)
       .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>')
       .replace(/(^|[\s(])((?:https?:\/\/)[^\s<)]+)/g, (m, p, u) => `${p}<a href="${escAttr(u)}">${u}</a>`);
  return sanitize(h);
}
export function mdToBlocks(md, idgen = rid){
  const out = []; let code = null;
  String(md || '').replace(/\r/g, '').split('\n').forEach(raw => {
    if(code){ if(/^```/.test(raw.trim())){ out.push(code); code = null } else code.x += (code.x ? '<br>' : '') + escHtml(raw); return }
    if(/^```/.test(raw.trim())){ code = { id:idgen(), t:'code', x:'' }; return }
    const ind = Math.min(4, Math.floor((raw.match(/^ */)[0].length) / 2)); const l = raw.trim();
    if(!l){ return }
    let m, b = { id:idgen(), t:'p', x:'' }; if(ind) b.ind = ind;
    if(l === '---' || l === '***'){ b.t = 'divider' }
    else if((m = l.match(/^(#{1,3})\s+(.*)$/))){ b.t = 'h' + m[1].length; b.x = mdInline(m[2]) }
    else if((m = l.match(/^\[( |x|X)\]\s*(.*)$/))){ b.t = 'todo'; b.x = mdInline(m[2]); if(m[1] !== ' ') b.c = true }
    else if((m = l.match(/^[-*•]\s+(.*)$/))){ b.t = 'ul'; b.x = mdInline(m[1]) }
    else if((m = l.match(/^\d+[.)]\s+(.*)$/))){ b.t = 'ol'; b.x = mdInline(m[1]) }
    else if((m = l.match(/^>>\s+(.*)$/))){ b.t = 'toggle'; b.x = mdInline(m[1]) }
    else if((m = l.match(/^>\s?(.*)$/))){ b.t = 'quote'; b.x = mdInline(m[1]) }
    else if((m = l.match(/^!\s*(\S+)\s+(.*)$/u)) && /\p{Extended_Pictographic}/u.test(m[1])){ b.t = 'callout'; b.icon = m[1]; b.x = mdInline(m[2]) }
    else if((m = l.match(/^@\[([^\]]*)\]\(([^)\s]+)\)$/))){ b.t = 'link'; b.x = escHtml(m[1]); b.url = safeHref(m[2]) }
    else b.x = mdInline(l);
    out.push(b);
  });
  if(code) out.push(code);
  return out;
}
export function blocksToText(blocks){
  let n = 0;
  return (blocks || []).map(b => { const pad = '  '.repeat(b.ind || 0), t = htmlToText(b.x);
    if(b.t !== 'ol') n = 0;
    switch(b.t){
      case 'h1': return pad + '# ' + t; case 'h2': return pad + '## ' + t; case 'h3': return pad + '### ' + t;
      case 'todo': return pad + (b.c ? '[x] ' : '[ ] ') + t; case 'ul': return pad + '- ' + t; case 'ol': return pad + (++n) + '. ' + t;
      case 'quote': return pad + '> ' + t; case 'callout': return pad + (b.icon || '💡') + ' ' + t; case 'divider': return '---';
      case 'link': return pad + t + (b.url ? ' (' + b.url + ')' : ''); default: return pad + t }
  }).join('\n');
}

/* ---------- Normalisation (tout ce qui arrive est vérifié) ---------- */
const color = c => { c = String(c || ''); const base = c.replace(/_bg$/, ''); return COLORS.includes(base) && base !== 'default' ? c : '' };
export function normBlock(b){
  if(!b || typeof b !== 'object') bad('Bloc invalide.');
  const o = { id:okId(b.id) ? b.id : rid(), t:BLOCK_TYPES.includes(b.t) ? b.t : 'p', x:b.t === 'divider' ? '' : sanitize(b.x) };
  if(b.ind) o.ind = Math.max(0, Math.min(4, b.ind | 0)) || undefined;
  if(b.t === 'todo' && b.c){ o.c = true; if(b.cb) o.cb = s(b.cb, 80); if(b.ca) o.ca = +b.ca || 0 }
  const c = color(b.col); if(c) o.col = c;
  if(b.t === 'callout') o.icon = s(b.icon || '💡', 8);
  if(b.t === 'link') o.url = safeHref(b.url);
  if(b.t === 'code' && b.lang) o.lang = s(b.lang, 20);
  Object.keys(o).forEach(k => o[k] === undefined && delete o[k]);
  return o;
}
const normBlocks = list => { if(!Array.isArray(list)) return []; if(list.length > LIM.blocks) bad('Page trop longue.'); const seen = new Set();
  return list.map(normBlock).filter(b => !seen.has(b.id) && seen.add(b.id)) };
function normOpt(o){ return { id:okId(o && o.id) ? o.id : rid(), name:s(o && o.name, 120) || 'Option', color:COLORS.includes(o && o.color) ? o.color : 'default' } }
export function normCol(c){
  if(!c || typeof c !== 'object') bad('Colonne invalide.');
  const o = { id:okId(c.id) ? c.id : rid(), name:s(c.name, 120) || 'Colonne', type:COL_TYPES.includes(c.type) ? c.type : 'text' };
  if(['select', 'multi', 'status'].includes(o.type)) o.opts = (Array.isArray(c.opts) ? c.opts : []).slice(0, LIM.opts).map(normOpt);
  if(c.w) o.w = Math.max(60, Math.min(800, c.w | 0));
  if(c.wrap) o.wrap = true;
  return o;
}
export function normView(v, cols){
  if(!v || typeof v !== 'object') bad('Vue invalide.');
  const has = id => cols.some(c => c.id === id);
  const o = { id:okId(v.id) ? v.id : rid(), name:s(v.name, 80) || 'Vue', type:VIEW_TYPES.includes(v.type) ? v.type : 'table' };
  if(v.group && has(v.group)) o.group = v.group;
  if(Array.isArray(v.props)) o.props = v.props.filter(okId).filter(has).slice(0, 40);
  if(Array.isArray(v.hidden)) o.hidden = v.hidden.filter(okId).filter(has).slice(0, 80);
  if(Array.isArray(v.order)) o.order = v.order.filter(okId).slice(0, 220);   // ordre des colonnes du tableau / colonnes du kanban
  if(v.sort && has(v.sort.col)) o.sort = { col:v.sort.col, dir:v.sort.dir === 'desc' ? 'desc' : 'asc' };
  if(v.filter && has(v.filter.col)) o.filter = { col:v.filter.col, val:s(v.filter.val, 120), not:!!v.filter.not };
  if(v.hideEmpty) o.hideEmpty = true;
  return o;
}
function normCell(col, v){
  switch(col.type){
    case 'number': return v === '' || v == null || isNaN(+v) ? null : +v;
    case 'check': return !!v;
    case 'select': case 'status': return typeof v === 'string' && (col.opts || []).some(o => o.id === v) ? v : '';
    case 'multi': return Array.isArray(v) ? [...new Set(v.filter(x => (col.opts || []).some(o => o.id === x)))] : [];
    case 'person': return Array.isArray(v) ? [...new Set(v.filter(okId))].slice(0, 30) : [];
    case 'date': return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : '';
    case 'url': { const t = s(v, 2000).trim(); if(!t) return ''; const h = safeHref(t); if(h) return h; return /^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(t) ? 'https://' + t : '' }
    default: return s(v, LIM.cell);
  }
}
const DIST_NAMES = DIST.map(d => d.name);
function normDist(d){ const out = {}; if(!d || typeof d !== 'object') return out;
  Object.keys(d).slice(0, 200).forEach(k => { const x = d[k] || {}, o = {}; const key = s(k, 80); if(!key) return;
    if(DIST_NAMES.includes(x.s)) o.s = x.s; if(x.n) o.n = s(x.n, 2000); if(x.c) o.c = s(x.c, 500); if(/^\d{4}-\d{2}-\d{2}$/.test(x.r || '')) o.r = x.r;
    if(Object.keys(o).length) out[key] = o });
  return out }
function normPk(list){ return (Array.isArray(list) ? list : []).slice(0, 100).map(p => ({ id:okId(p && p.id) ? p.id : rid(), nom:s(p && p.nom, 200), ota:(Array.isArray(p && p.ota) ? p.ota : []).map(x => s(x, 60)).slice(0, 20), contenu:s(p && p.contenu, 3000), validite:s(p && p.validite, 200), maj:s(p && p.maj, 40), notes:s(p && p.notes, 2000) })) }
export function normRow(r, cols){
  const o = { id:okId(r && r.id) ? r.id : rid(), v:{} };
  const v = (r && r.v) || {};
  cols.forEach(c => { if(v[c.id] !== undefined){ const x = normCell(c, v[c.id]); if(x !== '' && x !== null && !(Array.isArray(x) && !x.length) && x !== false) o.v[c.id] = x } });
  if(v.__dist) o.v.__dist = normDist(v.__dist);
  if(v.__pk) o.v.__pk = normPk(v.__pk);
  if(r && Array.isArray(r.blocks) && r.blocks.length) o.blocks = normBlocks(r.blocks);
  ['ca', 'ua'].forEach(k => { if(r && r[k]) o[k] = +r[k] || 0 }); ['cb', 'ub'].forEach(k => { if(r && r[k]) o[k] = s(r[k], 80) });
  return o;
}
export function normDb(d){
  d = d || {};
  const cols = (Array.isArray(d.cols) ? d.cols : []).slice(0, LIM.cols).map(normCol);
  if(!cols.some(c => c.type === 'title')) cols.unshift({ id:'title', name:'Nom', type:'title' });
  cols.filter(c => c.type === 'title').slice(1).forEach(c => c.type = 'text');
  const rows = (Array.isArray(d.rows) ? d.rows : []).slice(0, LIM.rows).map(r => normRow(r, cols));
  let views = (Array.isArray(d.views) ? d.views : []).slice(0, LIM.views).map(v => normView(v, cols));
  if(!views.length) views = [{ id:rid(), name:'Tableau', type:'table' }];
  const o = { cols, rows, views };
  if(d.special === 'hotels') o.special = 'hotels';
  if(Array.isArray(d.otas)) o.otas = [...new Set(d.otas.map(x => s(x, 60).trim()).filter(Boolean))].slice(0, 150);
  return o;
}
export function normPage(p){
  if(!p || !okId(p.id)) bad('Page invalide.');
  const o = { id:p.id, parent:okId(p.parent) ? p.parent : null, title:s(p.title, LIM.title), icon:s(p.icon, 8), kind:PAGE_KINDS.includes(p.kind) ? p.kind : 'doc', order:isFinite(+p.order) ? +p.order : Date.now() };
  o.blocks = normBlocks(p.blocks || []);
  if(o.kind === 'db' || p.db) o.db = normDb(p.db);
  if(p.meta && typeof p.meta === 'object') o.meta = normMeta(p.meta);
  ['ca', 'ua'].forEach(k => { if(p[k]) o[k] = +p[k] || 0 }); ['cb', 'ub', 'cbn', 'ubn'].forEach(k => { if(p[k]) o[k] = s(p[k], 80) });
  if(p.del && typeof p.del === 'object') o.del = { at:+p.del.at || 0, n:s(p.del.n, 80) };
  return o;
}
/* Métadonnées libres mais bornées (modèle d'onboarding, hôtel suivi, couverture…) */
function normMeta(m){ const o = {};
  Object.keys(m).slice(0, 20).forEach(k => { if(!/^[\w]{1,30}$/.test(k)) return; const v = m[k];
    if(typeof v === 'boolean' || typeof v === 'number') o[k] = v;
    else if(typeof v === 'string') o[k] = s(v, 500);
    else if(Array.isArray(v)) o[k] = v.slice(0, 50).map(x => s(x, 120)) });
  return o }

export const emptySpace = () => ({ v:0, pages:{} });

/* ---------- Petites aides ---------- */
export const children = (sp, id) => Object.values(sp.pages).filter(p => (p.parent || null) === (id || null) && !p.del).sort((a, b) => a.order - b.order);
export const descendants = (sp, id) => { const out = []; const walk = i => Object.values(sp.pages).forEach(p => { if(p.parent === i){ out.push(p.id); walk(p.id) } }); walk(id); return out };
export const pageText = p => htmlToText(p.title) + '\n' + blocksToText(p.blocks);
const short = t => { t = htmlToText(t).replace(/\s+/g, ' ').trim(); return t.length > 70 ? t.slice(0, 68) + '…' : t };
export const optName = (col, id) => ((col.opts || []).find(o => o.id === id) || {}).name || '';
export function cellText(col, v, users){
  if(v == null || v === '') return '';
  switch(col.type){
    case 'select': case 'status': return optName(col, v);
    case 'multi': return (v || []).map(x => optName(col, x)).filter(Boolean).join(', ');
    case 'person': return (v || []).map(x => ((users || []).find(u => u.id === x) || {}).name || '').filter(Boolean).join(', ');
    case 'check': return v ? 'oui' : 'non';
    case 'date': return v ? v.split('-').reverse().join('/') : '';
    default: return String(v);
  }
}
const titleCol = db => db.cols.find(c => c.type === 'title') || db.cols[0];
export const rowTitle = (db, r) => String(r.v[titleCol(db).id] || '').trim() || 'Sans titre';

/* ---------- Fusion des blocs d'une page (plusieurs personnes peuvent écrire en même temps) ---------- */
function mergeBlocks(cur, { set = [], del = [], order = [] }, who, now){
  const map = new Map(cur.map(b => [b.id, b])), curIds = cur.map(b => b.id);
  const changed = { edit:0, add:0, del:0 };
  (Array.isArray(del) ? del : []).forEach(id => { if(map.delete(id)) changed.del++ });
  (Array.isArray(set) ? set : []).slice(0, LIM.blocks).forEach(b0 => { const b = normBlock(b0), old = map.get(b.id);
    if(old){ ['c', 'cb', 'ca'].forEach(k => { if(old[k] !== undefined) b[k] = old[k]; else delete b[k] });
      if(JSON.stringify(old) !== JSON.stringify(b)) changed.edit++; map.set(b.id, b) }
    else { if(b.c){ b.cb = who; b.ca = now } map.set(b.id, b); changed.add++ } });
  const seen = new Set(), res = [];
  (Array.isArray(order) ? order : []).forEach(id => { if(map.has(id) && !seen.has(id)){ seen.add(id); res.push(id) } });
  // blocs ajoutés par d'autres personnes entre-temps : on les garde à leur place
  curIds.forEach((id, k) => { if(!map.has(id) || seen.has(id)) return; let j = k - 1; while(j >= 0 && !seen.has(curIds[j])) j--;
    const at = j >= 0 ? res.indexOf(curIds[j]) + 1 : 0; res.splice(at, 0, id); seen.add(id) });
  map.forEach((b, id) => { if(!seen.has(id)){ res.push(id); seen.add(id) } });
  if(res.length > LIM.blocks) bad('Page trop longue.');
  return { blocks:res.map(id => map.get(id)), changed };
}

/* ---------- Application des modifications ----------
   ctx = { u:id de la personne, n:nom affiché, now, admin, owner (espace perso) }
   Retourne { changed:[ids de pages], hist:[entrées du journal] }               */
export function applyOps(sp, ops, ctx){
  if(!Array.isArray(ops) || !ops.length || ops.length > 400) bad('Aucune modification.');
  const now = ctx.now || Date.now(), who = ctx.n || 'Quelqu’un', changed = new Set(), hist = [];
  const P = id => { const p = sp.pages[id]; if(!p) bad('Page introuvable (elle a peut-être été supprimée).'); return p };
  const log = (p, a, d) => hist.push({ at:now, u:ctx.u, n:who, p:p.id, pt:p.title || 'Sans titre', a, d:d ? s(d, 240) : '' });
  const touch = p => { p.ua = now; p.ub = ctx.u; p.ubn = who; changed.add(p.id) };
  const target = (p, rowId) => { if(!rowId) return { holder:p, label:'' }; const r = p.db && p.db.rows.find(x => x.id === rowId); if(!r) bad('Ligne introuvable.'); return { holder:r, label:rowTitle(p.db, r), row:r } };
  const colOf = (p, id) => { const c = p.db && p.db.cols.find(x => x.id === id); if(!c) bad('Colonne introuvable.'); return c };

  for(const op of ops){
    if(!op || typeof op.op !== 'string') bad('Modification invalide.');
    switch(op.op){
      case 'page.add': {
        const p = normPage(Object.assign({}, op.page, { ca:now, cb:ctx.u, cbn:who, ua:now, ub:ctx.u, ubn:who }));
        if(sp.pages[p.id]) break;
        if(p.parent && !sp.pages[p.parent]) p.parent = null;
        if(Object.keys(sp.pages).length > 3000) bad('Trop de pages dans cet espace.');
        sp.pages[p.id] = p; changed.add(p.id); log(p, 'create', p.parent ? 'dans « ' + short((sp.pages[p.parent] || {}).title || '') + ' »' : '');
        break }
      case 'page.set': {
        const p = P(op.id); const was = p.title;
        if(op.title !== undefined && s(op.title, LIM.title) !== p.title){ p.title = s(op.title, LIM.title); log(p, 'rename', was ? '« ' + short(was) + ' » → « ' + short(p.title) + ' »' : 'nommée « ' + short(p.title) + ' »') }
        if(op.icon !== undefined) p.icon = s(op.icon, 8);
        if(op.parent !== undefined){ const np = okId(op.parent) && sp.pages[op.parent] ? op.parent : null;
          if(np && (np === p.id || descendants(sp, p.id).includes(np))) bad('Impossible de déplacer une page dans elle-même.');
          if(np !== p.parent){ p.parent = np; log(p, 'move', np ? 'vers « ' + short(sp.pages[np].title) + ' »' : 'à la racine') } }
        if(op.order !== undefined && isFinite(+op.order)) p.order = +op.order;
        if(op.meta && typeof op.meta === 'object') p.meta = normMeta(Object.assign({}, p.meta || {}, op.meta));
        if(op.kind && PAGE_KINDS.includes(op.kind)) p.kind = op.kind;
        touch(p); break }
      case 'page.del': {
        const p = P(op.id); if(p.meta && p.meta.fixed && !ctx.admin) bad('Cette rubrique ne peut pas être supprimée.');
        [p.id, ...descendants(sp, p.id)].forEach(id => { const q = sp.pages[id]; if(!q.del){ q.del = { at:now, n:who }; changed.add(id) } });
        log(p, 'delete', 'mise à la corbeille'); break }
      case 'page.restore': {
        const p = P(op.id); [p.id, ...descendants(sp, p.id)].forEach(id => { if(sp.pages[id].del){ delete sp.pages[id].del; changed.add(id) } });
        if(p.parent && sp.pages[p.parent] && sp.pages[p.parent].del) p.parent = null;
        log(p, 'restore', 'sortie de la corbeille'); break }
      case 'page.purge': {
        const p = P(op.id); if(!p.del) bad('Mettez d’abord la page à la corbeille.');
        if(!ctx.admin && !ctx.owner) bad('Seul l’administrateur peut vider la corbeille.');
        [p.id, ...descendants(sp, p.id)].forEach(id => { delete sp.pages[id]; changed.add(id) });
        log(p, 'purge', 'supprimée définitivement'); break }

      case 'blocks.patch': {
        const p = P(op.id), t = target(p, op.row);
        const r = mergeBlocks(t.holder.blocks || [], op, who, now); t.holder.blocks = r.blocks;
        if(t.row){ t.row.ua = now; t.row.ub = who }
        const n = r.changed.edit + r.changed.add + r.changed.del;
        if(n){ log(p, 'edit', (t.label ? '« ' + short(t.label) + ' » : ' : '') + [r.changed.add ? r.changed.add + ' ajout' + (r.changed.add > 1 ? 's' : '') : '', r.changed.edit ? r.changed.edit + ' modification' + (r.changed.edit > 1 ? 's' : '') : '', r.changed.del ? r.changed.del + ' suppression' + (r.changed.del > 1 ? 's' : '') : ''].filter(Boolean).join(', ')) }
        touch(p); break }
      case 'blocks.replace': {
        const p = P(op.id), t = target(p, op.row); t.holder.blocks = normBlocks(op.blocks || []);
        if(t.row){ t.row.ua = now; t.row.ub = who }
        log(p, op.restore ? 'restore-version' : 'edit', op.restore ? 'version du ' + s(op.restore, 40) + ' restaurée' : (t.label ? '« ' + short(t.label) + ' » : ' : '') + 'contenu remplacé'); touch(p); break }
      case 'blocks.check': {
        const p = P(op.id), t = target(p, op.row), b = (t.holder.blocks || []).find(x => x.id === op.block); if(!b) bad('Case introuvable.');
        if(!!b.c === !!op.c) break;
        if(op.c){ b.c = true; b.cb = who; b.ca = now } else { delete b.c; delete b.cb; delete b.ca }
        log(p, op.c ? 'check' : 'uncheck', (t.label ? short(t.label) + ' · ' : '') + '« ' + short(b.x) + ' »'); touch(p); break }

      case 'db.cols': {
        const p = P(op.id); if(!p.db) bad('Ce n’est pas une base.');
        const cols = (Array.isArray(op.cols) ? op.cols : []).slice(0, LIM.cols).map(normCol);
        if(!cols.some(c => c.type === 'title')) bad('Il faut garder la colonne titre.');
        const before = p.db.cols.map(c => c.name + ':' + c.type).join('|');
        p.db = normDb(Object.assign({}, p.db, { cols }));
        if(before !== p.db.cols.map(c => c.name + ':' + c.type).join('|')) log(p, 'schema', 'colonnes modifiées'); else changed.add(p.id);
        touch(p); break }
      case 'db.views': {
        const p = P(op.id); if(!p.db) bad('Ce n’est pas une base.');
        p.db.views = (Array.isArray(op.views) ? op.views : []).slice(0, LIM.views).map(v => normView(v, p.db.cols));
        if(!p.db.views.length) p.db.views = [{ id:rid(), name:'Tableau', type:'table' }];
        changed.add(p.id); break }
      case 'db.otas': {
        const p = P(op.id); if(!p.db) bad('Ce n’est pas une base.');
        p.db.otas = [...new Set((op.otas || []).map(x => s(x, 60).trim()).filter(Boolean))].slice(0, 150); log(p, 'schema', 'liste des distributeurs modifiée'); touch(p); break }
      case 'row.add': {
        const p = P(op.id); if(!p.db) bad('Ce n’est pas une base.'); if(p.db.rows.length >= LIM.rows) bad('Base pleine.');
        const r = normRow(Object.assign({}, op.row, { ca:now, cb:who, ua:now, ub:who }), p.db.cols); if(p.db.rows.some(x => x.id === r.id)) break;
        const i = op.before ? p.db.rows.findIndex(x => x.id === op.before) : -1;
        if(i >= 0) p.db.rows.splice(i, 0, r); else p.db.rows.push(r);
        log(p, 'row-add', '« ' + short(rowTitle(p.db, r)) + ' »'); touch(p); break }
      case 'row.set': {
        const p = P(op.id); const t = target(p, op.row), r = t.row; if(!r) bad('Ligne introuvable.');
        const key = String(op.key || '');
        if(key === '__pk'){ r.v.__pk = normPk(op.value); log(p, 'cell', '« ' + short(t.label) + ' » : packages') }
        else if(key.startsWith('__dist/')){ const [, ota, field] = key.split('/'); if(!ota || !['s', 'n', 'c', 'r'].includes(field)) bad('Champ inconnu.');
          const d = Object.assign({}, (r.v.__dist || {})[ota] || {}); const before = d.s; d[field] = op.value; const nd = normDist({ [ota]:d });
          r.v.__dist = Object.assign({}, r.v.__dist || {}); if(nd[ota]) r.v.__dist[ota] = nd[ota]; else delete r.v.__dist[ota];
          log(p, 'cell', '« ' + short(t.label) + ' » · ' + s(ota, 40) + (field === 's' ? ' : ' + (before || 'non renseigné') + ' → ' + ((nd[ota] || {}).s || 'non renseigné') : field === 'n' ? ' : note' : field === 'c' ? ' : contact' : ' : relance')) }
        else { const c = colOf(p, key); const old = cellText(c, r.v[c.id], ctx.users); const x = normCell(c, op.value);
          if(x === '' || x === null || x === false || (Array.isArray(x) && !x.length)) delete r.v[c.id]; else r.v[c.id] = x;
          const nw = cellText(c, r.v[c.id], ctx.users);
          if(old !== nw) log(p, 'cell', c.type === 'title' ? '« ' + short(old || 'Sans titre') + ' » renommée « ' + short(nw) + ' »' : '« ' + short(t.label) + ' » · ' + c.name + ' : ' + (short(old) || 'vide') + ' → ' + (short(nw) || 'vide')) }
        r.ua = now; r.ub = who; touch(p); break }
      case 'row.del': {
        const p = P(op.id); if(!p.db) bad('Ce n’est pas une base.'); const i = p.db.rows.findIndex(x => x.id === op.row); if(i < 0) break;
        const r = p.db.rows[i]; p.db.rows.splice(i, 1); log(p, 'row-del', '« ' + short(rowTitle(p.db, r)) + ' »'); touch(p); break }
      case 'row.move': {
        const p = P(op.id); if(!p.db) bad('Ce n’est pas une base.'); const i = p.db.rows.findIndex(x => x.id === op.row); if(i < 0) break;
        const [r] = p.db.rows.splice(i, 1); const j = op.before ? p.db.rows.findIndex(x => x.id === op.before) : -1;
        if(j >= 0) p.db.rows.splice(j, 0, r); else p.db.rows.push(r); changed.add(p.id); break }
      default: bad('Modification inconnue : ' + s(op.op, 30));
    }
  }
  if(changed.size) sp.v = (sp.v || 0) + 1;
  return { changed:[...changed], hist };
}
