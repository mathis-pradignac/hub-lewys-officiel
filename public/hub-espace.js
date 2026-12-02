/* =========================================================
   LEWYS HUB — Espace : pages partagées « LEWYS » et espaces personnels
   Éditeur de pages (blocs), arborescence, historique, infos du mois,
   onboarding, recherche, et outils de Mira.
   Les bases de données (tableaux, kanbans, fiches hôtels) : hub-espace-db.js
   ========================================================= */
Object.assign(HubIcons, {
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h7M9 11h5"/>',
  board:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v12"/>',
  history:'<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>',
  dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  grip:'<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
  copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  side:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
  undo:'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  page:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>',
  rocket:'<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0"/><path d="M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>'
});

const ES_COLORS = { default:'Par défaut', gray:'Gris', brown:'Marron', orange:'Orange', yellow:'Jaune', green:'Vert', blue:'Bleu', purple:'Violet', pink:'Rose', red:'Rouge' };
const ES_TYPES = [
  ['p', 'Texte', 'Paragraphe simple', 'T'], ['h1', 'Titre 1', 'Grand titre', 'H1'], ['h2', 'Titre 2', 'Titre de section', 'H2'], ['h3', 'Titre 3', 'Petit titre', 'H3'],
  ['todo', 'Case à cocher', 'Tâche à cocher', '☑'], ['ul', 'Liste à puces', 'Liste simple', '•'], ['ol', 'Liste numérotée', 'Liste 1, 2, 3', '1.'], ['toggle', 'Liste dépliante', 'Masque le contenu en dessous', '▸'],
  ['quote', 'Citation', 'Texte mis en retrait', '❝'], ['callout', 'Encadré', 'Information mise en avant', '💡'], ['code', 'Code', 'Texte à espacement fixe', '</>'], ['divider', 'Séparateur', 'Ligne horizontale', '—'], ['link', 'Lien', 'Lien vers une page web', '🔗']
];
const ES_EMOJIS = '📌 🏠 🏨 🚀 📄 📁 📚 🗂️ 🎨 💬 📧 📋 🧩 ❄️ 🍂 🌸 ☀️ 🌍 🎁 🔧 📞 👍 💸 🌠 🏢 💻 🧭 📈 📊 📨 ✅ ⭐ 🔥 💡 🗓️ 🕒 🔒 🔑 🛎️ 🛏️ 🍽️ 🏖️ 🏔️ 🧳 💶 💳 📣 🔁 ⚙️ 🧠 🎯 📝 📎 🔗 🧾 🤝 👥 🙋 ⚠️ ❗ 🟢 🔵 🟣 🔴 🟡'.split(' ');
const fmtDate = t => t ? new Date(t).toLocaleDateString('fr-FR', { day:'numeric', month:'short', year:'numeric' }) : '';
const fmtDT = t => t ? new Date(t).toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric' }) + ' à ' + new Date(t).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }) : '';
const fmtShort = t => t ? new Date(t).toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit' }) : '';
const esId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

/* ---------- Petites fenêtres flottantes (menus, choix) ---------- */
const Pop = {
  el:null,
  open(anchor, html, o = {}){
    this.close(); const el = document.createElement('div'); el.className = 'es-pop ' + (o.cls || ''); el.innerHTML = html; document.body.appendChild(el); this.el = el; this.onClose = o.onClose;
    const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : anchor, w = el.offsetWidth, h = el.offsetHeight;
    let x = (o.right ? r.right - w : r.left), y = r.bottom + 6;
    if(x + w > innerWidth - 10) x = innerWidth - w - 10; if(x < 10) x = 10;
    if(y + h > innerHeight - 10) y = Math.max(10, r.top - h - 6);
    el.style.left = x + scrollX + 'px'; el.style.top = y + scrollY + 'px';
    setTimeout(() => { this._out = e => { if(this.el && !this.el.contains(e.target) && !(o.keep && o.keep.contains(e.target))) this.close() }; document.addEventListener('mousedown', this._out, true) }, 0);
    this._esc = e => { if(e.key === 'Escape'){ e.stopPropagation(); e.preventDefault(); this.close(true) } }; document.addEventListener('keydown', this._esc, true);
    const f = el.querySelector('[autofocus]'); if(f) setTimeout(() => f.focus(), 0);
    return el;
  },
  close(cancel){ if(!this.el) return; const cb = this.onClose; this.el.remove(); this.el = null; this.onClose = null; document.removeEventListener('mousedown', this._out, true); document.removeEventListener('keydown', this._esc, true); if(cb) cb(!!cancel) },
  menu(anchor, items, o = {}){   // items : [{label, icon, danger, on}] ou '-' (séparateur) ou {title}
    const el = this.open(anchor, `<div class="es-menu">${items.map((it, i) => it === '-' ? '<hr>' : it.title ? `<div class="es-menu-t">${esc(it.title)}</div>` : `<button data-i="${i}" class="${it.danger ? 'danger' : ''} ${it.on ? 'on' : ''}">${it.icon ? `<span class="mi">${it.icon.length > 3 ? it.icon : esc(it.icon)}</span>` : ''}<span>${esc(it.label)}</span>${it.hint ? `<em>${esc(it.hint)}</em>` : ''}</button>`).join('')}</div>`, o);
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const it = items[+b.dataset.i]; this.close(); it.do && it.do() });
    return el;
  }
};
function esConfirm(msg, ok = 'Confirmer', danger){ return new Promise(res => {
  openModal(`<h2 style="font-size:19px">${esc(msg)}</h2><div class="actions"><button class="btn ghost" id="esNo">Annuler</button><button class="btn ${danger ? 'danger-full' : ''}" id="esYes">${esc(ok)}</button></div>`);
  document.getElementById('esNo').onclick = () => { closeModal(); res(false) }; document.getElementById('esYes').onclick = () => { closeModal(); res(true) };
}) }
function esPrompt(title, value = '', ph = ''){ return new Promise(res => {
  openModal(`<h2 style="font-size:19px">${esc(title)}</h2><input class="input" id="esPr" value="${esc(value)}" placeholder="${esc(ph)}" style="margin-top:14px"><div class="actions"><button class="btn ghost" id="esNo">Annuler</button><button class="btn" id="esYes">Valider</button></div>`);
  const i = document.getElementById('esPr'); i.focus(); i.select();
  const done = v => { closeModal(); res(v) };
  document.getElementById('esNo').onclick = () => done(null); document.getElementById('esYes').onclick = () => done(i.value.trim());
  i.onkeydown = e => { if(e.key === 'Enter') done(i.value.trim()) };
}) }
const chip = (name, color) => `<span class="es-chip o-${color || 'default'}">${esc(name)}</span>`;

/* =========================================================
   ÉDITEUR DE BLOCS
   ========================================================= */
class EsEditor {
  /* o = { blocks, onPatch(diff) -> Promise(blocks du serveur), onCheck(id, c), placeholder, readOnly, folded:Set } */
  constructor(root, o){ this.root = root; this.o = o; this.base = new Map(); this.known = new Set(); this.folded = o.folded || new Set(); this.setBlocks(o.blocks || []); this.wire() }
  setBlocks(blocks){
    this.blocks = blocks; this.base = new Map(blocks.map(b => [b.id, this.sig(b)])); this.known = new Set(blocks.map(b => b.id));
    this.render();
  }
  sig(b){ const o = Object.assign({}, b); delete o.c; delete o.cb; delete o.ca; return JSON.stringify(o) }
  html(b, n){
    const id = esc(b.id), t = b.t, cls = `eb eb-${t}${b.ind ? ' ind' + b.ind : ''}${b.col ? ' bc-' + b.col : ''}${t === 'todo' && b.c ? ' done' : ''}${t === 'toggle' && this.folded.has(b.id) ? ' closed' : ''}`;
    const ro = this.o.readOnly ? 'false' : 'true', ph = { h1:'Titre 1', h2:'Titre 2', h3:'Titre 3', todo:'À faire', ul:'Liste', ol:'Liste', quote:'Citation', toggle:'Liste dépliante', callout:'Écrivez quelque chose…', code:'Code' }[t] || 'Tapez « / » pour les commandes';
    const handle = this.o.readOnly ? '' : `<span class="eb-h" draggable="true" title="Glisser pour déplacer · clic pour le menu">${ic('grip')}</span>`;
    if(t === 'divider') return `<div class="${cls}" data-id="${id}" data-t="divider">${handle}<hr></div>`;
    if(t === 'link') return `<div class="${cls}" data-id="${id}" data-t="link" data-url="${esc(b.url || '')}">${handle}<a class="eb-link" href="${esc(b.url || '#')}" target="_blank" rel="noopener">${ic('link')}<span class="eb-x" contenteditable="${ro}" data-ph="Nom du lien">${b.x || ''}</span><small>${esc((b.url || '').replace(/^https?:\/\//, '').slice(0, 60))}</small></a></div>`;
    const pre = t === 'todo' ? `<input type="checkbox" class="eb-c" ${b.c ? 'checked' : ''} ${this.o.readOnly && !this.o.onCheck ? 'disabled' : ''}>` : t === 'ul' ? '<span class="eb-b">•</span>' : t === 'ol' ? `<span class="eb-n">${n || 1}.</span>`
      : t === 'toggle' ? `<button class="eb-tg" tabindex="-1">${ic('chev')}</button>` : t === 'callout' ? `<button class="eb-ico" tabindex="-1">${esc(b.icon || '💡')}</button>` : '';
    const meta = t === 'todo' && b.c && b.cb ? `<span class="eb-m" title="Coché par ${esc(b.cb)} le ${esc(fmtDT(b.ca))}">${ic('check')} ${esc(firstName(b.cb))} · ${esc(fmtShort(b.ca))}</span>` : '';
    return `<div class="${cls}" data-id="${id}" data-t="${t}"${b.ind ? ` data-ind="${b.ind}"` : ''}${b.col ? ` data-col="${esc(b.col)}"` : ''}${b.icon ? ` data-icon="${esc(b.icon)}"` : ''}>${handle}${pre}<div class="eb-x" contenteditable="${ro}" data-ph="${ph}" spellcheck="true">${b.x || ''}</div>${meta}</div>`;
  }
  render(){
    let n = 0, lastInd = -1;
    const parts = this.blocks.map(b => { if(b.t === 'ol'){ n = (lastInd === (b.ind || 0)) ? n + 1 : 1; lastInd = b.ind || 0 } else { n = 0; lastInd = -1 } return this.html(b, n) });
    this.root.innerHTML = `<div class="es-ed${this.o.readOnly ? ' ro' : ''}">${parts.join('')}</div>${this.o.readOnly ? '' : `<div class="es-ed-end" title="Cliquer pour écrire"></div>`}`;
    this.ed = this.root.querySelector('.es-ed'); this.applyFold();
    if(!this.blocks.length && !this.o.readOnly) this.ed.innerHTML = this.html({ id:esId(), t:'p', x:'' });
  }
  applyFold(){
    let hideBelow = null;
    this.ed.querySelectorAll('.eb').forEach(el => { const ind = +el.dataset.ind || 0;
      if(hideBelow !== null && ind > hideBelow){ el.classList.add('fold'); return } hideBelow = null; el.classList.remove('fold');
      if(el.dataset.t === 'toggle' && this.folded.has(el.dataset.id)) hideBelow = ind });
  }
  renumber(){ let n = 0, last = -1; this.ed.querySelectorAll('.eb').forEach(el => { const ind = +el.dataset.ind || 0;
    if(el.dataset.t === 'ol'){ n = last === ind ? n + 1 : 1; last = ind; const s = el.querySelector('.eb-n'); if(s) s.textContent = n + '.' } else { n = 0; last = -1 } }) }
  /* lecture de l'éditeur */
  read(){
    return [...this.ed.querySelectorAll('.eb')].map(el => { const t = el.dataset.t, x = el.querySelector('.eb-x');
      const b = { id:el.dataset.id, t, x:t === 'divider' ? '' : EspaceCoreSync.sanitize(x ? x.innerHTML : '') };
      if(el.dataset.ind) b.ind = +el.dataset.ind; if(el.dataset.col) b.col = el.dataset.col; if(t === 'callout') b.icon = el.dataset.icon || '💡'; if(t === 'link') b.url = el.dataset.url || '';
      if(t === 'todo'){ const c = el.querySelector('.eb-c'); if(c && c.checked) b.c = true }
      return b });
  }
  diff(){
    const cur = this.read(), ids = cur.map(b => b.id), set = cur.filter(b => this.base.get(b.id) !== this.sig(b));
    const del = [...this.known].filter(id => !ids.includes(id) && this.base.has(id));
    return { set, del, order:ids, changed:set.length > 0 || del.length > 0 || ids.join() !== [...this.base.keys()].filter(id => ids.includes(id)).join() };
  }
  touch(){ if(this.o.readOnly) return; this.dirty = true; clearTimeout(this._t); this._t = setTimeout(() => this.save(), 650) }
  async save(){
    clearTimeout(this._t); if(!this.dirty || this.o.readOnly) return; if(this.saving){ this._again = true; return }
    const d = this.diff(); this.dirty = false; if(!d.changed) return;
    this.saving = true;
    try{ const blocks = await this.o.onPatch({ set:d.set, del:d.del, order:d.order });
      if(blocks){ this.base = new Map(blocks.map(b => [b.id, this.sig(b)])); blocks.forEach(b => this.known.add(b.id)); d.del.forEach(id => this.known.delete(id)); this.blocks = blocks } }
    catch(e){ this.dirty = true }
    this.saving = false; if(this._again){ this._again = false; this.dirty = true; this.save() }
  }
  /* blocs reçus d'un collègue : appliqués quand on n'est pas en train d'écrire */
  remote(blocks){ if(this.dirty || this.saving || (this.ed && this.ed.contains(document.activeElement))){ this.pending = blocks; return } this.setBlocks(blocks) }
  focused(){ return this.ed && this.ed.contains(document.activeElement) }

  /* ----- curseur ----- */
  static caretAt(el, where){ el.focus(); const r = document.createRange(), s = getSelection();
    if(where === 'start'){ r.setStart(el, 0); r.collapse(true) } else if(typeof where === 'number'){ const p = EsEditor.posToNode(el, where); r.setStart(p.node, p.off); r.collapse(true) } else { r.selectNodeContents(el); r.collapse(false) }
    s.removeAllRanges(); s.addRange(r) }
  static posToNode(el, pos){ const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, left = pos; while((n = w.nextNode())){ if(n.length >= left) return { node:n, off:left }; left -= n.length } return { node:el, off:el.childNodes.length } }
  static offset(el){ const s = getSelection(); if(!s.rangeCount) return 0; const r = s.getRangeAt(0).cloneRange(); const pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset); return pre.toString().length }
  static atStart(el){ const s = getSelection(); return s.isCollapsed && EsEditor.offset(el) === 0 }
  static atEnd(el){ const s = getSelection(); return s.isCollapsed && EsEditor.offset(el) >= el.textContent.length }
  static firstLine(el){ const s = getSelection(); if(!s.rangeCount) return true; const r = s.getRangeAt(0).getClientRects()[0]; if(!r) return true; return r.top - el.getBoundingClientRect().top < 14 }
  static lastLine(el){ const s = getSelection(); if(!s.rangeCount) return true; const r = s.getRangeAt(0).getClientRects()[0]; if(!r) return true; return el.getBoundingClientRect().bottom - r.bottom < 14 }

  newBlock(after, b, focus = true){
    const wrap = document.createElement('div'); wrap.innerHTML = this.html(b, 1); const el = wrap.firstElementChild;
    if(after) after.after(el); else this.ed.prepend(el); this.renumber(); this.applyFold();
    if(focus){ const x = el.querySelector('.eb-x'); if(x) EsEditor.caretAt(x, 'start') } this.touch(); return el;
  }
  setType(el, t, extra = {}){
    const cur = this.read().find(b => b.id === el.dataset.id) || { id:el.dataset.id, x:'' }; const b = Object.assign({}, cur, { t }, extra);
    if(t !== 'todo') delete b.c; if(t === 'callout' && !b.icon) b.icon = '💡';
    const w = document.createElement('div'); w.innerHTML = this.html(b, 1); const nel = w.firstElementChild; el.replaceWith(nel); this.renumber(); this.applyFold();
    const x = nel.querySelector('.eb-x'); if(x) EsEditor.caretAt(x, 'end'); this.touch(); return nel;
  }
  insertBlocks(after, list){ let last = after; list.forEach(b => { const w = document.createElement('div'); w.innerHTML = this.html(b, 1); const el = w.firstElementChild; if(last) last.after(el); else this.ed.prepend(el); last = el }); this.renumber(); this.applyFold(); if(last){ const x = last.querySelector('.eb-x'); if(x) EsEditor.caretAt(x, 'end') } this.touch() }
  prevEditable(el){ let p = el.previousElementSibling; while(p && (p.classList.contains('fold') || !p.querySelector('.eb-x'))) p = p.previousElementSibling; return p }
  nextEditable(el){ let p = el.nextElementSibling; while(p && (p.classList.contains('fold') || !p.querySelector('.eb-x'))) p = p.nextElementSibling; return p }

  wire(){
    const R = this.root;
    R.addEventListener('input', e => { const x = e.target.closest('.eb-x'); if(!x) return; const el = x.closest('.eb'); this.shortcuts(el, x); this.slash(el, x); this.touch() });
    R.addEventListener('keydown', e => this.key(e));
    R.addEventListener('focusout', () => setTimeout(() => { if(!this.focused()){ this.save().then(() => { if(this.pending && !this.dirty && !this.focused()){ const p = this.pending; this.pending = null; this.setBlocks(p) } }) } }, 30));
    R.addEventListener('paste', e => this.paste(e));
    R.addEventListener('click', e => {
      if(e.target.closest('.es-ed-end') && !this.o.readOnly){ const last = this.ed.lastElementChild; const lx = last && last.querySelector('.eb-x');
        if(last && last.dataset.t === 'p' && lx && !lx.textContent.trim()) EsEditor.caretAt(lx, 'end'); else this.newBlock(last, { id:esId(), t:'p', x:'' }); return }
      const c = e.target.closest('.eb-c'); if(c){ const el = c.closest('.eb'); el.classList.toggle('done', c.checked); if(this.o.onCheck){ this.o.onCheck(el.dataset.id, c.checked) } else this.touch(); return }
      const tg = e.target.closest('.eb-tg'); if(tg){ const id = tg.closest('.eb').dataset.id; this.folded.has(id) ? this.folded.delete(id) : this.folded.add(id); tg.closest('.eb').classList.toggle('closed'); this.applyFold(); return }
      const icb = e.target.closest('.eb-ico'); if(icb && !this.o.readOnly){ const el = icb.closest('.eb'); EsUI.emojiPick(icb, v => { el.dataset.icon = v; icb.textContent = v; this.touch() }); return }
      const h = e.target.closest('.eb-h'); if(h){ this.blockMenu(h.closest('.eb'), h); return }
      const a = e.target.closest('.eb-x a'); if(a && (e.ctrlKey || e.metaKey || this.o.readOnly)){ e.preventDefault(); window.open(a.href, '_blank', 'noopener') }
      const lk = e.target.closest('.eb-link'); if(lk && !this.o.readOnly && e.target.closest('.eb-x')) e.preventDefault();
    });
    /* glisser-déposer des blocs */
    R.addEventListener('dragstart', e => { const h = e.target.closest && e.target.closest('.eb-h'); if(!h) return; this.drag = h.closest('.eb'); this.drag.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try{ e.dataTransfer.setData('text/plain', 'bloc') }catch(er){} });
    R.addEventListener('dragover', e => { if(!this.drag) return; const t = e.target.closest('.eb'); if(!t || t === this.drag) return; e.preventDefault(); R.querySelectorAll('.drop-a,.drop-b').forEach(x => x.classList.remove('drop-a', 'drop-b'));
      const r = t.getBoundingClientRect(); t.classList.add(e.clientY < r.top + r.height / 2 ? 'drop-b' : 'drop-a') });
    R.addEventListener('drop', e => { if(!this.drag) return; e.preventDefault(); const t = R.querySelector('.drop-a,.drop-b'); if(t){ if(t.classList.contains('drop-b')) t.before(this.drag); else t.after(this.drag); this.renumber(); this.applyFold(); this.touch(); this.save() } });
    R.addEventListener('dragend', () => { if(this.drag) this.drag.classList.remove('dragging'); this.drag = null; R.querySelectorAll('.drop-a,.drop-b').forEach(x => x.classList.remove('drop-a', 'drop-b')) });
    /* barre de mise en forme sur sélection */
    R.addEventListener('mouseup', () => setTimeout(() => this.selBar(), 0));
    R.addEventListener('keyup', e => { if(e.shiftKey) this.selBar() });
  }
  key(e){
    const x = e.target.closest && e.target.closest('.eb-x'); if(!x || this.o.readOnly) return; const el = x.closest('.eb'), t = el.dataset.t;
    if(EsUI.slashOpen){ if(['ArrowDown', 'ArrowUp', 'Enter', 'Escape', 'Tab'].includes(e.key)){ e.preventDefault(); EsUI.slashKey(e.key); return } }
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); this.link(); return }
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ e.preventDefault(); this.save(); return }
    if(e.key === 'Enter' && !e.shiftKey && t !== 'code'){
      e.preventDefault();
      if(['ul', 'ol', 'todo', 'toggle', 'quote', 'callout'].includes(t) && !x.textContent.trim() && !x.querySelector('br,img')){ if(+el.dataset.ind){ el.dataset.ind = +el.dataset.ind - 1 || ''; if(!el.dataset.ind) delete el.dataset.ind; el.className = el.className.replace(/\bind\d\b/, '') + (el.dataset.ind ? ' ind' + el.dataset.ind : ''); this.touch(); return } this.setType(el, 'p'); return }
      const s = getSelection(); const r = s.getRangeAt(0); r.deleteContents(); const tail = document.createRange(); tail.setStart(r.startContainer, r.startOffset); tail.setEnd(x, x.childNodes.length);
      const frag = tail.extractContents(); const tmp = document.createElement('div'); tmp.appendChild(frag); const rest = tmp.innerHTML.replace(/^(<br>)+/, '');
      const nt = ['ul', 'ol', 'todo'].includes(t) ? t : 'p', nb = { id:esId(), t:nt, x:rest }; if(el.dataset.ind) nb.ind = +el.dataset.ind;
      if(t === 'toggle'){ nb.ind = (+el.dataset.ind || 0) + 1; nb.t = 'p'; if(this.folded.has(el.dataset.id)){ this.folded.delete(el.dataset.id); el.classList.remove('closed'); this.applyFold() } }
      if(/^h[123]$/.test(t) && !x.textContent.trim()){ this.setType(el, 'p'); return }
      this.newBlock(el, nb); return;
    }
    if(e.key === 'Backspace' && EsEditor.atStart(x) && getSelection().isCollapsed){
      if(t !== 'p'){ e.preventDefault(); this.setType(el, 'p'); return }
      if(+el.dataset.ind){ e.preventDefault(); this.indent(el, -1); return }
      const prev = this.prevEditable(el); if(!prev){ return }
      e.preventDefault(); const px = prev.querySelector('.eb-x'), len = px.textContent.length; px.innerHTML = (px.innerHTML.replace(/<br>$/, '')) + x.innerHTML; el.remove(); EsEditor.caretAt(px, len); this.renumber(); this.touch(); return;
    }
    if(e.key === 'Backspace' && !x.textContent && (el.previousElementSibling || {}).dataset && (el.previousElementSibling.dataset.t === 'divider')){ e.preventDefault(); el.previousElementSibling.remove(); this.touch(); return }
    if(e.key === 'Delete' && EsEditor.atEnd(x)){ const nx = this.nextEditable(el); if(nx){ e.preventDefault(); const nxx = nx.querySelector('.eb-x'), len = x.textContent.length; x.innerHTML += nxx.innerHTML; nx.remove(); EsEditor.caretAt(x, len); this.renumber(); this.touch() } return }
    if(e.key === 'Tab'){ e.preventDefault(); this.indent(el, e.shiftKey ? -1 : 1); return }
    if(e.key === 'ArrowUp' && EsEditor.firstLine(x)){ const p = this.prevEditable(el); if(p){ e.preventDefault(); EsEditor.caretAt(p.querySelector('.eb-x'), 'end') } return }
    if(e.key === 'ArrowDown' && EsEditor.lastLine(x)){ const n = this.nextEditable(el); if(n){ e.preventDefault(); EsEditor.caretAt(n.querySelector('.eb-x'), 'start') } return }
  }
  indent(el, d){ const v = Math.max(0, Math.min(4, (+el.dataset.ind || 0) + d)); if(v) el.dataset.ind = v; else delete el.dataset.ind; el.className = el.className.replace(/\s?\bind\d\b/g, '') + (v ? ' ind' + v : ''); this.renumber(); this.applyFold(); this.touch() }
  shortcuts(el, x){
    if(el.dataset.t !== 'p') { return }
    const txt = x.textContent; const map = [[/^#\s/, 'h1'], [/^##\s/, 'h2'], [/^###\s/, 'h3'], [/^[-*•]\s/, 'ul'], [/^1[.)]\s/, 'ol'], [/^\[\s?\]\s/, 'todo'], [/^\[x\]\s/i, 'todo'], [/^>>\s/, 'toggle'], [/^>\s/, 'quote'], [/^!\s/, 'callout']];
    for(const [re, t] of map){ const m = txt.match(re); if(m){ const rest = x.innerHTML.replace(/&nbsp;/g, ' ').replace(re, ''); x.innerHTML = rest; const nel = this.setType(el, t, t === 'todo' && /x/i.test(m[0]) ? { c:true } : {}); const nx = nel.querySelector('.eb-x'); if(nx) EsEditor.caretAt(nx, 'start'); return } }
    if(txt === '---'){ x.innerHTML = ''; const d = this.setType(el, 'divider'); this.newBlock(d, { id:esId(), t:'p', x:'' }) }
  }
  slash(el, x){
    const txt = x.textContent; if(!/^\/[\p{L}\d ]{0,20}$/u.test(txt)){ if(EsUI.slashOpen) EsUI.slashClose(); return }
    const q = txt.slice(1).toLowerCase();
    EsUI.slashShow(x, q, t => { x.innerHTML = ''; if(t === 'link'){ this.linkBlock(el); return } const nel = this.setType(el, t); if(t === 'divider'){ this.newBlock(nel, { id:esId(), t:'p', x:'' }) } else { const nx = nel.querySelector('.eb-x'); if(nx) EsEditor.caretAt(nx, 'start') } });
  }
  async linkBlock(el){ const url = await esPrompt('Adresse du lien', 'https://'); if(!url){ return } const label = await esPrompt('Nom affiché', url.replace(/^https?:\/\//, '')); const nel = this.setType(el, 'link', { url:EspaceCoreSync.safeHref(/^\w+:/.test(url) ? url : 'https://' + url), x:esc(label || url) }); nel.dataset.url = EspaceCoreSync.safeHref(/^\w+:/.test(url) ? url : 'https://' + url); this.touch(); this.save() }
  paste(e){
    const x = e.target.closest && e.target.closest('.eb-x'); if(!x || this.o.readOnly) return; e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text/plain') || ''; const el = x.closest('.eb');
    if(!/\n/.test(text.trim()) || el.dataset.t === 'code'){ document.execCommand('insertText', false, el.dataset.t === 'code' ? text : text.replace(/\s*\n\s*/g, ' ')); return }
    const blocks = EspaceCoreSync.mdToBlocks(text, esId); if(!blocks.length) return;
    if(!x.textContent.trim() && el.dataset.t === 'p'){ const prev = el.previousElementSibling; el.remove(); this.insertBlocks(prev, blocks) } else this.insertBlocks(el, blocks);
  }
  async link(){ const s = getSelection(); if(!s.rangeCount || s.isCollapsed){ toast('Sélectionnez d’abord le texte à transformer en lien.'); return } const r = s.getRangeAt(0).cloneRange();
    const url = await esPrompt('Adresse du lien', 'https://'); if(!url) return; s.removeAllRanges(); s.addRange(r); document.execCommand('createLink', false, /^\w+:/.test(url) ? url : 'https://' + url); this.touch() }
  colorSel(c){ const s = getSelection(); if(!s.rangeCount || s.isCollapsed) return; const r = s.getRangeAt(0); const frag = r.extractContents();
    frag.querySelectorAll && frag.querySelectorAll('span[class^="c-"]').forEach(sp => sp.replaceWith(...sp.childNodes));
    if(c === 'default'){ r.insertNode(frag) } else { const sp = document.createElement('span'); sp.className = 'c-' + c; sp.appendChild(frag); r.insertNode(sp) } this.touch() }
  selBar(){
    const s = getSelection(); const bar = document.getElementById('esSelBar'); if(bar) bar.remove();
    if(this.o.readOnly || !s.rangeCount || s.isCollapsed) return; const r = s.getRangeAt(0); const x = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement;
    if(!x || !this.root.contains(x) || !x.closest('.eb-x')) return;
    const rect = r.getBoundingClientRect(); const b = document.createElement('div'); b.id = 'esSelBar'; b.className = 'es-selbar';
    b.innerHTML = `<button data-c="bold" title="Gras (Ctrl+B)"><b>B</b></button><button data-c="italic" title="Italique (Ctrl+I)"><i>I</i></button><button data-c="underline" title="Souligné (Ctrl+U)"><u>U</u></button><button data-c="strikeThrough" title="Barré"><s>S</s></button><button data-c="code" title="Code">&lt;/&gt;</button><button data-c="link" title="Lien (Ctrl+K)">${ic('link')}</button><button data-c="color" title="Couleur">A<i class="sw"></i></button>`;
    document.body.appendChild(b); b.style.left = Math.max(8, rect.left + scrollX + rect.width / 2 - b.offsetWidth / 2) + 'px'; b.style.top = (rect.top + scrollY - b.offsetHeight - 8) + 'px';
    b.onmousedown = e => e.preventDefault();
    b.onclick = e => { const k = e.target.closest('[data-c]'); if(!k) return; const c = k.dataset.c;
      if(c === 'link'){ b.remove(); this.link(); return }
      if(c === 'code'){ const r2 = getSelection().getRangeAt(0); const code = document.createElement('code'); code.appendChild(r2.extractContents()); r2.insertNode(code); this.touch(); b.remove(); return }
      if(c === 'color'){ Pop.open(k, `<div class="es-colors">${Object.keys(ES_COLORS).map(k2 => `<button data-k="${k2}" class="c-${k2}" title="${ES_COLORS[k2]}">A</button>`).join('')}</div>`).querySelectorAll('[data-k]').forEach(bb => { bb.onmousedown = ev => ev.preventDefault(); bb.onclick = () => { this.colorSel(bb.dataset.k); Pop.close(); b.remove() } }); return }
      document.execCommand(c); this.touch() };
    const kill = ev => { if(!b.contains(ev.target)){ b.remove(); document.removeEventListener('mousedown', kill) } }; setTimeout(() => document.addEventListener('mousedown', kill), 0);
  }
  blockMenu(el, anchor){
    if(this.o.readOnly) return;
    const id = el.dataset.id;
    const types = ES_TYPES.filter(x => x[0] !== 'link' && x[0] !== 'divider').map(([t, l, , g]) => ({ label:l, icon:g, on:el.dataset.t === t, do:() => this.setType(el, t) }));
    Pop.menu(anchor, [{ title:'Transformer en' }, ...types, '-', { title:'Couleur' },
      { label:'Couleur du texte…', icon:'A', do:() => this.colorMenu(el, anchor, false) }, { label:'Couleur de fond…', icon:'▇', do:() => this.colorMenu(el, anchor, true) }, '-',
      ...(el.dataset.t === 'link' ? [{ label:'Modifier l’adresse', icon:'🔗', do:async () => { const u = await esPrompt('Adresse du lien', el.dataset.url); if(u){ el.dataset.url = EspaceCoreSync.safeHref(/^\w+:/.test(u) ? u : 'https://' + u); el.querySelector('.eb-link').href = el.dataset.url; this.touch() } } }] : []),
      { label:'Insérer un bloc dessous', icon:'+', do:() => this.newBlock(el, { id:esId(), t:'p', x:'' }) },
      { label:'Dupliquer', icon:'⧉', do:() => { const b = this.read().find(x => x.id === id); this.insertBlocks(el, [Object.assign({}, b, { id:esId() })]) } },
      { label:'Monter', icon:'↑', do:() => { const p = el.previousElementSibling; if(p){ p.before(el); this.renumber(); this.applyFold(); this.touch() } } },
      { label:'Descendre', icon:'↓', do:() => { const n = el.nextElementSibling; if(n){ n.after(el); this.renumber(); this.applyFold(); this.touch() } } },
      '-', { label:'Supprimer', icon:'🗑', danger:true, do:() => { const p = this.prevEditable(el); el.remove(); if(!this.ed.querySelector('.eb')) this.newBlock(null, { id:esId(), t:'p', x:'' }); else if(p) EsEditor.caretAt(p.querySelector('.eb-x'), 'end'); this.renumber(); this.touch(); this.save() } }]);
  }
  colorMenu(el, anchor, bg){
    const pop = Pop.open(anchor, `<div class="es-menu"><div class="es-menu-t">${bg ? 'Couleur de fond' : 'Couleur du texte'}</div>${Object.keys(ES_COLORS).map(k => `<button data-k="${k}"><span class="mi ${bg ? 'bgs bc-' + k + '_bg' : 'c-' + k}">${bg ? '' : 'A'}</span><span>${ES_COLORS[k]}</span></button>`).join('')}</div>`);
    pop.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, v = k === 'default' ? '' : (bg ? k + '_bg' : k);
      if(v) el.dataset.col = v; else delete el.dataset.col; el.className = el.className.replace(/\s?bc-[\w]+/g, '') + (v ? ' bc-' + v : ''); Pop.close(); this.touch() });
  }
}
/* version synchrone du cœur (chargée avant l'affichage) */
let EspaceCoreSync = null;

/* =========================================================
   INTERFACE COMMUNE (menu « / », émojis)
   ========================================================= */
const EsUI = {
  slashOpen:false,
  slashShow(anchorEl, q, pick){
    const list = ES_TYPES.filter(([t, l, d]) => !q || l.toLowerCase().includes(q) || t.includes(q) || d.toLowerCase().includes(q));
    if(!list.length){ this.slashClose(); return }
    this.slashPick = pick; this.slashList = list; this.slashI = Math.min(this.slashI || 0, list.length - 1); if(!this.slashOpen) this.slashI = 0;
    const el = Pop.open(anchorEl, `<div class="es-menu es-slash"><div class="es-menu-t">Blocs</div>${list.map(([t, l, d, g], i) => `<button data-t="${t}" class="${i === this.slashI ? 'on' : ''}"><span class="mi">${esc(g)}</span><span>${esc(l)}<small>${esc(d)}</small></span></button>`).join('')}</div>`, { onClose:() => { this.slashOpen = false }, keep:anchorEl });
    this.slashOpen = true;
    el.querySelectorAll('[data-t]').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => { const t = b.dataset.t; this.slashClose(); pick(t) } });
  },
  slashKey(k){
    if(k === 'Escape'){ this.slashClose(); return }
    if(k === 'Enter' || k === 'Tab'){ const t = this.slashList[this.slashI][0], p = this.slashPick; this.slashClose(); p(t); return }
    this.slashI = (this.slashI + (k === 'ArrowDown' ? 1 : -1) + this.slashList.length) % this.slashList.length;
    if(Pop.el) Pop.el.querySelectorAll('[data-t]').forEach((b, i) => { b.classList.toggle('on', i === this.slashI); if(i === this.slashI) b.scrollIntoView({ block:'nearest' }) });
  },
  slashClose(){ this.slashOpen = false; Pop.close() },
  emojiPick(anchor, cb){
    const el = Pop.open(anchor, `<div class="es-emojis"><input class="input" placeholder="Coller un émoji…" maxlength="8">${ES_EMOJIS.map(e => `<button data-e="${e}">${e}</button>`).join('')}<button data-e="" class="none">Aucun</button></div>`);
    el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { Pop.close(); cb(b.dataset.e) });
    const i = el.querySelector('input'); i.onkeydown = e => { if(e.key === 'Enter' && i.value.trim()){ Pop.close(); cb(i.value.trim()) } };
  }
};

/* =========================================================
   ESPACE — état, synchronisation, navigation
   ========================================================= */
const Espace = {
  C:null, sp:{ shared:null, me:null }, users:[], q:{ shared:Promise.resolve(), me:Promise.resolve() },
  folded:{}, open:{}, ed:null, edPage:null,
  label:{ shared:'Espace LEWYS', me:'Mon espace' }, base:{ shared:'#/espace', me:'#/perso' },

  async core(){ if(!this.C){ this.C = await import('./espace-core.mjs'); EspaceCoreSync = this.C } return this.C },
  async load(space, force){
    await this.core();
    const cur = this.sp[space];
    const r = await Remote.req('GET', '/espace/' + space + (cur && !force ? '?v=' + cur.v : ''));
    if(r.same) return false;
    this.sp[space] = { v:r.v, pages:r.pages }; if(r.users) this.users = r.users; return true;
  },
  /* modification : appliquée tout de suite à l'écran, puis confirmée par le serveur */
  op(space, ops, o = {}){
    const sp = this.sp[space];
    if(sp && !o.noLocal){ try{ this.C.applyOps(sp, JSON.parse(JSON.stringify(ops)), { u:ME.id, n:ME.name, now:Date.now(), admin:isAdmin(), owner:space === 'me', users:this.users }) }catch(e){ toast(e.message); return Promise.reject(e) } }
    const run = async () => {
      try{ const r = await Remote.req('POST', '/espace/' + space + '/op', Object.assign({ ops }, o.via ? { via:o.via } : {}));
        const s = this.sp[space]; if(s){ Object.keys(r.pages).forEach(id => { if(r.pages[id]) s.pages[id] = r.pages[id]; else delete s.pages[id] }); s.v = r.v } return r }
      catch(e){ toast(e.message || 'Enregistrement impossible'); await this.load(space, true).catch(() => {}); if(!o.quiet) this.rerender(); throw e }
    };
    const p = this.q[space].then(run, run); this.q[space] = p.catch(() => {}); return p;
  },
  page(space, id){ const s = this.sp[space]; return s && s.pages[id] && !s.pages[id].del ? s.pages[id] : null },
  kids(space, id){ return this.C.children(this.sp[space], id) },
  path(space, id){ const out = []; let p = this.page(space, id); while(p){ out.unshift(p); p = p.parent ? this.page(space, p.parent) : null } return out },
  href(space, id, row){ return this.base[space] + (id ? '/' + encodeURIComponent(id) : '') + (row ? '/' + encodeURIComponent(row) : '') },
  userName(id){ const u = (DB.users || []).find(x => x.id === id) || this.users.find(x => x.id === id); return u ? u.name : '' },
  defaultPage(space){ return space === 'shared' ? 'home' : 'accueil' },

  /* ----- menu latéral du Hub ----- */
  sideLinks(link, hash){
    const sub = space => { if(!this.sp[space] || !hash.startsWith(this.base[space])) return ''; const cur = decodeURIComponent((hash.split('/')[2] || ''));
      return this.kids(space, null).filter(p => p.id !== this.defaultPage(space)).slice(0, 12).map(p => `<a class="side-link side-sub es-sub ${this.path(space, cur).some(x => x.id === p.id) ? 'on' : ''}" href="${this.href(space, p.id)}"><i class="es-sub-i">${esc(p.icon || '•')}</i><span>${esc(p.title || 'Sans titre')}</span></a>`).join('') };
    return link('#/espace', 'book', 'LEWYS') + sub('shared') + link('#/perso', 'board', 'Mon espace') + sub('me');
  },

  /* ----- routeur ----- */
  async route(space, parts){
    const id = decodeURIComponent(parts[0] || ''), row = decodeURIComponent(parts[1] || '');
    if(!Remote.on){ Shell.head('Espace', this.label[space], ''); document.getElementById('pageSlot').innerHTML = `<main class="wrap mod"><section class="card pad"><p class="quiet">L’espace partagé et les pages personnelles sont disponibles une fois le Hub en ligne.</p></section></main>`; return }
    const same = this.cur && this.cur.space === space && this.cur.id === (id || this.defaultPage(space));
    this.cur = { space, id:id || this.defaultPage(space), row };
    if(!this.sp[space]){ Shell.head(space === 'shared' ? 'Espace partagé · toute l’équipe' : 'Espace privé · visible par vous seul', this.label[space], '');
      document.getElementById('pageSlot').innerHTML = `<main class="wrap mod"><section class="card pad"><span class="dots"><i></i><i></i><i></i></span> Chargement de l’espace…</section></main>`;
      try{ await this.load(space) }catch(e){ document.getElementById('pageSlot').innerHTML = `<main class="wrap mod"><section class="card pad"><p class="note">${esc(e.message)}</p></section></main>`; return }
      if(!location.hash.startsWith(this.base[space])) return; Shell.refresh() }
    else if(!same) this.load(space).then(ch => { if(ch) this.rerender() }).catch(() => {});
    if(same && document.getElementById('esPage')){ EsDb.peekSync(); return }
    this.render();
    this.startPoll();
  },
  startPoll(){
    clearInterval(this._poll);
    this._poll = setInterval(async () => {
      const h = location.hash; const space = h.startsWith('#/espace') ? 'shared' : h.startsWith('#/perso') ? 'me' : null;
      if(!space){ clearInterval(this._poll); return } if(document.hidden) return;
      try{ if(await this.load(space)) this.remoteUpdate() }catch(e){}
    }, 12000);
  },
  /* changements des collègues : on rafraîchit sans perdre ce qui est en cours de saisie */
  remoteUpdate(){
    const { space, id } = this.cur; const p = this.page(space, id);
    if(!p){ this.render(); return }
    this.renderTree(); Shell.refresh();
    if(this.ed && this.edPage === id){ this.ed.remote(p.blocks) }
    if(document.activeElement && document.activeElement.closest && document.activeElement.closest('#esPage input,#esPage textarea,#esPage [contenteditable="true"],.es-peek')) return;
    this.renderHeadMeta(); if(p.kind !== 'doc' && p.kind !== 'folder') this.renderBody(true);
    EsDb.peekSync(true);
  },
  rerender(){ if(this.cur && (location.hash.startsWith('#/espace') || location.hash.startsWith('#/perso'))) this.render() },

  /* ----- affichage d'une page ----- */
  render(){
    const { space, id } = this.cur; const sp = this.sp[space];
    let p = this.page(space, id);
    if(!p){ const any = sp.pages[id]; if(any && any.del){ this.renderTrashed(any); return } location.replace(this.href(space, this.defaultPage(space))); return }
    if(this.ed) this.ed.save(); this.ed = null; this.edPage = null;
    Shell.head(space === 'shared' ? 'Espace partagé · visible par toute l’équipe' : 'Espace privé · visible par vous seul', this.label[space], '',
      `<button class="btn white sm" id="esSearch" title="Rechercher (Ctrl+K)">${ic('search')} Rechercher</button><button class="btn outline-w sm" id="esHistAll">${ic('history')} Historique</button>`);
    document.title = (p.title || 'Sans titre') + ' · ' + this.label[space] + ' · Lewys Hub';
    const collapsed = UStore.get('esTreeOff', innerWidth < 860);
    document.getElementById('pageSlot').innerHTML = `<main class="wrap mod es-main"><div class="es-shell ${collapsed ? 'tree-off' : ''}">
      <aside class="es-tree card" id="esTree"></aside>
      <section class="es-page card" id="esPage"><div class="es-top" id="esTop"></div><div id="esHead"></div><div id="esBody"></div></section></div></main>`;
    document.getElementById('esSearch').onclick = () => this.search();
    document.getElementById('esHistAll').onclick = () => this.history(space, null);
    this.renderTree(); this.renderHead(); this.renderBody();
    EsDb.peekSync();
  },
  renderTrashed(p){
    Shell.head('Corbeille', p.title || 'Sans titre', 'Cette page a été mise à la corbeille par ' + (p.del.n || 'quelqu’un') + ' le ' + fmtDT(p.del.at) + '.');
    document.getElementById('pageSlot').innerHTML = `<main class="wrap mod"><section class="card pad"><p class="quiet">Vous pouvez la restaurer : elle reprendra sa place avec ses sous-pages.</p><button class="btn" id="esRest">${ic('undo')} Restaurer la page</button> <a class="btn ghost" href="${this.href(this.cur.space)}">Retour</a></section></main>`;
    document.getElementById('esRest').onclick = () => this.op(this.cur.space, [{ op:'page.restore', id:p.id }]).then(() => this.render());
  },

  /* ----- arborescence ----- */
  renderTree(){
    const el = document.getElementById('esTree'); if(!el) return; const { space, id } = this.cur;
    const open = this.open[space] = this.open[space] || new Set(UStore.get('esOpen_' + space, []));
    this.path(space, id).forEach(p => open.add(p.id));
    const item = (p, depth) => { const kids = this.kids(space, p.id); const isOpen = open.has(p.id);
      return `<div class="es-ti ${p.id === id ? 'on' : ''}" style="--d:${depth}" data-id="${esc(p.id)}">
        <button class="es-tw ${kids.length ? '' : 'leaf'} ${isOpen ? 'open' : ''}" data-tw="${esc(p.id)}" tabindex="-1">${ic('chev')}</button>
        <a href="${this.href(space, p.id)}"><i>${esc(p.icon || (p.kind === 'db' ? '▦' : '📄'))}</i><span>${esc(p.title || 'Sans titre')}</span></a>
        <button class="es-ta" data-add="${esc(p.id)}" title="Ajouter une sous-page">${ic('plus')}</button><button class="es-ta" data-more="${esc(p.id)}" title="Plus d’actions">${ic('dots')}</button></div>
        ${isOpen ? kids.map(k => item(k, depth + 1)).join('') : ''}` };
    const trash = Object.values(this.sp[space].pages).filter(p => p.del && !(p.parent && this.sp[space].pages[p.parent] && this.sp[space].pages[p.parent].del)).length;
    el.innerHTML = `<div class="es-tree-h"><span class="eyebrow">${space === 'shared' ? 'LEWYS · partagé' : 'Mes pages · privé'}</span><button class="es-ta" id="esTreeOff" title="Masquer le menu">${ic('side')}</button></div>
      <div class="es-tree-l">${this.kids(space, null).map(p => item(p, 0)).join('')}</div>
      <div class="es-tree-f"><button id="esNewRoot">${ic('plus')} Nouvelle page</button><button id="esTrash">${ic('trash')} Corbeille${trash ? ` <em>${trash}</em>` : ''}</button>
      <a href="${space === 'shared' ? '#/perso' : '#/espace'}">${ic(space === 'shared' ? 'board' : 'book')} ${space === 'shared' ? 'Mon espace (privé)' : 'Espace LEWYS (partagé)'}</a></div>`;
    const save = () => UStore.set('esOpen_' + space, [...open].slice(-200));
    el.querySelectorAll('[data-tw]').forEach(b => b.onclick = e => { e.preventDefault(); const i = b.dataset.tw; open.has(i) ? open.delete(i) : open.add(i); save(); this.renderTree() });
    el.querySelectorAll('[data-add]').forEach(b => b.onclick = e => { e.preventDefault(); this.newPageMenu(b, b.dataset.add) });
    el.querySelectorAll('[data-more]').forEach(b => b.onclick = e => { e.preventDefault(); this.pageMenu(b, b.dataset.more) });
    document.getElementById('esNewRoot').onclick = e => this.newPageMenu(e.currentTarget, null);
    document.getElementById('esTrash').onclick = () => this.trash();
    document.getElementById('esTreeOff').onclick = () => { UStore.set('esTreeOff', true); document.querySelector('.es-shell').classList.add('tree-off'); this.renderHead() };
  },

  /* ----- en-tête de page ----- */
  renderHead(){
    const { space, id } = this.cur, p = this.page(space, id), el = document.getElementById('esHead'), top = document.getElementById('esTop'); if(!el || !p) return;
    const crumbs = this.path(space, id);
    top.innerHTML = `${document.querySelector('.es-shell.tree-off') ? `<button class="es-ta" id="esTreeOn" title="Afficher le menu">${ic('side')}</button>` : ''}
      <nav class="es-crumbs"><a href="${this.href(space)}">${esc(this.label[space])}</a>${crumbs.filter(c => c.id !== this.defaultPage(space)).map(c => `<span>/</span><a href="${this.href(space, c.id)}">${esc(c.icon || '')} ${esc(c.title || 'Sans titre')}</a>`).join('')}</nav>
      <div class="es-top-a"><span id="esMeta" class="es-meta"></span>
      ${['doc', 'folder', 'months', 'home', 'onboarding'].includes(p.kind) ? `<button class="es-tb" id="esCopy" title="Copier le texte de la page">${ic('copy')}<span>Copier</span></button>` : ''}
      <button class="es-tb" id="esHist" title="Historique de cette page">${ic('history')}<span>Historique</span></button><button class="es-tb" id="esMore" title="Plus d’actions">${ic('dots')}</button></div>`;
    el.innerHTML = `<div class="es-ph"><button class="es-icon" id="esIcon" title="Changer l’icône">${esc(p.icon || '📄')}</button>
      <h1 class="es-title" id="esTitle" contenteditable="true" spellcheck="true" data-ph="Sans titre">${esc(p.title)}</h1></div>`;
    this.renderHeadMeta();
    const t = document.getElementById('esTitle');
    t.onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); t.blur(); const f = document.querySelector('#esBody .eb-x'); if(f) EsEditor.caretAt(f, 'start') } };
    t.onblur = () => { const v = t.textContent.replace(/\s+/g, ' ').trim(); if(v !== p.title) this.op(space, [{ op:'page.set', id, title:v }]).then(() => { this.renderTree(); this.renderHeadMeta(); Shell.refresh() }) };
    document.getElementById('esIcon').onclick = e => EsUI.emojiPick(e.currentTarget, v => this.op(space, [{ op:'page.set', id, icon:v }]).then(() => { this.renderHead(); this.renderTree() }));
    document.getElementById('esHist').onclick = () => this.history(space, id);
    document.getElementById('esMore').onclick = e => this.pageMenu(e.currentTarget, id);
    const cp = document.getElementById('esCopy'); if(cp) cp.onclick = () => this.copyPage(p);
    const on = document.getElementById('esTreeOn'); if(on) on.onclick = () => { UStore.set('esTreeOff', false); document.querySelector('.es-shell').classList.remove('tree-off'); this.renderHead() };
  },
  renderHeadMeta(){ const { space, id } = this.cur, p = this.page(space, id), m = document.getElementById('esMeta'); if(!m || !p) return;
    m.innerHTML = p.ua ? `Modifié par <b>${esc(p.ubn || '—')}</b> · ${esc(fmtDT(p.ua))}` : ''; m.title = p.ca ? 'Créé par ' + (p.cbn || '—') + ' le ' + fmtDT(p.ca) : '' },
  copyPage(p){ const txt = this.C.blocksToText(p.blocks).replace(/^\[ \] $/gm, '');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Texte copié : remplacez les [crochets] avant d’envoyer.'), () => { openModal(`<h2>Texte de la page</h2><textarea class="input" style="height:320px;margin-top:12px">${esc(txt)}</textarea><div class="actions"><button class="btn" onclick="closeModal()">Fermer</button></div>`) }) },

  /* ----- corps de page selon son type ----- */
  renderBody(keep){
    const { space, id } = this.cur, p = this.page(space, id), el = document.getElementById('esBody'); if(!el || !p) return;
    if(keep && this.ed && this.ed.focused()) return;
    const desc = `<div id="esDesc" class="es-desc"></div>`;
    if(p.kind === 'home') el.innerHTML = desc + `<div id="esDash"></div>`;
    else if(p.kind === 'months') el.innerHTML = desc + `<div id="esMonths"></div>`;
    else if(p.kind === 'onboarding') el.innerHTML = desc + `<div id="esOb"></div>`;
    else if(p.kind === 'db') el.innerHTML = desc + `<div id="esDb"></div>`;
    else el.innerHTML = desc + `<div id="esKids"></div>`;
    if(!(keep && this.ed && this.edPage === id)) this.mountEditor(document.getElementById('esDesc'), space, p);
    else { document.getElementById('esDesc').replaceWith(this.ed.root); }
    if(p.kind === 'home') this.renderDash(space, p);
    else if(p.kind === 'months') this.renderMonths(space, p);
    else if(p.kind === 'onboarding') this.renderOnboarding(space, p);
    else if(p.kind === 'db') EsDb.mount(document.getElementById('esDb'), space, p);
    else this.renderKids(space, p);
  },
  mountEditor(root, space, p, row){
    const id = p.id;
    const ed = new EsEditor(root, { blocks:row ? (row.blocks || []) : p.blocks, folded:this.folded[id] = this.folded[id] || new Set(),
      onPatch:async d => { await this.op(space, [Object.assign({ op:'blocks.patch', id }, row ? { row:row.id } : {}, d)], { quiet:true }); const q = this.page(space, id); this.renderHeadMeta();
        return row ? ((q.db.rows.find(r => r.id === row.id) || {}).blocks || []) : q.blocks },
      onCheck:(bid, c) => this.op(space, [Object.assign({ op:'blocks.check', id, block:bid, c }, row ? { row:row.id } : {})]).then(() => { const q = this.page(space, id); const list = row ? ((q.db.rows.find(r => r.id === row.id) || {}).blocks || []) : q.blocks;
        const b = list.find(x => x.id === bid); const el = root.querySelector(`.eb[data-id="${CSS.escape(bid)}"]`); if(el && b){ const m = el.querySelector('.eb-m'); if(m) m.remove(); if(b.c && b.cb) el.insertAdjacentHTML('beforeend', `<span class="eb-m" title="Coché par ${esc(b.cb)} le ${esc(fmtDT(b.ca))}">${ic('check')} ${esc(firstName(b.cb))} · ${esc(fmtShort(b.ca))}</span>`) } this.renderHeadMeta(); if(this.onCheckHook) this.onCheckHook() }) });
    if(!row){ this.ed = ed; this.edPage = id }
    return ed;
  },

  /* ----- sous-pages en cartes ----- */
  renderKids(space, p){
    const el = document.getElementById('esKids'); if(!el) return; const kids = this.kids(space, p.id);
    el.innerHTML = `<div class="es-kids-h"><h3>${kids.length ? 'Pages' : ''}</h3><button class="btn ghost sm" id="esAddKid">${ic('plus')} Ajouter une page</button></div>
      <div class="es-cards">${kids.map(k => this.card(space, k)).join('')}</div>`;
    document.getElementById('esAddKid').onclick = e => this.newPageMenu(e.currentTarget, p.id);
  },
  card(space, k){ const n = this.kids(space, k.id).length, pr = this.progress(k);
    return `<a class="es-card" href="${this.href(space, k.id)}"><i>${esc(k.icon || (k.kind === 'db' ? '▦' : '📄'))}</i><b>${esc(k.title || 'Sans titre')}</b>
      <small>${k.kind === 'db' ? (k.db.rows.length + ' ligne' + (k.db.rows.length > 1 ? 's' : '')) : n ? n + ' page' + (n > 1 ? 's' : '') : pr.total ? pr.done + '/' + pr.total + ' fait' + (pr.done > 1 ? 's' : '') : ''}${k.ua ? ' · ' + esc(firstName(k.ubn || '')) + ', ' + esc(fmtShort(k.ua)) : ''}</small>${pr.total && !(k.meta && k.meta.tpl) ? `<span class="es-bar"><i style="width:${Math.round(pr.done / pr.total * 100)}%"></i></span>` : ''}</a>` },
  progress(p){ const t = (p.blocks || []).filter(b => b.t === 'todo' && (b.x || '').replace(/<[^>]+>/g, '').trim()); return { total:t.length, done:t.filter(b => b.c).length } },

  /* ----- nouvelle page ----- */
  newPageMenu(anchor, parent){
    const { space } = this.cur;
    Pop.menu(anchor, [{ title:'Nouvelle page' + (parent ? ' dans « ' + ((this.page(space, parent) || {}).title || '') + ' »' : '') },
      { label:'Page', icon:ic('page'), hint:'texte, cases, listes', do:() => this.create(space, parent, 'doc') },
      { label:'Tableau', icon:ic('table'), hint:'lignes & colonnes', do:() => this.create(space, parent, 'table') },
      { label:'Kanban', icon:ic('board'), hint:'cartes par colonne', do:() => this.create(space, parent, 'board') },
      { label:'Organisation semaine', icon:'💻', hint:'modèle Lundi → Vendredi', do:() => this.create(space, parent, 'week') }]);
  },
  async create(space, parent, kind, extra = {}){
    const sib = this.kids(space, parent); const id = esId();
    const page = Object.assign({ id, parent, title:'', icon:'', kind:'doc', order:(sib.length ? sib[sib.length - 1].order : 0) + 1000, blocks:[] }, extra);
    if(kind === 'table' || kind === 'board' || kind === 'week'){
      page.kind = 'db';
      if(kind === 'week'){ page.db = EsDb.weekDb(); page.icon = '💻'; page.title = 'Organisation semaine' }
      else { const g = esId(); page.db = { cols:[{ id:'title', name:'Nom', type:'title', w:280 }, { id:g, name:'Statut', type:'status', opts:[{ id:esId(), name:'À faire', color:'gray' }, { id:esId(), name:'En cours', color:'blue' }, { id:esId(), name:'Fait', color:'green' }] }, { id:esId(), name:'Échéance', type:'date' }],
        rows:[], views:kind === 'board' ? [{ id:esId(), name:'Kanban', type:'board', group:g }, { id:esId(), name:'Tableau', type:'table' }] : [{ id:esId(), name:'Tableau', type:'table' }, { id:esId(), name:'Kanban', type:'board', group:g }] }; page.icon = kind === 'board' ? '🗂️' : '▦' }
    }
    await this.op(space, [{ op:'page.add', page }]);
    if(parent){ (this.open[space] = this.open[space] || new Set()).add(parent) }
    location.hash = this.href(space, id);
    setTimeout(() => { const t = document.getElementById('esTitle'); if(t && !t.textContent.trim()){ t.focus() } }, 120);
    return id;
  },
  pageMenu(anchor, id){
    const { space } = this.cur, p = this.page(space, id); if(!p) return; const fixed = p.meta && p.meta.fixed;
    const kids = this.kids(space, p.parent), i = kids.findIndex(k => k.id === id);
    Pop.menu(anchor, [{ title:p.title || 'Sans titre' },
      { label:'Ouvrir', icon:'↗', do:() => location.hash = this.href(space, id) },
      { label:'Renommer', icon:'✎', do:async () => { const v = await esPrompt('Nom de la page', p.title); if(v !== null) this.op(space, [{ op:'page.set', id, title:v }]).then(() => this.rerender()) } },
      { label:'Ajouter une sous-page', icon:'+', do:() => this.newPageMenu(anchor, id) },
      { label:'Dupliquer', icon:'⧉', do:() => this.duplicate(space, id) },
      { label:'Monter', icon:'↑', do:() => { if(i > 0) this.op(space, [{ op:'page.set', id, order:(kids[i - 1].order - (i > 1 ? (kids[i - 1].order - kids[i - 2].order) / 2 : 1)) }]).then(() => this.renderTree()) } },
      { label:'Descendre', icon:'↓', do:() => { if(i < kids.length - 1) this.op(space, [{ op:'page.set', id, order:(i < kids.length - 2 ? (kids[i + 1].order + kids[i + 2].order) / 2 : kids[i + 1].order + 1000) }]).then(() => this.renderTree()) } },
      { label:'Déplacer vers…', icon:'⇄', do:() => this.moveTo(space, id) },
      { label:'Historique', icon:'🕒', do:() => this.history(space, id) },
      '-', { label:fixed && !isAdmin() ? 'Rubrique fixe (non supprimable)' : 'Mettre à la corbeille', icon:'🗑', danger:!fixed || isAdmin(), do:async () => {
        if(fixed && !isAdmin()) return; if(!(await esConfirm('Mettre « ' + (p.title || 'Sans titre') + ' » et ses sous-pages à la corbeille ?', 'Mettre à la corbeille', true))) return;
        await this.op(space, [{ op:'page.del', id }]); if(this.cur.id === id || this.path(space, this.cur.id).length === 0) location.hash = this.href(space, p.parent || ''); else this.renderTree() } }]);
  },
  async duplicate(space, id){
    const sp = this.sp[space], ops = [], map = {};
    const copy = (pid, parent, top) => { const p = sp.pages[pid]; if(!p || p.del) return; const nid = esId(); map[pid] = nid; const c = JSON.parse(JSON.stringify(p));
      Object.assign(c, { id:nid, parent, title:top ? (p.title || 'Sans titre') + ' (copie)' : p.title, order:p.order + (top ? 1 : 0) });
      delete c.del; delete c.ca; delete c.cb; delete c.ua; delete c.ub; delete c.cbn; delete c.ubn; if(c.meta){ delete c.meta.fixed }
      c.blocks = (c.blocks || []).map(b => Object.assign(b, { id:esId() })); ops.push({ op:'page.add', page:c }); this.C.children(sp, pid).forEach(k => copy(k.id, nid, false)) };
    copy(id, sp.pages[id].parent, true); await this.op(space, ops); location.hash = this.href(space, map[id]);
  },
  moveTo(space, id){
    const all = Object.values(this.sp[space].pages).filter(p => !p.del && p.id !== id && !this.C.descendants(this.sp[space], id).includes(p.id));
    const label = p => this.path(space, p.id).map(x => x.title || 'Sans titre').join(' / ');
    openModal(`<h2 style="font-size:19px">Déplacer vers…</h2><input class="input" id="esMvQ" placeholder="Filtrer" style="margin:12px 0"><div class="es-mv" id="esMvL"></div><div class="actions"><button class="btn ghost" onclick="closeModal()">Annuler</button></div>`);
    const draw = q => { document.getElementById('esMvL').innerHTML = `<button data-to="">${ic('home')} Racine de l’espace</button>` + all.filter(p => !q || label(p).toLowerCase().includes(q)).sort((a, b) => label(a).localeCompare(label(b), 'fr')).map(p => `<button data-to="${esc(p.id)}">${esc(p.icon || '📄')} ${esc(label(p))}</button>`).join('');
      document.querySelectorAll('#esMvL [data-to]').forEach(b => b.onclick = () => { closeModal(); this.op(space, [{ op:'page.set', id, parent:b.dataset.to || null, order:Date.now() }]).then(() => this.rerender()) }) };
    draw(''); document.getElementById('esMvQ').oninput = e => draw(e.target.value.toLowerCase());
  },
  trash(){
    const { space } = this.cur; const sp = this.sp[space];
    const list = Object.values(sp.pages).filter(p => p.del && !(p.parent && sp.pages[p.parent] && sp.pages[p.parent].del)).sort((a, b) => b.del.at - a.del.at);
    const canPurge = space === 'me' || isAdmin();
    openModal(`<h2 style="font-size:20px">Corbeille</h2><p class="note">Les pages supprimées restent ici tant qu’elles ne sont pas supprimées définitivement${space === 'shared' ? ' (par l’administrateur)' : ''}.</p>
      <div class="es-trash">${list.map(p => `<div><span>${esc(p.icon || '📄')} <b>${esc(p.title || 'Sans titre')}</b><small>par ${esc(p.del.n || '—')} · ${esc(fmtDT(p.del.at))}</small></span><button class="btn ghost sm" data-r="${esc(p.id)}">Restaurer</button>${canPurge ? `<button class="btn danger sm" data-x="${esc(p.id)}">Supprimer</button>` : ''}</div>`).join('') || '<p class="quiet">La corbeille est vide.</p>'}</div>
      <div class="actions"><button class="btn ghost" onclick="closeModal()">Fermer</button></div>`);
    document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => this.op(space, [{ op:'page.restore', id:b.dataset.r }]).then(() => { this.trash(); this.renderTree() }));
    document.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { if(!(await esConfirm('Supprimer définitivement cette page ? Cette action est irréversible.', 'Supprimer', true))) return this.trash(); this.op(space, [{ op:'page.purge', id:b.dataset.x }]).then(() => this.trash()) });
  },

  /* ----- historique ----- */
  async history(space, pageId){
    const p = pageId ? this.page(space, pageId) : null, isDoc = p && p.kind !== 'db';
    const d = document.createElement('div'); d.className = 'es-drawer'; d.innerHTML = `<div class="es-drawer-in"><div class="es-dh"><div><div class="eyebrow">Historique</div><h3>${p ? esc(p.title || 'Sans titre') : 'Tout l’espace ' + esc(this.label[space])}</h3></div><button class="es-ta" data-x>${ic('x')}</button></div>
      ${isDoc ? `<div class="es-dtabs"><button class="tab on" data-tab="j">Modifications</button><button class="tab" data-tab="v">Versions</button></div>` : ''}<div class="es-dbody" id="esHistB"><span class="dots"><i></i><i></i><i></i></span></div></div>`;
    document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('open'));
    const close = () => { d.classList.remove('open'); setTimeout(() => d.remove(), 200) };
    d.querySelector('[data-x]').onclick = close; d.onmousedown = e => { if(e.target === d) close() };
    const verbs = { create:'a créé la page', rename:'a renommé', edit:'a modifié', check:'a coché', uncheck:'a décoché', delete:'a mis à la corbeille', restore:'a restauré', purge:'a supprimé définitivement', move:'a déplacé', cell:'a modifié', 'row-add':'a ajouté la ligne', 'row-del':'a supprimé la ligne', schema:'a modifié la structure', 'restore-version':'a restauré une version', seed:'' };
    const journal = async () => { const b = d.querySelector('#esHistB'); try{
      const r = await Remote.req('GET', '/espace/' + space + '/hist?limit=300' + (pageId ? '&page=' + encodeURIComponent(pageId) : ''));
      let day = ''; b.innerHTML = r.entries.map(e => { const dd = new Date(e.at).toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long', year:'numeric' }); const head = dd !== day ? `<div class="es-hday">${esc(dd)}</div>` : ''; day = dd;
        const pg = !pageId && e.p ? ` <a href="${this.href(space, e.p)}">${esc(e.pt || 'Sans titre')}</a>` : '';
        return head + `<div class="es-he"><span class="mini-av">${esc(initials(e.n))}</span><div><b>${esc(e.n)}</b> ${esc(verbs[e.a] || e.a)}${pg}${e.d ? ` <span class="es-hd">${esc(e.d)}</span>` : ''}${e.k > 1 ? ` <span class="es-hd">(${e.k} enregistrements)</span>` : ''}<small>${esc(new Date(e.at).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' }))}</small></div></div>` }).join('') || '<p class="quiet">Aucune modification enregistrée pour le moment.</p>';
      b.querySelectorAll('a').forEach(a => a.onclick = close) }catch(e){ b.innerHTML = `<p class="note">${esc(e.message)}</p>` } };
    const versions = async () => { const b = d.querySelector('#esHistB'); b.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; try{
      const r = await Remote.req('GET', '/espace/' + space + '/ver?page=' + encodeURIComponent(pageId));
      b.innerHTML = `<p class="note">Avant chaque nouvelle série de modifications, l’état précédent de la page est gardé (30 dernières versions).</p>` + (r.versions.map((v, i) => `<div class="es-ver"><div><b>${esc(fmtDT(v.at))}</b><small>par ${esc(v.n)} · ${v.blocks.length} bloc${v.blocks.length > 1 ? 's' : ''}</small></div><button class="btn ghost sm" data-see="${i}">Voir</button><button class="btn sm" data-res="${i}">Restaurer</button></div>`).join('') || '<p class="quiet">Pas encore de version antérieure.</p>');
      b.querySelectorAll('[data-see]').forEach(x => x.onclick = () => { const v = r.versions[+x.dataset.see]; openModal(`<button class="modal-x" onclick="closeModal()">${ic('x')}</button><div class="eyebrow">Version du ${esc(fmtDT(v.at))} · ${esc(v.n)}</div><h2>${esc(v.title || '')}</h2><div id="esVerView" class="es-verview"></div>`); document.querySelector('#modalSlot .modal').classList.add('wide'); new EsEditor(document.getElementById('esVerView'), { blocks:v.blocks, readOnly:true }) });
      b.querySelectorAll('[data-res]').forEach(x => x.onclick = async () => { const v = r.versions[+x.dataset.res]; if(!(await esConfirm('Remplacer le contenu actuel par la version du ' + fmtDT(v.at) + ' ? (le contenu actuel restera disponible dans les versions)', 'Restaurer'))) return;
        if(this.ed && this.edPage === pageId){ await this.ed.save() } await this.op(space, [{ op:'blocks.replace', id:pageId, blocks:v.blocks, restore:fmtDT(v.at) }]); close(); this.render(); toast('Version restaurée') });
    }catch(e){ b.innerHTML = `<p class="note">${esc(e.message)}</p>` } };
    d.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { d.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === t)); t.dataset.tab === 'v' ? versions() : journal() });
    journal();
  },

  /* ----- recherche ----- */
  async search(){
    await Promise.all(['shared', 'me'].map(s => this.sp[s] ? null : this.load(s).catch(() => {})));
    openModal(`<div class="es-search"><input class="input" id="esQ" placeholder="Rechercher une page, un hôtel, un contact, un texte…" autocomplete="off"><div id="esQR" class="es-qr"></div></div>`);
    document.querySelector('#modalSlot .modal').classList.add('wide');
    const q = document.getElementById('esQ'); q.focus();
    const run = () => { const v = q.value.trim().toLowerCase(); const out = [];
      if(v.length >= 2) ['shared', 'me'].forEach(space => { const sp = this.sp[space]; if(!sp) return;
        Object.values(sp.pages).filter(p => !p.del).forEach(p => { const title = (p.title || '').toLowerCase(), txt = this.C.blocksToText(p.blocks).toLowerCase();
          if(title.includes(v) || txt.includes(v)){ const i = txt.indexOf(v); out.push({ space, href:this.href(space, p.id), icon:p.icon, t:p.title || 'Sans titre', path:this.path(space, p.id).slice(0, -1).map(x => x.title).join(' / '), ex:i >= 0 ? txt.slice(Math.max(0, i - 40), i + 80) : '', score:title.includes(v) ? 0 : 1 }) }
          if(p.db) p.db.rows.forEach(r => { const vals = p.db.cols.map(c => this.C.cellText(c, r.v[c.id], this.users)).join(' · ') + ' ' + Object.entries(r.v.__dist || {}).map(([o, x]) => [o, x.c, x.n].filter(Boolean).join(' ')).join(' · '), t = this.C.rowTitle(p.db, r), body = this.C.blocksToText(r.blocks || []);
            const hay = (vals + ' ' + body).toLowerCase(); if(hay.includes(v)){ const i = hay.indexOf(v); out.push({ space, href:this.href(space, p.id, r.id), icon:p.icon, t, path:(p.title || ''), ex:hay.slice(Math.max(0, i - 40), i + 80), score:t.toLowerCase().includes(v) ? 0 : 2 }) } }) }) });
      out.sort((a, b) => a.score - b.score);
      document.getElementById('esQR').innerHTML = v.length < 2 ? '<p class="quiet">Tapez au moins deux lettres.</p>' : out.slice(0, 40).map(o => `<a href="${o.href}"><i>${esc(o.icon || '📄')}</i><span><b>${esc(o.t)}</b><small>${o.space === 'me' ? '🔒 ' : ''}${esc(o.path)}${o.ex ? ' — …' + esc(o.ex) + '…' : ''}</small></span></a>`).join('') || '<p class="quiet">Aucun résultat.</p>';
      document.querySelectorAll('#esQR a').forEach(a => a.onclick = () => closeModal()) };
    q.oninput = run; q.onkeydown = e => { if(e.key === 'Enter'){ const a = document.querySelector('#esQR a'); if(a){ closeModal(); location.hash = a.getAttribute('href') } } };
  },

  /* =========================================================
     ACCUEIL (tableau de bord)
     ========================================================= */
  currentMonth(space){ const ms = this.kids(space, 'mois').filter(p => p.meta && p.meta.month).sort((a, b) => b.meta.month.localeCompare(a.meta.month)); const k = new Date().toISOString().slice(0, 7);
    return ms.find(p => p.meta.month === k) || ms[0] || null },
  renderDash(space, home){
    const el = document.getElementById('esDash'); if(!el) return;
    if(space === 'me'){ this.renderMyHome(el); return }
    const month = this.currentMonth(space), hotels = this.page(space, 'hotels');
    const open = month ? month.blocks.filter(b => b.t === 'todo' && !b.c && (b.x || '').replace(/<[^>]+>/g, '').trim()) : [], pr = month ? this.progress(month) : { total:0, done:0 };
    // rubrique de chaque case : dernier titre de niveau 2 au-dessus
    const sect = {}; if(month){ let h = ''; month.blocks.forEach(b => { if(b.t === 'h2') h = b.x.replace(/<[^>]+>/g, ''); if(b.t === 'todo') sect[b.id] = h }) }
    const obs = this.kids(space, 'onboarding').filter(p => p.meta && p.meta.ob).map(p => Object.assign({ p }, this.progress(p))).filter(o => !o.total || o.done < o.total);
    const st = {}; if(hotels){ const c = hotels.db.cols.find(x => x.id === 'c_statut'); hotels.db.rows.forEach(r => { const n = c ? this.C.optName(c, r.v.c_statut) || 'Sans statut' : ''; st[n] = (st[n] || 0) + 1 }) }
    const sections = [['📌 Quotidien', ['mois', 'onboarding']], ['🏨 Infos hôtels', ['hotels']], ['📄 Templates', ['templates']], ['📚 Ressources', ['ressources']], ['🗂️ Administratif', ['admin']], ['🎨 Marketing', ['marketing']]];
    const tops = this.kids(space, null).filter(p => p.id !== 'home' && !sections.some(s => s[1].includes(p.id)));
    el.innerHTML = `<div class="es-dash">
      <section class="es-dcard es-month">${month ? `<div class="es-dc-h"><div><div class="eyebrow">Infos du mois</div><h3>${esc(month.icon || '')} ${esc(month.title)}</h3></div><a class="btn ghost sm" href="${this.href(space, month.id)}">Ouvrir le mois</a></div>
        <div class="es-prog"><span class="es-bar big"><i style="width:${pr.total ? Math.round(pr.done / pr.total * 100) : 0}%"></i></span><b>${pr.done}/${pr.total}</b> fait${pr.done > 1 ? 's' : ''}</div>
        <div class="es-openl">${open.slice(0, 9).map(b => `<label class="es-oi"><input type="checkbox" data-chk="${esc(b.id)}"><span>${b.x}<small>${esc(sect[b.id] || '')}</small></span></label>`).join('') || '<p class="quiet">Tout est fait pour ce mois-ci. 🎉</p>'}${open.length > 9 ? `<a class="es-more" href="${this.href(space, month.id)}">+ ${open.length - 9} autre${open.length - 9 > 1 ? 's' : ''} point${open.length - 9 > 1 ? 's' : ''}</a>` : ''}</div>`
        : `<p class="quiet">Aucun mois créé. <a href="${this.href(space, 'mois')}">Créer le mois</a></p>`}</section>
      <section class="es-dcard"><div class="es-dc-h"><div><div class="eyebrow">Onboardings en cours</div><h3>${obs.length} en cours</h3></div><a class="btn ghost sm" href="${this.href(space, 'onboarding')}">Onboarding</a></div>
        ${obs.slice(0, 6).map(o => `<a class="es-obl" href="${this.href(space, o.p.id)}"><span>${esc(o.p.meta.hotel || o.p.title)}<small>${esc((o.p.meta.tpls || []).join(' + '))}</small></span><span class="es-bar"><i style="width:${o.total ? Math.round(o.done / o.total * 100) : 0}%"></i></span><em>${o.done}/${o.total}</em></a>`).join('') || '<p class="quiet">Aucun onboarding en cours.</p>'}
        <div class="es-dc-h" style="margin-top:18px"><div><div class="eyebrow">Portefeuille</div><h3>${hotels ? hotels.db.rows.length : 0} hôtels</h3></div><a class="btn ghost sm" href="${this.href(space, 'hotels')}">Fiches & distribution</a></div>
        <div class="es-stats">${Object.keys(st).map(k => `<span>${esc(k)} <b>${st[k]}</b></span>`).join('')}</div></section>
      <section class="es-dcard es-recent"><div class="es-dc-h"><div><div class="eyebrow">Activité de l’équipe</div><h3>Dernières modifications</h3></div><button class="btn ghost sm" id="esAllHist">Tout voir</button></div><div id="esRecent"><span class="dots"><i></i><i></i><i></i></span></div></section>
    </div>
    <div class="es-sections">${sections.map(([t, ids]) => `<section class="es-sec"><h4>${esc(t)}</h4>${ids.map(id => this.page(space, id)).filter(Boolean).map(p => `<a class="es-sec-top" href="${this.href(space, p.id)}">${esc(p.icon || '')} ${esc(p.title)}</a>` + this.kids(space, p.id).filter(k => !(k.meta && (k.meta.ob))).slice(0, 8).map(k => `<a href="${this.href(space, k.id)}">${esc(k.icon || '📄')} ${esc(k.title || 'Sans titre')}</a>`).join('')).join('')}</section>`).join('')}
      ${tops.length ? `<section class="es-sec"><h4>➕ Autres pages</h4>${tops.map(p => `<a class="es-sec-top" href="${this.href(space, p.id)}">${esc(p.icon || '📄')} ${esc(p.title || 'Sans titre')}</a>`).join('')}</section>` : ''}</div>`;
    el.querySelectorAll('[data-chk]').forEach(c => c.onchange = () => this.op(space, [{ op:'blocks.check', id:month.id, block:c.dataset.chk, c:c.checked }]).then(() => this.renderDash(space, home)));
    document.getElementById('esAllHist').onclick = () => this.history(space, null);
    Remote.req('GET', '/espace/' + space + '/hist?limit=12').then(r => { const box = document.getElementById('esRecent'); if(!box) return;
      const verbs = { create:'a créé', rename:'a renommé', edit:'a modifié', check:'a coché', uncheck:'a décoché', delete:'a supprimé', restore:'a restauré', move:'a déplacé', cell:'a modifié', 'row-add':'a ajouté', 'row-del':'a supprimé', schema:'a modifié', 'restore-version':'a restauré', purge:'a supprimé', seed:'' };
      box.innerHTML = r.entries.map(e => `<a class="es-re" href="${e.p ? this.href(space, e.p) : '#'}"><span class="mini-av">${esc(initials(e.n))}</span><span><b>${esc(firstName(e.n))}</b> ${esc(verbs[e.a] || '')} <i>${esc(e.pt || '')}</i>${e.d ? `<small>${esc(e.d)}</small>` : ''}</span><time>${esc(timeAgo(e.at))}</time></a>`).join('') || '<p class="quiet">Rien pour le moment.</p>' }).catch(() => {});
  },
  renderMyHome(el){
    const space = 'me', pages = this.kids(space, null).filter(p => p.id !== 'accueil');
    const boards = Object.values(this.sp.me.pages).filter(p => !p.del && p.kind === 'db');
    let todo = []; boards.forEach(b => { const day = ['lun', 'mar', 'mer', 'jeu', 'ven'][new Date().getDay() - 1]; const c = b.db.cols.find(x => x.id === 'c_jour'), e = b.db.cols.find(x => x.id === 'c_etat');
      if(c && day) b.db.rows.filter(r => r.v.c_jour === day && !(e && r.v.c_etat === 'done')).forEach(r => todo.push({ b, r })) });
    el.innerHTML = `<div class="es-dash two">
      <section class="es-dcard"><div class="es-dc-h"><div><div class="eyebrow">Aujourd’hui</div><h3>${esc(new Date().toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' }))}</h3></div></div>
        ${todo.map(({ b, r }) => `<a class="es-obl" href="${this.href(space, b.id, r.id)}"><span>${esc(this.C.rowTitle(b.db, r))}<small>${esc(b.title)}</small></span></a>`).join('') || '<p class="quiet">Rien de prévu dans la colonne du jour de vos tableaux « Organisation semaine ».</p>'}</section>
      <section class="es-dcard"><div class="es-dc-h"><div><div class="eyebrow">Créer</div><h3>Nouvelle page privée</h3></div></div>
        <div class="es-new"><button data-k="week">💻<b>Organisation semaine</b><small>Kanban Lundi → Vendredi, Notes, Follow-up</small></button><button data-k="board">🗂️<b>Kanban</b><small>Colonnes à votre main</small></button><button data-k="table">▦<b>Tableau</b><small>Lignes et colonnes</small></button><button data-k="doc">📄<b>Page</b><small>Notes, cases à cocher</small></button></div></section></div>
      <div class="es-kids-h"><h3>Mes pages</h3></div><div class="es-cards">${pages.map(k => this.card(space, k)).join('') || '<p class="quiet">Aucune page pour le moment.</p>'}</div>`;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => this.create(space, null, b.dataset.k));
  },

  /* =========================================================
     INFOS DU MOIS
     ========================================================= */
  renderMonths(space, p){
    const el = document.getElementById('esMonths'); if(!el) return;
    const months = this.kids(space, p.id).filter(k => k.meta && k.meta.month).sort((a, b) => b.meta.month.localeCompare(a.meta.month));
    const tpl = this.kids(space, p.id).find(k => k.meta && k.meta.tpl);
    const sel = this._month && this.page(space, this._month) ? this.page(space, this._month) : this.currentMonth(space);
    el.innerHTML = `<div class="es-mtabs">${months.map(m => { const pr = this.progress(m); return `<button class="es-mt ${sel && sel.id === m.id ? 'on' : ''}" data-m="${esc(m.id)}">${esc(m.icon || '')} ${esc(m.title)}<small>${pr.done}/${pr.total}</small></button>` }).join('')}
      <button class="es-mt add" id="esNewMonth">${ic('plus')} Nouveau mois</button>${tpl ? `<a class="es-mt tpl" href="${this.href(space, tpl.id)}" title="Modifier le modèle utilisé pour chaque nouveau mois">🧩 Modèle</a>` : ''}</div>
      ${sel ? `<div class="es-msel"><div class="es-dc-h"><div><h2>${esc(sel.icon || '')} ${esc(sel.title)}</h2><div class="es-prog" id="esMProg"></div></div><a class="btn ghost sm" href="${this.href(space, sel.id)}">Ouvrir en pleine page</a></div><div id="esMEd"></div></div>` : '<p class="quiet">Créez le premier mois.</p>'}`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { this._month = b.dataset.m; this.renderMonths(space, p) });
    document.getElementById('esNewMonth').onclick = () => this.newMonth(space, p, months, tpl);
    if(sel){ const prog = () => { const q = this.page(space, sel.id), pr = this.progress(q); const x = document.getElementById('esMProg'); if(x) x.innerHTML = `<span class="es-bar big"><i style="width:${pr.total ? Math.round(pr.done / pr.total * 100) : 0}%"></i></span><b>${pr.done}/${pr.total}</b> fait${pr.done > 1 ? 's' : ''}` };
      const ed = this.mountEditor(document.getElementById('esMEd'), space, sel); this.monthEd = ed; this.onCheckHook = prog; prog() }
  },
  async newMonth(space, parent, months, tpl){
    const last = months[0] ? months[0].meta.month : new Date().toISOString().slice(0, 7); let [y, m] = last.split('-').map(Number); m++; if(m > 12){ m = 1; y++ }
    const key = y + '-' + String(m).padStart(2, '0'); if(months.some(x => x.meta.month === key)) return toast('Ce mois existe déjà.');
    const icons = ['❄️', '💝', '🌱', '🌸', '🌼', '☀️', '🏖️', '🌻', '🍂', '🎃', '🍁', '🎄'];
    const blocks = (tpl ? tpl.blocks : []).filter(b => !(b.t === 'todo' && !(b.x || '').trim())).map(b => { const c = Object.assign({}, b, { id:esId() }); delete c.c; delete c.cb; delete c.ca; return c });
    const id = esId(); await this.op(space, [{ op:'page.add', page:{ id, parent:parent.id, title:MONTHS_FR[m - 1] + ' ' + y, icon:icons[m - 1], kind:'doc', order:-y * 100 - m, meta:{ month:key }, blocks } }]);
    this._month = id; this.renderMonths(space, parent);
  },

  /* =========================================================
     ONBOARDING
     ========================================================= */
  renderOnboarding(space, p){
    const el = document.getElementById('esOb'); if(!el) return;
    const kids = this.kids(space, p.id), tpls = kids.filter(k => k.meta && k.meta.tpl), obs = kids.filter(k => k.meta && k.meta.ob).map(k => Object.assign({ k }, this.progress(k)));
    const running = obs.filter(o => !o.total || o.done < o.total), done = obs.filter(o => o.total && o.done >= o.total);
    const row = o => `<a class="es-obrow" href="${this.href(space, o.k.id)}"><i>${esc(o.k.icon || '🏨')}</i><span><b>${esc(o.k.meta.hotel || o.k.title)}</b><small>${esc((o.k.meta.tpls || []).join(' + '))}${o.k.meta.owner ? ' · ' + esc(this.userName(o.k.meta.owner) || '') : ''}${o.k.meta.start ? ' · depuis le ' + esc(o.k.meta.start.split('-').reverse().join('/')) : ''}</small></span>
      <span class="es-bar"><i style="width:${o.total ? Math.round(o.done / o.total * 100) : 0}%"></i></span><em>${o.done}/${o.total}</em><small class="es-obby">${o.k.ua ? esc(firstName(o.k.ubn || '')) + ' · ' + esc(fmtShort(o.k.ua)) : ''}</small></a>`;
    el.innerHTML = `<div class="es-ob-actions"><button class="btn" id="esObGo">${ic('rocket')} Lancer un onboarding</button><button class="btn ghost" id="esObTpl">${ic('plus')} Nouveau modèle</button></div>
      <h3 class="es-h3">En cours <span class="count">${running.length}</span></h3><div class="es-oblist">${running.map(row).join('') || '<p class="quiet">Aucun onboarding en cours.</p>'}</div>
      ${done.length ? `<h3 class="es-h3">Terminés <span class="count">${done.length}</span></h3><div class="es-oblist">${done.map(row).join('')}</div>` : ''}
      <h3 class="es-h3">Modèles <small class="quiet">— cliquez pour les modifier (ajouter, supprimer, réordonner les tâches)</small></h3>
      <div class="es-cards">${tpls.map(t => this.card(space, t).replace(/<small>[^<]*<\/small>/, `<small>${t.blocks.filter(b => b.t === 'todo').length} tâches · modèle</small>`)).join('')}</div>`;
    document.getElementById('esObGo').onclick = () => this.launchOb(space, p, tpls);
    document.getElementById('esObTpl').onclick = () => this.create(space, p.id, 'doc', { title:'Nouveau modèle', icon:'🧩', meta:{ tpl:true }, blocks:[{ id:esId(), t:'h2', x:'Étape 1' }, { id:esId(), t:'todo', x:'' }] });
  },
  launchOb(space, p, tpls){
    const hotels = this.page(space, 'hotels'); const names = hotels ? hotels.db.rows.map(r => this.C.rowTitle(hotels.db, r)).sort((a, b) => a.localeCompare(b, 'fr')) : [];
    openModal(`<div class="eyebrow">Onboarding</div><h2>Lancer un onboarding</h2>
      <label class="lbl">Hôtel</label><input class="input" id="obH" list="obHl" placeholder="Choisir ou saisir un nouvel hôtel"><datalist id="obHl">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <label class="lbl">Listes de tâches à copier</label><div class="es-obt">${tpls.map((t, i) => `<label><input type="checkbox" value="${esc(t.id)}" ${i === 0 ? 'checked' : ''}> ${esc(t.icon || '')} ${esc(t.title)} <small>(${t.blocks.filter(b => b.t === 'todo').length} tâches)</small></label>`).join('')}</div>
      <div class="row2"><div><label class="lbl">Responsable</label><select class="input" id="obO">${(DB.users || []).map(u => `<option value="${esc(u.id)}" ${u.id === ME.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select></div>
      <div><label class="lbl">Début</label><input class="input" type="date" id="obD" value="${new Date().toISOString().slice(0, 10)}"></div></div>
      <div class="err" id="obE"></div><div class="actions"><button class="btn ghost" onclick="closeModal()">Annuler</button><button class="btn" id="obGo">Lancer</button></div>`);
    document.getElementById('obGo').onclick = async () => {
      const h = document.getElementById('obH').value.trim(), sel = [...document.querySelectorAll('.es-obt input:checked')].map(i => this.page(space, i.value)).filter(Boolean);
      if(!h) return document.getElementById('obE').textContent = 'Indiquez l’hôtel.'; if(!sel.length) return document.getElementById('obE').textContent = 'Choisissez au moins une liste.';
      const blocks = []; sel.forEach(t => { if(sel.length > 1) blocks.push({ id:esId(), t:'h1', x:esc(t.title) }); t.blocks.forEach(b => { const c = Object.assign({}, b, { id:esId() }); delete c.c; delete c.cb; delete c.ca; blocks.push(c) }) });
      const id = esId(); closeModal();
      await this.op(space, [{ op:'page.add', page:{ id, parent:p.id, title:h + ' — ' + sel.map(t => t.title).join(' + '), icon:sel[0].icon || '🏨', kind:'doc', order:Date.now(), meta:{ ob:true, hotel:h, tpls:sel.map(t => t.title), owner:document.getElementById('obO') ? document.getElementById('obO').value : ME.id, start:document.getElementById('obD') ? document.getElementById('obD').value : '' }, blocks } }]);
      toast('Onboarding lancé : la liste est visible par toute l’équipe.'); location.hash = this.href(space, id);
    };
  }
};

/* =========================================================
   MIRA : lecture de l'Espace et remplissage des fiches hôtels
   ========================================================= */
Mira.TOOLS.push(
  { name:'espace_rechercher', description:'Recherche dans l’Espace du Hub (pages partagées LEWYS : infos du mois, fiches hôtels, onboarding, templates de mails, ressources, contacts OTAs ; et pages privées de l’utilisateur). Renvoie les pages et fiches correspondantes avec leur identifiant.', input_schema:{ type:'object', properties:{ requete:{ type:'string' } }, required:['requete'] } },
  { name:'espace_lire', description:'Lit une page de l’Espace (par identifiant ou titre) ou la fiche complète d’un hôtel (infos, statut de chaque distributeur, packages, notes).', input_schema:{ type:'object', properties:{ page:{ type:'string', description:'Identifiant ou titre de la page' }, hotel:{ type:'string', description:'Nom de l’hôtel pour lire sa fiche' } } } },
  { name:'espace_fiche_hotel', description:'Remplit ou met à jour la fiche d’un hôtel dans l’Espace LEWYS (partagé avec toute l’équipe, modification signée « Mira (pour l’utilisateur) » dans l’historique). À utiliser UNIQUEMENT quand l’utilisateur demande de remplir / mettre à jour une fiche hôtel. Champs possibles : Statut, Responsable RM, Groupe, Chambres, Adresse, PMS, Écosystème / CM, Taxe de séjour, Propriétaire, Contacts, Extras, USP, MKG, Paiement Expedia, Paiement Booking, Code. Distribution : statut parmi Connecté, Connecté (HC), En cours, À relancer, Pas encore démarché, Non connecté, Pas possible, Refusé, Terminé.', input_schema:{ type:'object', properties:{
    hotel:{ type:'string' }, creer:{ type:'boolean', description:'true pour créer la fiche si l’hôtel n’existe pas' },
    champs:{ type:'object', description:'Nom du champ → valeur (texte ; pour Responsable RM et USP, plusieurs valeurs séparées par des virgules)', additionalProperties:{ type:'string' } },
    distribution:{ type:'array', items:{ type:'object', properties:{ distributeur:{ type:'string' }, statut:{ type:'string' }, notes:{ type:'string' }, contact:{ type:'string' }, relance:{ type:'string', description:'AAAA-MM-JJ' } }, required:['distributeur'] } },
    note:{ type:'string', description:'Texte à ajouter dans les notes de la fiche' } }, required:['hotel'] } },
  { name:'espace_infos_mois', description:'Ajoute un point à cocher dans « Infos du mois » de l’Espace LEWYS (visible par toute l’équipe), dans la rubrique indiquée. Uniquement si l’utilisateur le demande.', input_schema:{ type:'object', properties:{ texte:{ type:'string' }, rubrique:{ type:'string', enum:['Onboardings', 'Switch', 'Budgets', 'Points importants', 'Fin de mois'] } }, required:['texte'] } }
);
Object.assign(Mira.LABELS, { espace_rechercher:'Recherche dans l’Espace…', espace_lire:'Lecture de l’Espace…', espace_fiche_hotel:'Mise à jour de la fiche hôtel…', espace_infos_mois:'Ajout dans les infos du mois…' });
(function(){
  const exec0 = Mira.exec;
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const ensure = async () => { await Espace.core(); if(!Espace.sp.shared) await Espace.load('shared'); if(!Espace.sp.me) await Espace.load('me').catch(() => {}) };
  const findHotel = name => { const h = Espace.page('shared', 'hotels'); if(!h) return {}; const n = norm(name);
    const rows = h.db.rows.map(r => ({ r, t:norm(Espace.C.rowTitle(h.db, r)) }));
    const hit = rows.find(x => x.t === n) || rows.find(x => x.t.includes(n) || n.includes(x.t)) || (n.split(' ').some(w => w.length > 3) ? rows.find(x => n.split(' ').filter(w => w.length > 3).every(w => x.t.includes(w))) : null);
    return { h, r:hit && hit.r } };
  const fiche = (h, r) => { const C = Espace.C, o = { hotel:C.rowTitle(h.db, r), id:r.id, lien:location.origin + location.pathname + Espace.href('shared', 'hotels', r.id) };
    h.db.cols.forEach(c => { const v = C.cellText(c, r.v[c.id], Espace.users); if(v && c.type !== 'title') o[c.name] = v });
    const d = r.v.__dist || {}; o.distribution = (h.db.otas || Object.keys(d)).filter(k => d[k]).map(k => Object.assign({ distributeur:k, statut:d[k].s || 'Non renseigné' }, d[k].n ? { notes:d[k].n } : {}, d[k].c ? { contact:d[k].c } : {}, d[k].r ? { relance:d[k].r } : {}));
    if(r.v.__pk && r.v.__pk.length) o.packages = r.v.__pk; if(r.blocks && r.blocks.length) o.notes = C.blocksToText(r.blocks); return o };
  Mira.exec = async (name, a) => {
    if(!/^espace_/.test(name)) return exec0(name, a);
    if(!Remote.on) return 'L’Espace n’est disponible qu’une fois le Hub en ligne.';
    await ensure(); const C = Espace.C;
    if(name === 'espace_rechercher'){ const q = norm(a.requete); const out = [];
      ['shared', 'me'].forEach(space => { const sp = Espace.sp[space]; if(!sp) return; Object.values(sp.pages).filter(p => !p.del).forEach(p => {
        const txt = norm(p.title + ' ' + C.blocksToText(p.blocks)); if(q.split(' ').every(w => txt.includes(w))) out.push({ id:p.id, titre:p.title, espace:space === 'shared' ? 'LEWYS (partagé)' : 'privé', extrait:C.blocksToText(p.blocks).slice(0, 300) });
        if(p.db) p.db.rows.forEach(r => { const vals = norm(p.db.cols.map(c => C.cellText(c, r.v[c.id], Espace.users)).join(' ') + ' ' + C.blocksToText(r.blocks || []) + ' ' + Object.keys(r.v.__dist || {}).join(' '));
          if(q.split(' ').every(w => vals.includes(w))) out.push({ id:p.id + '/' + r.id, titre:C.rowTitle(p.db, r), base:p.title, espace:space === 'shared' ? 'LEWYS (partagé)' : 'privé' }) }) }) });
      return out.slice(0, 25).length ? out.slice(0, 25) : 'Aucun résultat dans l’Espace.' }
    if(name === 'espace_lire'){
      if(a.hotel){ const { h, r } = findHotel(a.hotel); return r ? fiche(h, r) : 'Hôtel introuvable dans les fiches. Hôtels existants : ' + (h ? h.db.rows.map(x => C.rowTitle(h.db, x)).join(', ') : '') }
      const key = String(a.page || ''); let found = null, space = 'shared';
      for(const s of ['shared', 'me']){ const sp = Espace.sp[s]; if(!sp) continue; const [pid, rid] = key.split('/'); const p = sp.pages[pid] && !sp.pages[pid].del ? sp.pages[pid] : Object.values(sp.pages).find(x => !x.del && norm(x.title) === norm(key)) || Object.values(sp.pages).find(x => !x.del && norm(x.title).includes(norm(key)));
        if(p){ found = { p, rid }; space = s; break } }
      if(!found) return 'Page introuvable.'; const { p, rid } = found;
      if(rid && p.db){ const r = p.db.rows.find(x => x.id === rid); if(!r) return 'Ligne introuvable.'; return p.db.special === 'hotels' ? fiche(p, r) : Object.assign({ titre:C.rowTitle(p.db, r) }, Object.fromEntries(p.db.cols.map(c => [c.name, C.cellText(c, r.v[c.id], Espace.users)]).filter(x => x[1])), r.blocks && r.blocks.length ? { notes:C.blocksToText(r.blocks) } : {}) }
      const o = { titre:p.title, espace:space === 'shared' ? 'LEWYS (partagé)' : 'privé', modifie:p.ua ? 'par ' + p.ubn + ' le ' + fmtDT(p.ua) : '', texte:C.blocksToText(p.blocks), sous_pages:Espace.kids(space, p.id).map(k => ({ id:k.id, titre:k.title })) };
      if(p.db) o.lignes = p.db.rows.slice(0, 200).map(r => Object.fromEntries(p.db.cols.map(c => [c.name, C.cellText(c, r.v[c.id], Espace.users)]).filter(x => x[1])));
      return o;
    }
    if(name === 'espace_fiche_hotel'){
      let { h, r } = findHotel(a.hotel); if(!h) return 'La base des hôtels est introuvable.';
      const ops = [], done = [];
      if(!r){ if(!a.creer) return 'Hôtel « ' + a.hotel + ' » introuvable. Demandez à l’utilisateur s’il faut créer une nouvelle fiche (creer=true), ou corrigez le nom. Hôtels existants : ' + h.db.rows.map(x => C.rowTitle(h.db, x)).join(', ');
        r = { id:esId(), v:{ title:String(a.hotel).trim() } }; ops.push({ op:'row.add', id:'hotels', row:r }); done.push('fiche créée') }
      const cols = JSON.parse(JSON.stringify(h.db.cols)); let colsChanged = false;
      const optFor = (c, name) => { const n = norm(name); let o = (c.opts || []).find(x => norm(x.name) === n) || (c.opts || []).find(x => norm(x.name).includes(n) && n.length > 2);
        if(!o){ o = { id:esId(), name:String(name).trim().slice(0, 120), color:'default' }; c.opts.push(o); colsChanged = true } return o.id };
      const sets = [];
      Object.keys(a.champs || {}).forEach(k => { const c = cols.find(x => norm(x.name) === norm(k)) || cols.find(x => norm(x.name).includes(norm(k)) || norm(k).includes(norm(x.name)));
        if(!c){ done.push('champ inconnu ignoré : ' + k); return } let v = a.champs[k];
        if(c.type === 'select' || c.type === 'status') v = String(v || '').trim() ? optFor(c, v) : '';
        else if(c.type === 'multi') v = String(v || '').split(/[,;/]+/).map(x => x.trim()).filter(Boolean).map(x => optFor(c, x));
        else if(c.type === 'number') v = parseFloat(String(v).replace(',', '.'));
        sets.push({ op:'row.set', id:'hotels', row:r.id, key:c.id, value:v }); done.push(c.name) });
      if(colsChanged) ops.push({ op:'db.cols', id:'hotels', cols });
      ops.push(...sets);
      const DIST = C.DIST.map(d => d.name);
      (a.distribution || []).forEach(d => { const ota = (h.db.otas || []).find(o => norm(o) === norm(d.distributeur)) || (h.db.otas || []).find(o => norm(o).includes(norm(d.distributeur)) || norm(d.distributeur).includes(norm(o))) || String(d.distributeur).trim();
        if(d.statut){ const st = DIST.find(s => norm(s) === norm(d.statut)) || DIST.find(s => norm(s).startsWith(norm(d.statut))); if(st) ops.push({ op:'row.set', id:'hotels', row:r.id, key:'__dist/' + ota + '/s', value:st }) }
        if(d.notes) ops.push({ op:'row.set', id:'hotels', row:r.id, key:'__dist/' + ota + '/n', value:d.notes });
        if(d.contact) ops.push({ op:'row.set', id:'hotels', row:r.id, key:'__dist/' + ota + '/c', value:d.contact });
        if(d.relance) ops.push({ op:'row.set', id:'hotels', row:r.id, key:'__dist/' + ota + '/r', value:d.relance });
        if(!(h.db.otas || []).includes(ota)) ops.push({ op:'db.otas', id:'hotels', otas:[...(h.db.otas || []), ota] });
        done.push('distribution ' + ota) });
      if(a.note){ const nb = C.mdToBlocks(a.note, esId); ops.push({ op:'blocks.patch', id:'hotels', row:r.id, set:nb, order:[...((r.blocks || []).map(b => b.id)), ...nb.map(b => b.id)] }); done.push('notes') }
      if(!ops.length) return 'Aucune modification demandée.';
      await Espace.op('shared', ops, { via:'mira' }); if(location.hash.startsWith('#/espace')) Espace.rerender();
      return { ok:true, hotel:C.rowTitle(h.db, Espace.page('shared', 'hotels').db.rows.find(x => x.id === r.id) || r), mis_a_jour:done, lien:location.origin + location.pathname + Espace.href('shared', 'hotels', r.id), note:'Modification visible par toute l’équipe et inscrite à l’historique.' };
    }
    if(name === 'espace_infos_mois'){
      const m = Espace.currentMonth('shared'); if(!m) return 'Aucun mois dans « Infos du mois ».';
      const key = norm(a.rubrique || 'Points importants'); let idx = m.blocks.findIndex(b => b.t === 'h2' && norm(b.x).includes(key.split(' ')[0]));
      let end = m.blocks.length; if(idx >= 0){ end = m.blocks.findIndex((b, i) => i > idx && b.t === 'h2'); if(end < 0) end = m.blocks.length }
      const nb = { id:esId(), t:'todo', x:Espace.C.mdInline(a.texte) }; const order = m.blocks.map(b => b.id); order.splice(end, 0, nb.id);
      await Espace.op('shared', [{ op:'blocks.patch', id:m.id, set:[nb], order }], { via:'mira' }); if(location.hash.startsWith('#/espace')) Espace.rerender();
      return 'Ajouté dans « ' + m.title + ' »' + (idx >= 0 ? ', rubrique ' + Espace.C.htmlToText(m.blocks[idx].x) : '') + '.';
    }
    return 'Outil inconnu.';
  };
})();
