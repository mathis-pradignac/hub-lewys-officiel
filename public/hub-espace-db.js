/* =========================================================
   LEWYS HUB — Espace : bases de données
   Tableau, kanban (colonnes paramétrables), galerie, matrice de
   distribution des hôtels, et fiche détaillée d'une ligne (panneau).
   ========================================================= */
const ES_COL_TYPES = { text:'Texte', number:'Nombre', select:'Sélection', multi:'Sélection multiple', status:'Statut', date:'Date', person:'Personne', check:'Case à cocher', url:'Lien', email:'E-mail', phone:'Téléphone' };
const ES_COL_ICON = { title:'Aa', text:'≡', number:'#', select:'◉', multi:'☰', status:'◐', date:'📅', person:'👤', check:'☑', url:'🔗', email:'@', phone:'☎' };
const ES_DIST_HINT = { 'Connecté':'Connecté en direct au channel manager', 'Connecté (HC)':'Connecté hors connectivité (extranet / manuel)', 'En cours':'Démarches en cours', 'À relancer':'Relance à faire', 'Pas encore démarché':'Pas encore contacté', 'Non connecté':'Non connecté', 'Pas possible':'Distributeur pas possible / non éligible', 'Refusé':'Refus du distributeur', 'Terminé':'Partenariat terminé' };

const EsDb = {
  space:null, pid:null,
  page(){ return Espace.page(this.space, this.pid) },
  db(){ const p = this.page(); return p && p.db },
  viewOf(p){ const v = UStore.get('esView_' + p.id, null); return p.db.views.find(x => x.id === v) || p.db.views[0] },
  op(ops){ const pr = Espace.op(this.space, ops); return pr },
  weekDb(){ const o = (id, name, color) => ({ id, name, color });
    return { cols:[{ id:'title', name:'Nom', type:'title', w:300 },
      { id:'c_jour', name:'Colonne', type:'status', opts:[o('notes', 'Notes', 'red'), o('onb', 'Onboarding du mois', 'pink'), o('fu', 'Follow-up', 'purple'), o('lun', 'Lundi', 'green'), o('mar', 'Mardi', 'brown'), o('mer', 'Mercredi', 'blue'), o('jeu', 'Jeudi', 'yellow'), o('ven', 'Vendredi', 'orange')] },
      { id:'c_etat', name:'État', type:'status', opts:[o('nv', 'Nouveau', 'gray'), o('pl', 'Planifié', 'orange'), o('ec', 'En cours', 'blue'), o('fu', 'Follow-up', 'brown'), o('done', 'Done', 'green')] },
      { id:'c_prio', name:'Priorité', type:'select', opts:[o('hi', 'Élevée', 'red'), o('mid', 'Moyenne', 'yellow'), o('lo', 'Faible', 'default')] },
      { id:'c_hotel', name:'Hôtel', type:'text', w:180 }, { id:'c_ech', name:'Échéance', type:'date' }],
      rows:[], views:[{ id:'v_sem', name:'Semaine', type:'board', group:'c_jour', props:['c_etat', 'c_prio', 'c_ech'] }, { id:'v_etat', name:'Par état', type:'board', group:'c_etat', props:['c_jour', 'c_prio'] }, { id:'v_tab', name:'Tableau', type:'table' }] } },

  mount(el, space, p){ this.el = el; this.space = space; this.pid = p.id; this.render() },
  render(){
    const p = this.page(); if(!p || !this.el || !document.body.contains(this.el)) return; const db = p.db, v = this.viewOf(p);
    const scroll = this.el.querySelector('.es-scroll'), sx = scroll ? scroll.scrollLeft : 0, sy = scroll ? scroll.scrollTop : 0;
    const q = this.q && this.q.pid === p.id ? this.q.v : '';
    const hasRm = db.cols.find(c => c.id === 'c_rm'), rmF = UStore.get('esRm_' + p.id, ''), hideAb = db.special === 'hotels' && UStore.get('esHideAb', true);
    this.el.innerHTML = `<div class="es-vbar">
      <div class="es-vtabs">${db.views.map(x => `<button class="es-vt ${x.id === v.id ? 'on' : ''}" data-v="${esc(x.id)}">${{ table:ic('table'), board:ic('board'), gallery:'▦', dist:'⇄' }[x.type] || ''} ${esc(x.name)}</button>`).join('')}<button class="es-vt add" id="esVAdd" title="Ajouter une vue">${ic('plus')}</button></div>
      <div class="es-vtools">${db.special === 'hotels' ? `<label class="es-tg2"><input type="checkbox" id="esHideAb" ${hideAb ? 'checked' : ''}> Masquer abandonnés</label>` : ''}
        ${hasRm ? `<select class="es-sel" id="esRmF"><option value="">Tous les RM</option>${hasRm.opts.map(o => `<option value="${esc(o.id)}" ${rmF === o.id ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>` : ''}
        <span class="es-find">${ic('search')}<input id="esFind" placeholder="Filtrer…" value="${esc(q)}"></span>
        <button class="es-tb" id="esVSet" title="Paramètres de la vue">${ic('settings')}<span>Vue</span></button>
        ${v.type === 'dist' ? `<button class="btn sm" id="esAddOta">${ic('plus')} Distributeur</button>` : `<button class="btn sm" id="esAddRow">${ic('plus')} Nouveau</button>`}</div></div>
      <div class="es-view es-v-${v.type}" id="esView"></div>`;
    const rows = this.rows(p, v, q, rmF, hideAb);
    const box = this.el.querySelector('#esView');
    if(v.type === 'board') this.board(box, p, v, rows); else if(v.type === 'gallery') this.gallery(box, p, v, rows); else if(v.type === 'dist') this.dist(box, p, v, rows); else this.table(box, p, v, rows);
    const ns = this.el.querySelector('.es-scroll'); if(ns){ ns.scrollLeft = sx; ns.scrollTop = sy }
    this.el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { UStore.set('esView_' + p.id, b.dataset.v); this.render() });
    document.getElementById('esVAdd').onclick = e => this.addView(e.currentTarget);
    document.getElementById('esVSet').onclick = e => this.viewSettings(e.currentTarget, v);
    const f = document.getElementById('esFind'); f.oninput = () => { this.q = { pid:p.id, v:f.value }; clearTimeout(this._ft); this._ft = setTimeout(() => { this.render(); const g = document.getElementById('esFind'); g.focus(); g.setSelectionRange(g.value.length, g.value.length) }, 180) };
    const ha = document.getElementById('esHideAb'); if(ha) ha.onchange = () => { UStore.set('esHideAb', ha.checked); this.render() };
    const rf = document.getElementById('esRmF'); if(rf) rf.onchange = () => { UStore.set('esRm_' + p.id, rf.value); this.render() };
    const ar = document.getElementById('esAddRow'); if(ar) ar.onclick = () => this.addRow(v.type === 'board' && v.group ? { [v.group]:'' } : {}, true);
    const ao = document.getElementById('esAddOta'); if(ao) ao.onclick = async () => { const n = await esPrompt('Nom du distributeur à ajouter'); if(n) this.op([{ op:'db.otas', id:p.id, otas:[...(db.otas || []), n] }]).then(() => this.render()) };
  },
  rows(p, v, q, rmF, hideAb){
    const db = p.db, C = Espace.C; let rows = db.rows.slice();
    if(v.filter){ const c = db.cols.find(x => x.id === v.filter.col); if(c){ rows = rows.filter(r => { const t = C.cellText(c, r.v[c.id], Espace.users).toLowerCase(), hit = v.filter.val ? t.includes(v.filter.val.toLowerCase()) : !t; return v.filter.not ? !hit : hit }) } }
    if(rmF) rows = rows.filter(r => (r.v.c_rm || []).includes(rmF));
    if(hideAb) rows = rows.filter(r => r.v.c_statut !== 'aband');
    if(q){ const s = q.toLowerCase(); rows = rows.filter(r => db.cols.some(c => C.cellText(c, r.v[c.id], Espace.users).toLowerCase().includes(s))) }
    if(v.sort){ const c = db.cols.find(x => x.id === v.sort.col); if(c){ const k = r => c.type === 'number' ? (r.v[c.id] == null ? -Infinity : r.v[c.id]) : (c.type === 'select' || c.type === 'status') ? (c.opts.findIndex(o => o.id === r.v[c.id]) + 1 || 999) : C.cellText(c, r.v[c.id], Espace.users).toLowerCase();
      rows.sort((a, b) => { const x = k(a), y = k(b); return (x > y ? 1 : x < y ? -1 : 0) * (v.sort.dir === 'desc' ? -1 : 1) }) } }
    return rows;
  },
  saveViews(views){ return this.op([{ op:'db.views', id:this.pid, views }]).then(() => this.render()) },
  saveCols(cols){ return this.op([{ op:'db.cols', id:this.pid, cols }]).then(() => this.render()) },

  /* ---------- affichage des valeurs ---------- */
  show(c, v){
    const C = Espace.C;
    if(v == null || v === '' || (Array.isArray(v) && !v.length)) return c.type === 'check' ? `<input type="checkbox" class="es-chk" tabindex="-1">` : '';
    switch(c.type){
      case 'select': case 'status': { const o = (c.opts || []).find(x => x.id === v); return o ? chip(o.name, o.color) : '' }
      case 'multi': return v.map(id => { const o = (c.opts || []).find(x => x.id === id); return o ? chip(o.name, o.color) : '' }).join('');
      case 'person': return v.map(id => `<span class="es-person"><span class="mini-av">${esc(initials(Espace.userName(id) || '?'))}</span>${esc(Espace.userName(id) || '—')}</span>`).join('');
      case 'check': return `<input type="checkbox" class="es-chk" checked tabindex="-1">`;
      case 'date': { const late = v < new Date().toISOString().slice(0, 10); return `<span class="es-date ${late ? 'late' : ''}">${esc(C.cellText(c, v))}</span>` }
      case 'url': return `<a href="${esc(v)}" target="_blank" rel="noopener" class="es-a">${esc(String(v).replace(/^https?:\/\/(www\.)?/, '').slice(0, 50))}</a>`;
      case 'email': return String(v).split(/[\s,;]+/).filter(Boolean).map(m => `<a href="mailto:${esc(m)}" class="es-a">${esc(m)}</a>`).join(' ');
      case 'phone': return `<a href="tel:${esc(String(v).replace(/[^\d+]/g, ''))}" class="es-a">${esc(v)}</a>`;
      case 'number': return esc(Number(v).toLocaleString('fr-FR'));
      default: return esc(v).replace(/\n/g, '<br>');
    }
  },
  /* ---------- édition d'une valeur ---------- */
  edit(anchor, c, row, after){
    const p = this.page(), set = v => { this.op([{ op:'row.set', id:p.id, row:row.id, key:c.id, value:v }]); (after || (() => this.render()))() };
    const cur = row.v[c.id];
    if(c.type === 'check'){ set(!cur); return }
    if(['select', 'status', 'multi'].includes(c.type)){ this.optPicker(anchor, c, cur, set); return }
    if(c.type === 'person'){ const sel = new Set(cur || []);
      const pop = Pop.open(anchor, `<div class="es-menu">${(DB.users || []).map(u => `<button data-u="${esc(u.id)}" class="${sel.has(u.id) ? 'on' : ''}"><span class="mi"><span class="mini-av">${esc(initials(u.name))}</span></span><span>${esc(u.name)}</span>${sel.has(u.id) ? '<em>✓</em>' : ''}</button>`).join('')}</div>`, { onClose:() => { const a = [...sel]; if(JSON.stringify(a) !== JSON.stringify(cur || [])) set(a) } });
      pop.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = b.dataset.u; sel.has(u) ? sel.delete(u) : sel.add(u); b.classList.toggle('on'); b.querySelector('em') ? b.querySelector('em').remove() : b.insertAdjacentHTML('beforeend', '<em>✓</em>') }); return }
    const r = anchor.getBoundingClientRect(); const multi = c.type === 'text' && (c.wrap || String(cur || '').includes('\n'));
    const inp = c.type === 'date' ? `<input type="date" class="input" value="${esc(cur || '')}" autofocus>` : c.type === 'number' ? `<input type="number" step="any" class="input" value="${esc(cur == null ? '' : cur)}" autofocus>`
      : multi ? `<textarea class="input" rows="5" autofocus>${esc(cur || '')}</textarea><small>Ctrl+Entrée pour valider</small>` : `<input class="input" value="${esc(cur || '')}" autofocus placeholder="${esc(c.name)}">`;
    let done = false;
    const pop = Pop.open({ left:r.left, right:r.right, top:r.top, bottom:r.top - 4, width:r.width }, `<div class="es-celled" style="min-width:${Math.max(220, Math.min(480, r.width))}px">${inp}</div>`, { onClose:cancel => { if(!cancel) commit() } });
    const field = pop.querySelector('input,textarea');
    const commit = () => { if(done) return; done = true; const val = c.type === 'number' ? (field.value === '' ? null : +field.value) : field.value.trim(); if(String(val ?? '') !== String(cur ?? '')) set(val) };
    field.onkeydown = e => { if(e.key === 'Enter' && (!multi || e.ctrlKey || e.metaKey)){ e.preventDefault(); Pop.close() } };
    if(c.type === 'date') field.onchange = () => Pop.close();
  },
  optPicker(anchor, c, cur, set){
    const multi = c.type === 'multi', sel = new Set(multi ? (cur || []) : cur ? [cur] : []); const p = this.page();
    let cols = null;
    const draw = (q = '') => { const list = (c.opts || []).filter(o => !q || o.name.toLowerCase().includes(q.toLowerCase()));
      return `<div class="es-opick"><input class="input" placeholder="${multi ? 'Choisir ou créer des options' : 'Choisir ou créer une option'}" autofocus value="${esc(q)}"><div class="es-ol">${list.map(o => `<button data-o="${esc(o.id)}" class="${sel.has(o.id) ? 'on' : ''}">${chip(o.name, o.color)}${sel.has(o.id) ? '<em>✓</em>' : ''}</button>`).join('')}
        ${q && !(c.opts || []).some(o => o.name.toLowerCase() === q.toLowerCase()) ? `<button data-new="1">Créer ${chip(q, 'default')}</button>` : ''}${!multi && sel.size ? '<button data-clear="1" class="muted">Effacer</button>' : ''}</div>
        <button class="es-olink" data-edit="1">${ic('settings')} Modifier les options</button></div>` };
    const pop = Pop.open(anchor, draw(), { onClose:() => { const a = [...sel]; const val = multi ? a : (a[0] || ''); if(cols) this.op([{ op:'db.cols', id:p.id, cols }]); if(JSON.stringify(val) !== JSON.stringify(multi ? (cur || []) : (cur || ''))) set(val); else if(cols) this.render() } });
    const wire = () => {
      const i = pop.querySelector('input'); i.oninput = () => { const pos = i.value; pop.innerHTML = draw(pos); wire(); const j = pop.querySelector('input'); j.focus(); j.setSelectionRange(pos.length, pos.length) };
      i.onkeydown = e => { if(e.key === 'Enter'){ const first = pop.querySelector('[data-o],[data-new]'); if(first) first.click() } };
      pop.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const id = b.dataset.o; if(multi){ sel.has(id) ? sel.delete(id) : sel.add(id); pop.innerHTML = draw(''); wire() } else { sel.clear(); sel.add(id); Pop.close() } });
      const nb = pop.querySelector('[data-new]'); if(nb) nb.onclick = () => { const name = pop.querySelector('input').value.trim(); const pal = ['blue', 'green', 'orange', 'purple', 'pink', 'yellow', 'brown', 'red', 'gray'];
        cols = cols || JSON.parse(JSON.stringify(p.db.cols)); const cc = cols.find(x => x.id === c.id); const o = { id:esId(), name, color:pal[(cc.opts || []).length % pal.length] }; cc.opts.push(o); c = cc;
        if(multi){ sel.add(o.id); pop.innerHTML = draw(''); wire() } else { sel.clear(); sel.add(o.id); Pop.close() } };
      const cl = pop.querySelector('[data-clear]'); if(cl) cl.onclick = () => { sel.clear(); Pop.close() };
      pop.querySelector('[data-edit]').onclick = () => { Pop.close(); this.colMenu(anchor, c.id) };
    }; wire();
  },

  /* ---------- tableau ---------- */
  tableCols(p, v){ const db = p.db; let cols = db.cols.slice(); if(v.order){ const ord = v.order.filter(id => cols.some(c => c.id === id)); cols = [...ord.map(id => cols.find(c => c.id === id)), ...cols.filter(c => !ord.includes(c.id))] }
    const t = cols.find(c => c.type === 'title'); cols = [t, ...cols.filter(c => c !== t)]; return cols.filter(c => !(v.hidden || []).includes(c.id)) },
  table(box, p, v, rows){
    const cols = this.tableCols(p, v);
    box.innerHTML = `<div class="es-scroll"><table class="es-tbl"><thead><tr>${cols.map(c => `<th style="width:${c.w || (c.type === 'title' ? 260 : 170)}px" data-c="${esc(c.id)}" class="${c.type === 'title' ? 'sticky' : ''}"><span class="es-th"><i>${ES_COL_ICON[c.type] || ''}</i>${esc(c.name)}${v.sort && v.sort.col === c.id ? (v.sort.dir === 'desc' ? ' ↓' : ' ↑') : ''}</span><span class="es-rz" data-rz="${esc(c.id)}"></span></th>`).join('')}<th class="es-thadd"><button id="esAddCol" title="Ajouter une colonne">${ic('plus')}</button></th></tr></thead>
      <tbody>${rows.map(r => `<tr data-r="${esc(r.id)}">${cols.map(c => `<td data-c="${esc(c.id)}" class="t-${c.type}${c.type === 'title' ? ' sticky' : ''}${c.wrap ? ' wrap' : ''}">${c.type === 'title' ? `<span class="es-ttl">${esc(r.v.title || r.v[c.id] || '') || '<i class="muted">Sans titre</i>'}</span><button class="es-open" data-open="${esc(r.id)}">${ic('expand')} Ouvrir</button>` : this.show(c, r.v[c.id])}</td>`).join('')}<td></td></tr>`).join('')}</tbody></table>
      <button class="es-addrow" id="esAddRow2">${ic('plus')} Nouvelle ligne</button>${rows.length !== p.db.rows.length ? `<span class="es-cnt">${rows.length} sur ${p.db.rows.length}</span>` : `<span class="es-cnt">${rows.length} ligne${rows.length > 1 ? 's' : ''}</span>`}</div>`;
    box.querySelectorAll('th[data-c]').forEach(th => th.onclick = e => { if(e.target.closest('.es-rz')) return; this.colMenu(th, th.dataset.c) });
    box.querySelector('#esAddCol').onclick = e => this.addCol(e.currentTarget);
    box.querySelector('#esAddRow2').onclick = () => this.addRow({}, false);
    box.querySelectorAll('[data-open]').forEach(b => b.onclick = e => { e.stopPropagation(); this.openRow(b.dataset.open) });
    box.querySelectorAll('tbody td[data-c]').forEach(td => td.onclick = e => { if(e.target.closest('a')) return; const r = p.db.rows.find(x => x.id === td.parentElement.dataset.r), c = p.db.cols.find(x => x.id === td.dataset.c);
      if(c.type === 'title'){ this.edit(td, Object.assign({}, c, { id:c.id }), r); return } this.edit(td, c, r) });
    box.querySelectorAll('tbody tr').forEach(tr => tr.oncontextmenu = e => { e.preventDefault(); this.rowMenu(e, tr.dataset.r) });
    /* largeur des colonnes */
    box.querySelectorAll('[data-rz]').forEach(h => h.onmousedown = e => { e.preventDefault(); e.stopPropagation(); const th = h.parentElement, x0 = e.clientX, w0 = th.offsetWidth;
      const mv = ev => { th.style.width = Math.max(60, w0 + ev.clientX - x0) + 'px' }, up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up);
        const cols2 = JSON.parse(JSON.stringify(p.db.cols)); const c = cols2.find(x => x.id === h.dataset.rz); c.w = th.offsetWidth; this.op([{ op:'db.cols', id:p.id, cols:cols2 }]) };
      addEventListener('mousemove', mv); addEventListener('mouseup', up) });
  },
  rowMenu(anchor, rid){
    const p = this.page(), r = p.db.rows.find(x => x.id === rid); if(!r) return;
    Pop.menu(anchor.getBoundingClientRect ? anchor : { left:anchor.clientX, right:anchor.clientX, top:anchor.clientY, bottom:anchor.clientY }, [{ title:Espace.C.rowTitle(p.db, r) },
      { label:'Ouvrir', icon:'↗', do:() => this.openRow(rid) },
      { label:'Dupliquer', icon:'⧉', do:() => { const c = JSON.parse(JSON.stringify(r)); c.id = esId(); c.v.title = (c.v.title || '') + ' (copie)'; (c.blocks || []).forEach(b => b.id = esId()); const i = p.db.rows.findIndex(x => x.id === rid); this.op([{ op:'row.add', id:p.id, row:c, before:(p.db.rows[i + 1] || {}).id }]); this.render() } },
      { label:'Copier le lien', icon:'🔗', do:() => { navigator.clipboard && navigator.clipboard.writeText(location.origin + location.pathname + Espace.href(this.space, p.id, rid)); toast('Lien copié') } },
      '-', { label:'Supprimer', icon:'🗑', danger:true, do:async () => { if(await esConfirm('Supprimer « ' + Espace.C.rowTitle(p.db, r) + ' » ?', 'Supprimer', true)){ this.op([{ op:'row.del', id:p.id, row:rid }]); this.closePeek(); this.render() } } }]);
  },
  addRow(v, open){
    const p = this.page(), id = esId(); this.op([{ op:'row.add', id:p.id, row:{ id, v } }]); this.render();
    if(open) this.openRow(id); else setTimeout(() => { const td = this.el.querySelector(`tr[data-r="${id}"] td.sticky`); if(td){ td.scrollIntoView({ block:'nearest' }); td.click() } }, 30);
  },
  openRow(rid){ location.hash = Espace.href(this.space, this.pid, rid) },

  /* ---------- colonnes ---------- */
  addCol(anchor){
    const p = this.page();
    Pop.menu(anchor, [{ title:'Nouvelle colonne' }, ...Object.keys(ES_COL_TYPES).map(t => ({ label:ES_COL_TYPES[t], icon:ES_COL_ICON[t], do:() => {
      const cols = JSON.parse(JSON.stringify(p.db.cols)), c = { id:esId(), name:ES_COL_TYPES[t], type:t }; if(['select', 'multi', 'status'].includes(t)) c.opts = [];
      cols.push(c); this.op([{ op:'db.cols', id:p.id, cols }]); this.render(); setTimeout(() => { const th = this.el.querySelector(`th[data-c="${c.id}"]`); if(th) this.colMenu(th, c.id) }, 30) } }))], { right:true });
  },
  colMenu(anchor, cid){
    const p = this.page(), cols = JSON.parse(JSON.stringify(p.db.cols)), c = cols.find(x => x.id === cid); if(!c) return; const v = this.viewOf(p); const before = JSON.stringify(cols);
    const pal = Object.keys(ES_COLORS);
    const draw = () => `<div class="es-colm"><input class="input" id="cmN" value="${esc(c.name)}" autofocus>
      ${c.type === 'title' ? '<p class="small">Colonne titre (nom de la ligne)</p>' : `<label class="lbl">Type</label><select class="input" id="cmT">${Object.keys(ES_COL_TYPES).map(t => `<option value="${t}" ${t === c.type ? 'selected' : ''}>${ES_COL_TYPES[t]}</option>`).join('')}</select>`}
      ${c.type === 'text' ? `<label class="es-tg2"><input type="checkbox" id="cmW" ${c.wrap ? 'checked' : ''}> Afficher tout le texte (retour à la ligne)</label>` : ''}
      ${['select', 'multi', 'status'].includes(c.type) ? `<label class="lbl">Options</label><div class="es-opts">${(c.opts || []).map((o, i) => `<div class="es-opt" data-i="${i}"><button class="es-sw o-${o.color}" data-col="${i}" title="Couleur"></button><input value="${esc(o.name)}" data-on="${i}"><button data-up="${i}" title="Monter">↑</button><button data-del="${i}" title="Supprimer">✕</button></div>`).join('')}</div><button class="es-olink" id="cmAdd">${ic('plus')} Ajouter une option</button>` : ''}
      <div class="es-colm-a"><button data-s="asc">Trier ↑</button><button data-s="desc">Trier ↓</button>${c.type !== 'title' ? `<button data-h="1">Masquer dans la vue</button>` : ''}</div>
      ${c.type !== 'title' ? `<button class="es-olink danger" id="cmX">${ic('trash')} Supprimer la colonne</button>` : ''}</div>`;
    const pop = Pop.open(anchor, draw(), { onClose:() => { if(JSON.stringify(cols) !== before) this.saveCols(cols) } });
    const wire = () => {
      pop.querySelector('#cmN').oninput = e => { c.name = e.target.value };
      const t = pop.querySelector('#cmT'); if(t) t.onchange = () => { c.type = t.value; if(['select', 'multi', 'status'].includes(c.type) && !c.opts) c.opts = []; pop.innerHTML = draw(); wire() };
      const w = pop.querySelector('#cmW'); if(w) w.onchange = () => { c.wrap = w.checked };
      pop.querySelectorAll('[data-on]').forEach(i => i.oninput = () => { c.opts[+i.dataset.on].name = i.value });
      pop.querySelectorAll('[data-col]').forEach(b => b.onclick = () => { const o = c.opts[+b.dataset.col]; o.color = pal[(pal.indexOf(o.color) + 1) % pal.length]; b.className = 'es-sw o-' + o.color });
      pop.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const i = +b.dataset.up; if(i > 0){ [c.opts[i - 1], c.opts[i]] = [c.opts[i], c.opts[i - 1]]; pop.innerHTML = draw(); wire() } });
      pop.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { c.opts.splice(+b.dataset.del, 1); pop.innerHTML = draw(); wire() });
      const add = pop.querySelector('#cmAdd'); if(add) add.onclick = () => { c.opts.push({ id:esId(), name:'Nouvelle option', color:pal[(c.opts.length + 6) % pal.length] }); pop.innerHTML = draw(); wire(); const ins = pop.querySelectorAll('[data-on]'); const l = ins[ins.length - 1]; l.focus(); l.select() };
      pop.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const views = JSON.parse(JSON.stringify(p.db.views)); views.find(x => x.id === v.id).sort = { col:cid, dir:b.dataset.s }; Pop.close(); this.saveViews(views) });
      const h = pop.querySelector('[data-h]'); if(h) h.onclick = () => { const views = JSON.parse(JSON.stringify(p.db.views)); const vv = views.find(x => x.id === v.id); vv.hidden = [...new Set([...(vv.hidden || []), cid])]; Pop.close(); this.saveViews(views) };
      const x = pop.querySelector('#cmX'); if(x) x.onclick = async () => { Pop.close(); if(await esConfirm('Supprimer la colonne « ' + c.name + ' » et toutes ses valeurs ?', 'Supprimer', true)) this.saveCols(JSON.parse(JSON.stringify(p.db.cols)).filter(y => y.id !== cid)) };
    }; wire();
  },

  /* ---------- vues ---------- */
  addView(anchor){
    const p = this.page(), db = p.db; const groupable = db.cols.filter(c => ['select', 'status', 'multi'].includes(c.type));
    const mk = async type => { const views = JSON.parse(JSON.stringify(db.views)); const nv = { id:esId(), name:{ table:'Tableau', board:'Kanban', gallery:'Galerie', dist:'Distribution' }[type], type };
      if(type === 'board'){ if(groupable.length) nv.group = groupable[0].id; else { const cols = JSON.parse(JSON.stringify(db.cols)); const g = { id:esId(), name:'Statut', type:'status', opts:[{ id:esId(), name:'À faire', color:'gray' }, { id:esId(), name:'En cours', color:'blue' }, { id:esId(), name:'Fait', color:'green' }] }; cols.push(g); await this.op([{ op:'db.cols', id:p.id, cols }]); nv.group = g.id } }
      views.push(nv); UStore.set('esView_' + p.id, nv.id); this.saveViews(views) };
    Pop.menu(anchor, [{ title:'Nouvelle vue' }, { label:'Tableau', icon:ic('table'), do:() => mk('table') }, { label:'Kanban', icon:ic('board'), do:() => mk('board') }, { label:'Galerie', icon:'▦', do:() => mk('gallery') }, ...(db.special === 'hotels' ? [{ label:'Distribution', icon:'⇄', do:() => mk('dist') }] : [])]);
  },
  viewSettings(anchor, v0){
    const p = this.page(), db = p.db, views = JSON.parse(JSON.stringify(db.views)), v = views.find(x => x.id === v0.id), before = JSON.stringify(views);
    const groupable = db.cols.filter(c => ['select', 'status', 'multi'].includes(c.type)), nonTitle = db.cols.filter(c => c.type !== 'title');
    const pop = Pop.open(anchor, `<div class="es-colm wide"><label class="lbl">Nom de la vue</label><input class="input" id="vsN" value="${esc(v.name)}">
      <label class="lbl">Disposition</label><select class="input" id="vsT">${['table', 'board', 'gallery', ...(db.special === 'hotels' ? ['dist'] : [])].map(t => `<option value="${t}" ${t === v.type ? 'selected' : ''}>${{ table:'Tableau', board:'Kanban', gallery:'Galerie', dist:'Distribution' }[t]}</option>`).join('')}</select>
      ${v.type === 'board' ? `<label class="lbl">Colonnes du kanban selon</label><select class="input" id="vsG">${groupable.map(c => `<option value="${esc(c.id)}" ${c.id === v.group ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select><label class="es-tg2"><input type="checkbox" id="vsE" ${v.hideEmpty ? 'checked' : ''}> Masquer la colonne « Sans valeur » si vide</label>` : ''}
      ${v.type === 'table' ? `<label class="lbl">Colonnes affichées</label><div class="es-checks">${nonTitle.map(c => `<label><input type="checkbox" data-sh="${esc(c.id)}" ${(v.hidden || []).includes(c.id) ? '' : 'checked'}> ${esc(c.name)}</label>`).join('')}</div>`
        : v.type !== 'dist' ? `<label class="lbl">Informations sur les cartes</label><div class="es-checks">${nonTitle.map(c => `<label><input type="checkbox" data-pr="${esc(c.id)}" ${(v.props || []).includes(c.id) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('')}</div>` : ''}
      <label class="lbl">Filtre</label><div class="row2"><select class="input" id="vsFc"><option value="">Aucun</option>${nonTitle.map(c => `<option value="${esc(c.id)}" ${v.filter && v.filter.col === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select><input class="input" id="vsFv" placeholder="contient… (vide = non renseigné)" value="${esc(v.filter ? v.filter.val : '')}"></div>
      <label class="es-tg2"><input type="checkbox" id="vsFn" ${v.filter && v.filter.not ? 'checked' : ''}> Exclure au lieu de garder</label>
      <label class="lbl">Tri</label><div class="row2"><select class="input" id="vsSc"><option value="">Ordre manuel</option>${db.cols.map(c => `<option value="${esc(c.id)}" ${v.sort && v.sort.col === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select><select class="input" id="vsSd"><option value="asc">Croissant</option><option value="desc" ${v.sort && v.sort.dir === 'desc' ? 'selected' : ''}>Décroissant</option></select></div>
      <div class="es-colm-a">${db.views.length > 1 ? `<button class="danger" id="vsX">Supprimer la vue</button>` : ''}<button id="vsDup">Dupliquer la vue</button></div></div>`,
      { right:true, onClose:() => { v.name = pop.querySelector('#vsN').value.trim() || v.name; const fc = pop.querySelector('#vsFc').value; v.filter = fc ? { col:fc, val:pop.querySelector('#vsFv').value.trim(), not:pop.querySelector('#vsFn').checked } : undefined;
        const sc = pop.querySelector('#vsSc').value; v.sort = sc ? { col:sc, dir:pop.querySelector('#vsSd').value } : undefined; if(!v.filter) delete v.filter; if(!v.sort) delete v.sort;
        if(JSON.stringify(views) !== before) this.saveViews(views) } });
    pop.querySelector('#vsT').onchange = e => { v.type = e.target.value; if(v.type === 'board' && !v.group && groupable[0]) v.group = groupable[0].id; Pop.close(); this.viewSettings(anchor, v) };
    const g = pop.querySelector('#vsG'); if(g) g.onchange = () => { v.group = g.value };
    const e = pop.querySelector('#vsE'); if(e) e.onchange = () => { v.hideEmpty = e.checked };
    pop.querySelectorAll('[data-sh]').forEach(c => c.onchange = () => { const h = new Set(v.hidden || []); c.checked ? h.delete(c.dataset.sh) : h.add(c.dataset.sh); v.hidden = [...h] });
    pop.querySelectorAll('[data-pr]').forEach(c => c.onchange = () => { const s = new Set(v.props || []); c.checked ? s.add(c.dataset.pr) : s.delete(c.dataset.pr); v.props = db.cols.map(x => x.id).filter(id => s.has(id)) });
    const x = pop.querySelector('#vsX'); if(x) x.onclick = () => { const i = views.findIndex(y => y.id === v.id); views.splice(i, 1); UStore.set('esView_' + p.id, ''); Pop.close() };
    pop.querySelector('#vsDup').onclick = () => { const c = JSON.parse(JSON.stringify(v)); c.id = esId(); c.name = v.name + ' (copie)'; views.push(c); UStore.set('esView_' + p.id, c.id); Pop.close() };
  },

  /* ---------- kanban ---------- */
  cardHTML(p, v, r){ const C = Espace.C; const props = (v.props || []).map(id => p.db.cols.find(c => c.id === id)).filter(c => c && c.id !== v.group);
    const n = (r.blocks || []).filter(b => b.t === 'todo'), d = n.filter(b => b.c).length;
    return `<div class="es-kc" draggable="true" data-r="${esc(r.id)}"><b>${esc(C.rowTitle(p.db, r))}</b>${props.map(c => { const h = this.show(c, r.v[c.id]); return h && c.type !== 'check' ? `<div class="es-kp">${h}</div>` : '' }).join('')}${n.length ? `<small class="es-kt">${ic('check')} ${d}/${n.length}</small>` : ''}${(r.blocks || []).length && !n.length ? `<small class="es-kt">${ic('file')}</small>` : ''}</div>` },
  board(box, p, v, rows){
    const db = p.db, g = db.cols.find(c => c.id === v.group);
    if(!g){ box.innerHTML = `<p class="quiet">Choisissez une colonne de regroupement dans les paramètres de la vue.</p>`; return }
    const multi = g.type === 'multi'; const val = r => multi ? (r.v[g.id] || []) : r.v[g.id] ? [r.v[g.id]] : [];
    const groups = [...g.opts.map(o => ({ id:o.id, o })), { id:'', o:{ name:'Sans valeur', color:'default' } }];
    const by = {}; groups.forEach(x => by[x.id] = []); rows.forEach(r => { const vs = val(r).filter(id => by[id]); if(!vs.length) by[''].push(r); else vs.forEach(id => by[id].push(r)) });
    box.innerHTML = `<div class="es-scroll es-board">${groups.filter(x => x.id || by[''].length || !v.hideEmpty).map(x => `<div class="es-col" data-g="${esc(x.id)}">
      <div class="es-colh">${chip(x.o.name, x.o.color)}<span class="es-n">${by[x.id].length}</span>${x.id ? `<button class="es-ta" data-gm="${esc(x.id)}" title="Paramétrer la colonne">${ic('dots')}</button>` : ''}</div>
      <div class="es-cards-col" data-drop="${esc(x.id)}">${by[x.id].map(r => this.cardHTML(p, v, r)).join('')}</div>
      <button class="es-kadd" data-add="${esc(x.id)}">${ic('plus')} Nouveau</button></div>`).join('')}
      <div class="es-col add"><button id="esAddGroup">${ic('plus')} Ajouter une colonne</button></div></div>`;
    box.querySelectorAll('.es-kc').forEach(c => { c.onclick = () => this.openRow(c.dataset.r); c.oncontextmenu = e => { e.preventDefault(); this.rowMenu(e, c.dataset.r) } });
    box.querySelectorAll('[data-add]').forEach(b => b.onclick = () => this.quickAdd(b, p, g, b.dataset.add));
    box.querySelectorAll('[data-gm]').forEach(b => b.onclick = e => { e.stopPropagation(); this.groupMenu(b, p, g, b.dataset.gm) });
    box.querySelector('#esAddGroup').onclick = async () => { const n = await esPrompt('Nom de la nouvelle colonne'); if(!n) return; const cols = JSON.parse(JSON.stringify(db.cols)); const cc = cols.find(c => c.id === g.id); const pal = ['green', 'blue', 'orange', 'purple', 'pink', 'yellow', 'brown', 'red', 'gray']; cc.opts.push({ id:esId(), name:n, color:pal[cc.opts.length % pal.length] }); this.saveCols(cols) };
    /* glisser-déposer (défilement automatique près des bords) */
    let drag = null, from = null; const bd = box.querySelector('.es-board');
    bd.addEventListener('dragover', e => { if(!drag) return; const r = bd.getBoundingClientRect(); if(e.clientX > r.right - 70) bd.scrollLeft += 22; else if(e.clientX < r.left + 70) bd.scrollLeft -= 22 });
    box.querySelectorAll('.es-kc').forEach(c => { c.ondragstart = e => { drag = c.dataset.r; from = c.closest('[data-drop]').dataset.drop; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try{ e.dataTransfer.setData('text/plain', drag) }catch(er){} }; c.ondragend = () => { c.classList.remove('dragging'); box.querySelectorAll('.drop-b').forEach(x => x.classList.remove('drop-b')); box.querySelectorAll('.over').forEach(x => x.classList.remove('over')) } });
    box.querySelectorAll('[data-drop]').forEach(z => {
      z.ondragover = e => { if(!drag) return; e.preventDefault(); z.classList.add('over'); box.querySelectorAll('.drop-b').forEach(x => x.classList.remove('drop-b')); const t = [...z.querySelectorAll('.es-kc:not(.dragging)')].find(k => e.clientY < k.getBoundingClientRect().top + k.offsetHeight / 2); if(t) t.classList.add('drop-b') };
      z.ondragleave = e => { if(!z.contains(e.relatedTarget)) z.classList.remove('over') };
      z.ondrop = e => { e.preventDefault(); if(!drag) return; const to = z.dataset.drop, r = db.rows.find(x => x.id === drag); const before = z.querySelector('.drop-b'); const ops = [];
        if(to !== from){ let nv; if(multi){ nv = (r.v[g.id] || []).filter(id => id !== from); if(to && !nv.includes(to)) nv.push(to) } else nv = to; ops.push({ op:'row.set', id:p.id, row:drag, key:g.id, value:nv }) }
        const bid = before ? before.dataset.r : null; if(bid !== drag){ if(bid) ops.push({ op:'row.move', id:p.id, row:drag, before:bid }); else { const last = [...z.querySelectorAll('.es-kc')].map(k => k.dataset.r).filter(id => id !== drag).pop(); const i = last ? db.rows.findIndex(x => x.id === last) : -1; const nx = i >= 0 ? db.rows[i + 1] : null; if(nx && nx.id !== drag) ops.push({ op:'row.move', id:p.id, row:drag, before:nx.id }); else if(last) ops.push({ op:'row.move', id:p.id, row:drag }) } }
        drag = null; if(ops.length){ this.op(ops); this.render() } };
    });
  },
  quickAdd(btn, p, g, gid){
    const w = document.createElement('div'); w.className = 'es-kc new'; w.innerHTML = `<input class="input" placeholder="Nom de la carte… (Entrée)">`; btn.before(w); btn.style.display = 'none'; const i = w.querySelector('input'); i.focus();
    const end = () => { w.remove(); btn.style.display = '' };
    i.onkeydown = e => { if(e.key === 'Escape') end(); if(e.key === 'Enter' && i.value.trim()){ const v = { title:i.value.trim() }; if(gid) v[g.id] = g.type === 'multi' ? [gid] : gid; this.op([{ op:'row.add', id:p.id, row:{ id:esId(), v } }]); this.render(); setTimeout(() => { const b = this.el.querySelector(`[data-add="${CSS.escape(gid)}"]`); if(b) b.click() }, 20) } };
    i.onblur = () => setTimeout(end, 150);
  },
  groupMenu(anchor, p, g, oid){
    const cols = JSON.parse(JSON.stringify(p.db.cols)), c = cols.find(x => x.id === g.id), i = c.opts.findIndex(o => o.id === oid), o = c.opts[i];
    Pop.menu(anchor, [{ title:o.name },
      { label:'Renommer', icon:'✎', do:async () => { const n = await esPrompt('Nom de la colonne', o.name); if(n){ o.name = n; this.saveCols(cols) } } },
      { label:'Couleur…', icon:'◉', do:() => { const pop = Pop.open(anchor, `<div class="es-menu">${Object.keys(ES_COLORS).map(k => `<button data-k="${k}">${chip(ES_COLORS[k], k)}</button>`).join('')}</div>`); pop.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { o.color = b.dataset.k; Pop.close(); this.saveCols(cols) }) } },
      { label:'Déplacer à gauche', icon:'←', do:() => { if(i > 0){ [c.opts[i - 1], c.opts[i]] = [c.opts[i], c.opts[i - 1]]; this.saveCols(cols) } } },
      { label:'Déplacer à droite', icon:'→', do:() => { if(i < c.opts.length - 1){ [c.opts[i + 1], c.opts[i]] = [c.opts[i], c.opts[i + 1]]; this.saveCols(cols) } } },
      '-', { label:'Supprimer la colonne', icon:'🗑', danger:true, do:async () => { if(await esConfirm('Supprimer la colonne « ' + o.name + ' » ? Les cartes passeront dans « Sans valeur ».', 'Supprimer', true)){ c.opts.splice(i, 1); this.saveCols(cols) } } }]);
  },

  /* ---------- galerie ---------- */
  gallery(box, p, v, rows){
    const C = Espace.C, props = (v.props || []).map(id => p.db.cols.find(c => c.id === id)).filter(Boolean);
    const hot = p.db.special === 'hotels';
    box.innerHTML = `<div class="es-gal">${rows.map(r => { const t = C.rowTitle(p.db, r); const d = r.v.__dist || {}; const ok = Object.values(d).filter(x => x.s === 'Connecté' || x.s === 'Connecté (HC)').length;
      return `<div class="es-gc" data-r="${esc(r.id)}"><div class="es-gc-h"><span class="es-gav">${esc(initials(t))}</span><b>${esc(t)}</b></div>${props.map(c => { const h = this.show(c, r.v[c.id]); return h ? `<div class="es-kp"><em>${esc(c.name)}</em>${h}</div>` : '' }).join('')}
        ${hot ? `<div class="es-gc-f"><span title="Distributeurs connectés">⇄ ${ok} connecté${ok > 1 ? 's' : ''}</span>${r.v.c_adr ? `<span>${ic('pin')} ${esc(String(r.v.c_adr).split(',').pop().trim().replace(/^\d{5}\s*/, ''))}</span>` : ''}</div>` : ''}</div>` }).join('')}
      <button class="es-gc add" id="esGAdd">${ic('plus')} Nouveau</button></div>`;
    box.querySelectorAll('.es-gc[data-r]').forEach(c => { c.onclick = () => this.openRow(c.dataset.r); c.oncontextmenu = e => { e.preventDefault(); this.rowMenu(e, c.dataset.r) } });
    box.querySelector('#esGAdd').onclick = () => this.addRow({}, true);
  },

  /* ---------- matrice de distribution (hôtels × distributeurs) ---------- */
  distColor(s){ const d = Espace.C.DIST.find(x => x.name === s); return d ? d.color : 'none' },
  dist(box, p, v, rows){
    const C = Espace.C, otas = p.db.otas || [];
    const cnt = {}; rows.forEach(r => Object.values(r.v.__dist || {}).forEach(x => { if(x.s) cnt[x.s] = (cnt[x.s] || 0) + 1 }));
    box.innerHTML = `<div class="es-legend">${C.DIST.map(d => `<span title="${esc(ES_DIST_HINT[d.name] || '')}"><i class="dz s-${d.color}">${esc(d.short)}</i>${esc(d.name)}${cnt[d.name] ? ` <b>${cnt[d.name]}</b>` : ''}</span>`).join('')}<span><i class="dz s-none"></i>Non renseigné</span></div>
      <div class="es-scroll es-distw"><table class="es-dist"><thead><tr><th class="sticky">Hôtel</th><th class="es-dok" title="Distributeurs connectés">✓</th>${otas.map(o => `<th data-ota="${esc(o)}"><span>${esc(o)}</span></th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => { const d = r.v.__dist || {}; const ok = Object.values(d).filter(x => x.s === 'Connecté' || x.s === 'Connecté (HC)').length;
        return `<tr><th class="sticky"><a href="${Espace.href(this.space, p.id, r.id)}">${esc(C.rowTitle(p.db, r))}</a></th><td class="es-dok">${ok}</td>${otas.map(o => { const x = d[o] || {}; const col = this.distColor(x.s), sh = (C.DIST.find(z => z.name === x.s) || {}).short || '';
          return `<td class="dc" data-r="${esc(r.id)}" data-o="${esc(o)}" title="${esc(C.rowTitle(p.db, r) + ' · ' + o + ' : ' + (x.s || 'non renseigné') + (x.n ? '\n' + x.n : '') + (x.c ? '\nContact : ' + x.c : '') + (x.r ? '\nRelance : ' + x.r.split('-').reverse().join('/') : ''))}"><i class="dz s-${col}">${esc(sh)}</i>${x.n || x.c || x.r ? '<b class="dn"></b>' : ''}</td>` }).join('')}</tr>` }).join('')}</tbody></table></div>`;
    box.querySelectorAll('td.dc').forEach(td => td.onclick = () => this.distEdit(td, p, td.dataset.r, td.dataset.o, () => this.render()));
    box.querySelectorAll('th[data-ota]').forEach(th => th.onclick = () => { const o = th.dataset.ota;
      Pop.menu(th, [{ title:o }, { label:'Renommer', icon:'✎', do:async () => { const n = await esPrompt('Nom du distributeur', o); if(!n || n === o) return; const list = otas.map(x => x === o ? n : x); const ops = [{ op:'db.otas', id:p.id, otas:list }];
          p.db.rows.forEach(r => { const x = (r.v.__dist || {})[o]; if(x){ ['s', 'n', 'c', 'r'].forEach(k => { if(x[k]) ops.push({ op:'row.set', id:p.id, row:r.id, key:'__dist/' + n + '/' + k, value:x[k] }) }); ['s', 'n', 'c', 'r'].forEach(k => ops.push({ op:'row.set', id:p.id, row:r.id, key:'__dist/' + o + '/' + k, value:'' })) } });
          this.op(ops); this.render() } },
        { label:'Déplacer à gauche', icon:'←', do:() => { const i = otas.indexOf(o); if(i > 0){ const l = otas.slice(); [l[i - 1], l[i]] = [l[i], l[i - 1]]; this.op([{ op:'db.otas', id:p.id, otas:l }]); this.render() } } },
        { label:'Déplacer à droite', icon:'→', do:() => { const i = otas.indexOf(o); if(i < otas.length - 1){ const l = otas.slice(); [l[i + 1], l[i]] = [l[i], l[i + 1]]; this.op([{ op:'db.otas', id:p.id, otas:l }]); this.render() } } },
        '-', { label:'Retirer de la liste', icon:'🗑', danger:true, do:async () => { if(await esConfirm('Retirer « ' + o + ' » de la liste des distributeurs ? (les statuts déjà saisis sont conservés dans les fiches)', 'Retirer', true)){ this.op([{ op:'db.otas', id:p.id, otas:otas.filter(x => x !== o) }]); this.render() } } }]) });
  },
  distEdit(anchor, p, rid, ota, after){
    const C = Espace.C, r = p.db.rows.find(x => x.id === rid); if(!r) return; const x = Object.assign({}, (r.v.__dist || {})[ota] || {});
    const pop = Pop.open(anchor, `<div class="es-dedit"><div class="es-menu-t">${esc(C.rowTitle(p.db, r))} · ${esc(ota)}</div>
      <div class="es-dst">${C.DIST.map(d => `<button data-s="${esc(d.name)}" class="${x.s === d.name ? 'on' : ''}"><i class="dz s-${d.color}">${esc(d.short)}</i>${esc(d.name)}</button>`).join('')}<button data-s="" class="${!x.s ? 'on' : ''}"><i class="dz s-none"></i>Non renseigné</button></div>
      <label class="lbl">Contact / chargé de compte</label><input class="input" id="deC" value="${esc(x.c || '')}">
      <label class="lbl">Notes</label><textarea class="input" id="deN" rows="3">${esc(x.n || '')}</textarea>
      <label class="lbl">Relance prévue</label><input class="input" type="date" id="deR" value="${esc(x.r || '')}"></div>`, { onClose:() => save() });
    let st = x.s || '';
    pop.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { st = b.dataset.s; pop.querySelectorAll('[data-s]').forEach(y => y.classList.toggle('on', y === b)) });
    const save = () => { const nv = { s:st, c:pop.querySelector('#deC').value.trim(), n:pop.querySelector('#deN').value.trim(), r:pop.querySelector('#deR').value };
      const ops = ['s', 'c', 'n', 'r'].filter(k => (nv[k] || '') !== (x[k] || '')).map(k => ({ op:'row.set', id:p.id, row:rid, key:'__dist/' + ota + '/' + k, value:nv[k] }));
      if(ops.length){ this.op(ops); after && after() } };
  },

  /* =========================================================
     FICHE D'UNE LIGNE (panneau latéral)
     ========================================================= */
  peekSync(refresh){
    const { space, id, row } = Espace.cur || {}; const p = space && Espace.page(space, id);
    const r = p && p.db && row ? p.db.rows.find(x => x.id === row) : null;
    if(!r){ this.closePeek(true); return }
    if(this.peekEl && this.peekRow === row && refresh && this.peekEl.contains(document.activeElement)) return;
    this.space = space; this.pid = id; this.renderPeek(p, r);
  },
  closePeek(silent){ if(this.peekEd) this.peekEd.save(); if(this.peekEl){ const el = this.peekEl; this.peekEl = null; this.peekRow = null; el.classList.remove('open'); setTimeout(() => el.remove(), 180) }
    if(!silent && Espace.cur && Espace.cur.row){ location.hash = Espace.href(Espace.cur.space, Espace.cur.id) } },
  renderPeek(p, r){
    const C = Espace.C, db = p.db, hot = db.special === 'hotels';
    if(this.peekEd) this.peekEd.save();
    let el = this.peekEl; const fresh = !el;
    if(fresh){ el = document.createElement('div'); el.className = 'es-peek'; document.body.appendChild(el); this.peekEl = el; requestAnimationFrame(() => el.classList.add('open'));
      el.onmousedown = e => { if(e.target === el) this.closePeek() } }
    const sy = el.querySelector('.es-pk-in') ? el.querySelector('.es-pk-in').scrollTop : 0;
    this.peekRow = r.id;
    const rows = db.rows, i = rows.findIndex(x => x.id === r.id);
    const cols = db.cols.filter(c => c.type !== 'title');
    el.innerHTML = `<div class="es-pk-in ${hot ? 'hotel' : ''}"><div class="es-pk-top"><button class="es-ta" data-close title="Fermer (Échap)">${ic('x')}</button><span class="es-pk-crumb">${esc(p.icon || '')} ${esc(p.title)}</span>
        <span class="spacer"></span><button class="es-ta" data-prev title="Précédent" ${i <= 0 ? 'disabled' : ''}>↑</button><button class="es-ta" data-next title="Suivant" ${i >= rows.length - 1 ? 'disabled' : ''}>↓</button><button class="es-ta" data-more title="Plus">${ic('dots')}</button></div>
      <h1 class="es-title sm" contenteditable="true" data-ph="Sans titre" id="pkTitle">${esc(C.rowTitle(db, r) === 'Sans titre' ? '' : C.rowTitle(db, r))}</h1>
      <div class="es-props">${cols.map(c => `<div class="es-pp"><label title="${esc(ES_COL_TYPES[c.type] || '')}"><i>${ES_COL_ICON[c.type] || ''}</i>${esc(c.name)}</label><div class="es-pv t-${c.type}" data-c="${esc(c.id)}">${this.show(c, r.v[c.id]) || '<span class="muted">Vide</span>'}</div></div>`).join('')}
        <button class="es-olink" id="pkAddCol">${ic('plus')} Ajouter une propriété</button></div>
      ${hot ? this.hotelSections(p, r) : ''}
      <div class="es-pk-notes"><h3>${hot ? '📝 Notes & historique de l’hôtel' : 'Contenu'}</h3><div id="pkEd"></div></div>
      <div class="es-pk-meta">${[r.cb ? 'Créé par ' + esc(r.cb) + (r.ca ? ' le ' + esc(fmtDT(r.ca)) : '') : '', r.ub ? 'Modifié par <b>' + esc(r.ub) + '</b> le ' + esc(fmtDT(r.ua)) : '', '<a href="#" id="pkHist">Historique</a>'].filter(Boolean).join(' · ')}</div></div>`;
    el.querySelector('.es-pk-in').scrollTop = sy;
    el.querySelector('[data-close]').onclick = () => this.closePeek();
    el.querySelector('[data-prev]').onclick = () => { if(i > 0) location.hash = Espace.href(this.space, p.id, rows[i - 1].id) };
    el.querySelector('[data-next]').onclick = () => { if(i < rows.length - 1) location.hash = Espace.href(this.space, p.id, rows[i + 1].id) };
    el.querySelector('[data-more]').onclick = e => this.rowMenu(e.currentTarget, r.id);
    el.querySelector('#pkHist').onclick = e => { e.preventDefault(); Espace.history(this.space, p.id) };
    const t = el.querySelector('#pkTitle'); t.onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); t.blur() } };
    t.onblur = () => { const v = t.textContent.replace(/\s+/g, ' ').trim(); const tc = db.cols.find(c => c.type === 'title'); if(v !== (r.v[tc.id] || '')){ this.op([{ op:'row.set', id:p.id, row:r.id, key:tc.id, value:v }]); this.render() } };
    el.querySelectorAll('.es-pv[data-c]').forEach(pv => pv.onclick = e => { if(e.target.closest('a')) return; const c = db.cols.find(x => x.id === pv.dataset.c); const cur = db.rows.find(x => x.id === r.id); this.edit(pv, c, cur, () => { this.render(); this.peekSync() }) });
    el.querySelector('#pkAddCol').onclick = e => this.addCol(e.currentTarget);
    if(hot) this.wireHotel(el, p, r);
    this.peekEd = Espace.mountEditor(el.querySelector('#pkEd'), this.space, p, r);
    if(!this._esc){ this._esc = e => { if(e.key === 'Escape' && this.peekEl && !Pop.el && !document.getElementById('modalSlot').innerHTML && !(document.activeElement && document.activeElement.closest('.es-peek [contenteditable]'))) this.closePeek() }; document.addEventListener('keydown', this._esc) }
  },
  hotelSections(p, r){
    const C = Espace.C, d = r.v.__dist || {}, otas = [...(p.db.otas || []), ...Object.keys(d).filter(k => !(p.db.otas || []).includes(k))];
    const f = UStore.get('esDistF', 'all');
    const keep = o => { const s = (d[o] || {}).s || ''; return f === 'all' || (f === 'ok' && /^Connecté/.test(s)) || (f === 'todo' && ['En cours', 'À relancer', 'Pas encore démarché'].includes(s)) || (f === 'none' && !s) };
    const cnt = { ok:otas.filter(o => /^Connecté/.test((d[o] || {}).s || '')).length, todo:otas.filter(o => ['En cours', 'À relancer', 'Pas encore démarché'].includes((d[o] || {}).s)).length, none:otas.filter(o => !(d[o] || {}).s).length };
    const pk = r.v.__pk || [];
    return `<div class="es-pk-sec"><div class="es-pk-sh"><h3>🔌 Distributeurs</h3><div class="es-seg">${[['all', 'Tous', otas.length], ['ok', 'Connectés', cnt.ok], ['todo', 'À traiter', cnt.todo], ['none', 'Non renseignés', cnt.none]].map(([k, l, n]) => `<button data-df="${k}" class="${f === k ? 'on' : ''}">${l} <em>${n}</em></button>`).join('')}</div></div>
      <table class="es-dlist"><thead><tr><th>Distributeur</th><th>Statut</th><th>Contact / chargé de compte</th><th>Notes</th><th>Relance</th></tr></thead><tbody>
      ${otas.filter(keep).map(o => { const x = d[o] || {}; const dd = C.DIST.find(z => z.name === x.s); return `<tr data-o="${esc(o)}"><td><b>${esc(o)}</b></td><td><button class="es-dsb" data-ds="${esc(o)}">${dd ? chip(dd.name, dd.color) : '<span class="muted">Non renseigné</span>'}</button></td>
        <td><input class="es-in" data-k="c" value="${esc(x.c || '')}" placeholder="—"></td><td><input class="es-in" data-k="n" value="${esc(x.n || '')}" placeholder="—"></td><td><input class="es-in" type="date" data-k="r" value="${esc(x.r || '')}"></td></tr>` }).join('') || '<tr><td colspan="5" class="quiet">Aucun distributeur dans ce filtre.</td></tr>'}</tbody></table></div>
      <div class="es-pk-sec"><div class="es-pk-sh"><h3>📦 Contenu des packages</h3><button class="btn ghost sm" id="pkAddPk">${ic('plus')} Ajouter un package</button></div>
      ${pk.length ? `<div class="es-pks">${pk.map((x, i) => `<div class="es-pkg"><div><b>${esc(x.nom || 'Sans nom')}</b>${(x.ota || []).map(o => chip(o, 'blue')).join('')}</div>${x.contenu ? `<p>${esc(x.contenu).replace(/\n/g, '<br>')}</p>` : ''}<small>${x.validite ? 'Validité : ' + esc(x.validite) : ''}${x.maj ? ' · Dernière MAJ : ' + esc(x.maj) : ''}${x.notes ? ' · ' + esc(x.notes) : ''}</small><span class="es-pkga"><button class="es-ta" data-pke="${i}" title="Modifier">✎</button><button class="es-ta" data-pkx="${i}" title="Supprimer">✕</button></span></div>`).join('')}</div>` : '<p class="quiet">Aucun package renseigné.</p>'}</div>`;
  },
  wireHotel(el, p, r){
    const rerender = () => { const q = this.page(); const rr = q.db.rows.find(x => x.id === r.id); if(rr) this.renderPeek(q, rr) };
    el.querySelectorAll('[data-df]').forEach(b => b.onclick = () => { UStore.set('esDistF', b.dataset.df); rerender() });
    el.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { const o = b.dataset.ds; const C = Espace.C;
      const pop = Pop.open(b, `<div class="es-menu">${C.DIST.map(d => `<button data-s="${esc(d.name)}">${chip(d.name, d.color)}<em>${esc(ES_DIST_HINT[d.name] || '')}</em></button>`).join('')}<button data-s="">Non renseigné</button></div>`);
      pop.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { Pop.close(); this.op([{ op:'row.set', id:p.id, row:r.id, key:'__dist/' + o + '/s', value:x.dataset.s }]); rerender(); this.render() }) });
    el.querySelectorAll('.es-dlist input.es-in').forEach(inp => inp.onchange = () => { const o = inp.closest('tr').dataset.o; this.op([{ op:'row.set', id:p.id, row:r.id, key:'__dist/' + o + '/' + inp.dataset.k, value:inp.value.trim() }]) });
    const pkForm = (i) => { const list = JSON.parse(JSON.stringify(r.v.__pk || [])), x = i >= 0 ? list[i] : { id:esId(), nom:'', ota:[], contenu:'', validite:'', maj:new Date().toLocaleDateString('fr-FR'), notes:'' };
      openModal(`<div class="eyebrow">${esc(Espace.C.rowTitle(p.db, r))}</div><h2>${i >= 0 ? 'Modifier le package' : 'Nouveau package'}</h2>
        <label class="lbl">Nom du package</label><input class="input" id="pkN" value="${esc(x.nom)}"><label class="lbl">Distributeurs (séparés par des virgules)</label><input class="input" id="pkO" value="${esc(x.ota.join(', '))}" placeholder="Smartbox, Wonderbox…">
        <label class="lbl">Contenu</label><textarea class="input" id="pkC" rows="4">${esc(x.contenu)}</textarea><div class="row2"><div><label class="lbl">Validité</label><input class="input" id="pkV" value="${esc(x.validite)}"></div><div><label class="lbl">Dernière MAJ</label><input class="input" id="pkM" value="${esc(x.maj)}"></div></div>
        <label class="lbl">Notes</label><input class="input" id="pkT" value="${esc(x.notes)}"><div class="actions"><button class="btn ghost" onclick="closeModal()">Annuler</button><button class="btn" id="pkS">Enregistrer</button></div>`);
      document.getElementById('pkS').onclick = () => { const g = id => document.getElementById(id).value.trim(); Object.assign(x, { nom:g('pkN'), ota:g('pkO').split(',').map(s => s.trim()).filter(Boolean), contenu:g('pkC'), validite:g('pkV'), maj:g('pkM'), notes:g('pkT') });
        if(i < 0) list.push(x); closeModal(); this.op([{ op:'row.set', id:p.id, row:r.id, key:'__pk', value:list }]); rerender() } };
    const add = el.querySelector('#pkAddPk'); if(add) add.onclick = () => pkForm(-1);
    el.querySelectorAll('[data-pke]').forEach(b => b.onclick = () => pkForm(+b.dataset.pke));
    el.querySelectorAll('[data-pkx]').forEach(b => b.onclick = async () => { if(!(await esConfirm('Supprimer ce package ?', 'Supprimer', true))) return; const list = (r.v.__pk || []).filter((_, k) => k !== +b.dataset.pkx); this.op([{ op:'row.set', id:p.id, row:r.id, key:'__pk', value:list }]); rerender() });
  }
};

/* quitter l'Espace : on ferme le panneau de fiche */
addEventListener('hashchange', () => { if(!/^#\/(espace|perso)/.test(location.hash)){ EsDb.closePeek(true); Pop.close(); const b = document.getElementById('esSelBar'); if(b) b.remove() } });
