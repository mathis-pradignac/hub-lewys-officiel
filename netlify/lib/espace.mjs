/* =========================================================
   LEWYS HUB — serveur de l'Espace (pages, bases, historique)
   - espace partagé « LEWYS » : visible et modifiable par toute l'équipe
   - espace personnel : visible uniquement par son propriétaire
   Chaque modification est appliquée ici (référence) et inscrite au journal
   avec le nom de la personne et la date.
   ========================================================= */
import { applyOps, emptySpace, EspaceError } from '../../public/espace-core.mjs';
import { seedShared, seedPersonal } from './seed-espace.mjs';

const MAX_BYTES = 4.5e6;            // garde-fou : taille d'un espace
const HIST_MAX = { shared:4000, me:1500 };   // par mois
const VER_MAX = 30;
const SESSION = 10 * 60e3;          // modifications d'une même personne regroupées sur 10 minutes

export function espaceApi({ getv, update, json, HttpError, isAdmin, hub }){
  const key = (space, me) => space === 'shared' ? 'espace/shared' : 'espace/u/' + me.id;
  /* journal découpé par mois : chaque enregistrement ne relit que le mois en cours */
  const ym = (t = Date.now()) => new Date(t).toISOString().slice(0, 7);
  const prevYm = k => { let [y, m] = k.split('-').map(Number); m--; if(!m){ m = 12; y-- } return y + '-' + String(m).padStart(2, '0') };
  const hkey = (space, me, k = ym()) => (space === 'shared' ? 'espace/hist/shared/' : 'espace/hist/u/' + me.id + '/') + k;
  const vkey = (space, me, id) => (space === 'shared' ? 'espace/ver/shared/' : 'espace/ver/u/' + me.id + '/') + id;
  const users = async () => (await hub()).users.map(u => ({ id:u.id, name:u.name }));

  async function appendHist(space, me, entries){
    if(!entries.length) return;
    await update(hkey(space, me), list => {
      for(const e of entries){
        const last = list[list.length - 1];
        // plusieurs enregistrements successifs d'une même page par la même personne : une seule ligne
        if(last && e.a === 'edit' && last.a === 'edit' && last.p === e.p && last.u === e.u && e.at - last.at < SESSION){ last.at = e.at; last.k = (last.k || 1) + 1; if(e.d) last.d = e.d; continue }
        list.push(e);
      }
      if(list.length > HIST_MAX[space]) list.splice(0, list.length - HIST_MAX[space]);
      return list;
    }, []);
  }

  async function load(space, me){
    const k = key(space, me), cur = await getv(k);
    if(cur && cur.pages) return cur;
    let made = null;
    const sp = await update(k, c => {
      if(c && c.pages){ made = null; return undefined }
      const s = emptySpace(), pages = space === 'shared' ? seedShared() : seedPersonal(me);
      const r = applyOps(s, pages.map(p => ({ op:'page.add', page:p })), { u:'import', n:space === 'shared' ? 'Import Notion' : me.name, now:Date.now(), admin:true, owner:true });
      made = r; s.created = Date.now(); return s;
    }, null);
    if(made) await appendHist(space, me, [{ at:Date.now(), u:'import', n:space === 'shared' ? 'Import Notion' : me.name, p:'', pt:'', a:'seed', d:space === 'shared' ? 'Espace créé à partir de Notion (LEWYS - Général, Support technique)' : 'Espace personnel créé (modèle Organisation semaine)' }]);
    return sp;
  }

  async function op(space, me, inc){
    const via = inc.via === 'mira' ? 'mira' : '';
    const ctx = { u:me.id, n:via ? 'Mira (pour ' + me.name + ')' : me.name, admin:isAdmin(me), owner:space === 'me', users:await users() };
    await load(space, me);
    let res = null, pre = {};
    const sp = await update(key(space, me), cur => {
      pre = {}; ctx.now = Date.now();
      (inc.ops || []).forEach(o => { if(o && (o.op === 'blocks.patch' || o.op === 'blocks.replace') && !o.row && cur.pages[o.id] && !pre[o.id]){
        const p = cur.pages[o.id]; pre[o.id] = { blocks:p.blocks, ua:p.ua || 0, ub:p.ub || '', ubn:p.ubn || '', title:p.title } } });
      try{ res = applyOps(cur, inc.ops, ctx) }catch(e){ if(e instanceof EspaceError) throw new HttpError(400, e.message); throw e }
      if(!res.changed.length) return undefined;
      if(JSON.stringify(cur).length > MAX_BYTES) throw new HttpError(413, 'Espace trop volumineux : supprimez des pages de la corbeille.');
      return cur;
    }, null);
    if(res && res.hist.length) await appendHist(space, me, res.hist).catch(() => {});
    /* versions des pages (pour revenir en arrière) : l'état précédent est gardé au début de chaque nouvelle série de modifications */
    for(const id of Object.keys(pre)){
      const p = pre[id], now = Date.now();
      if(p.ub === me.id && now - p.ua < SESSION) continue;
      await update(vkey(space, me, id), list => {
        const last = list[list.length - 1]; if(last && last.at >= p.ua) return undefined;
        list.push({ at:p.ua || now, n:p.ubn || '—', title:p.title, blocks:p.blocks });
        if(list.length > VER_MAX) list.splice(0, list.length - VER_MAX); return list;
      }, []).catch(() => {});
    }
    const pages = {}; (res ? res.changed : []).forEach(id => { pages[id] = sp.pages[id] || null });
    return { v:sp.v, pages };
  }

  return async function route(me, parts, m, url, body){
    const space = parts[1], sub = parts[2];
    if(!['shared', 'me'].includes(space)) throw new HttpError(404, 'Espace inconnu.');
    if(!sub && m === 'GET'){
      const sp = await load(space, me), v = url.searchParams.get('v');
      if(v !== null && String(sp.v) === v) return json({ same:true, v:sp.v });
      return json({ v:sp.v, pages:sp.pages, users:await users() });
    }
    if(sub === 'op' && m === 'POST') return json(await op(space, me, await body()));
    if(sub === 'hist' && m === 'GET'){
      const page = url.searchParams.get('page'), lim = Math.min(500, +url.searchParams.get('limit') || 150);
      const out = []; let k = ym();
      for(let i = 0; i < 12 && out.length < lim; i++, k = prevYm(k)){
        let list = await getv(hkey(space, me, k), []); if(page) list = list.filter(e => e.p === page);
        out.push(...list.slice().reverse());
      }
      return json({ entries:out.slice(0, lim) });
    }
    if(sub === 'ver' && m === 'GET'){
      const id = String(url.searchParams.get('page') || ''); if(!/^[\w-]{1,48}$/.test(id)) throw new HttpError(400, 'Page inconnue.');
      return json({ versions:(await getv(vkey(space, me, id), [])).slice().reverse() });
    }
    throw new HttpError(404, 'Adresse inconnue.');
  };
}
