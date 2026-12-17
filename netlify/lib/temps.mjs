/* =========================================================
   LEWYS HUB — Temps & rentabilité (remplace le Suivi client)
   - chaque personne saisit, jour par jour, ses heures par hôtel et ce qu'elle a fait ;
   - les profils clients et la rentabilité sont calculés à partir de ces saisies ;
   - le chiffre d'affaires vient du Pilotage comptable (comptalewys), relu à chaque mise à jour.
   Stockage :
     temps/conf          hôtels (portefeuilles, honoraires, lien compta), coûts horaires, réglages
     temps/e/AAAA-MM     saisies du mois : "jour|personne|hôtel" -> { h, t, ts }
     temps/compta        dernière lecture du Pilotage comptable
   ========================================================= */
import crypto from 'node:crypto';
import suiviSeed from './seed-suivi.mjs';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = ['Actif', 'Onboarding', 'Pause', 'Inactif'];
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const slug = s => norm(s).replace(/\s+/g, '').slice(0, 40) || 'hotel';
const num = (v, min, max) => { if(v === '' || v == null) return null; const n = +v; return isFinite(n) ? Math.max(min, Math.min(max, Math.round(n * 100) / 100)) : null };
const monthOf = d => d.slice(0, 7);
function monthsBetween(from, to){ const out = []; let y = +from.slice(0, 4), m = +from.slice(5, 7); const ey = +to.slice(0, 4), em = +to.slice(5, 7);
  while((y < ey || (y === ey && m <= em)) && out.length < 40){ out.push(y + '-' + String(m).padStart(2, '0')); m++; if(m > 12){ m = 1; y++ } } return out }
function mondayOfIsoWeek(wk){ // "2026-W51" -> "2026-12-14"
  const m = String(wk).match(/^(\d{4})-W(\d{2})$/); if(!m) return null;
  const y = +m[1], w = +m[2], jan4 = new Date(Date.UTC(y, 0, 4)), d = (jan4.getUTCDay() || 7);
  const mon = new Date(jan4); mon.setUTCDate(jan4.getUTCDate() - d + 1 + (w - 1) * 7); return mon.toISOString().slice(0, 10);
}
const todayUTC = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };

export function tempsApi({ getv, update, json, HttpError, isAdmin, needAdmin, hub, suivi, str, env, fetchImpl }){
  const comptaUrl = () => String(env.COMPTA_URL || 'https://comptalewys.netlify.app').replace(/\/+$/, '');
  const secret = () => { const s = String(env.HUB_COMPTA_SECRET || ''); return s.length >= 24 ? s : '' };

  /* ---------- reprise des données de l'ancien Suivi client et des heures du jour ---------- */
  async function migrate(){
    const h = await hub(), users = h.users || [];
    let legacy = null; try{ const s = await getv('suivi'); legacy = s && s.data } catch(e){}
    const src = legacy && Array.isArray(legacy.hotels) ? legacy : suiviSeed;
    const first = n => norm(String(n || '').split(/\s+/)[0]);
    const mapUser = su => !su ? null : users.find(u => u.id === su.hubId) || users.find(u => u.login === String(su.login || '').toLowerCase()) || users.find(u => first(u.name) === norm(su.name)) || null;
    const people = {};
    (src.users || []).forEach(su => { const hu = mapUser(su); if(hu) people[hu.id] = { cost:num(su.cost, 0, 1000), capacity:num(su.capacity, 0, 80) } });
    const hotels = (src.hotels || []).map(x => {
      const rmU = (src.users || []).find(u => u.id === x.rm), hu = mapUser(rmU);
      return { id:str(x.id, 60), name:str(x.name, 120), city:str(x.city, 80), rooms:num(x.rooms, 0, 5000), group:str(x.group, 120), contact:str(x.contact, 160),
        status:STATUSES.includes(x.status) ? x.status : 'Actif', fee:num(x.fixe, 0, 1e6), estHours:num(x.estHours, 0, 1000), notes:str(x.notes, 2000),
        team:hu ? [hu.id] : [], rmLegacy:hu ? '' : (rmU ? rmU.name : ''), compta:[] };
    });
    const settings = { marginTarget:num(src.settings && src.settings.marginTarget, 0, 1) ?? 0.5, roles:Array.isArray(h.trackingRoles) && h.trackingRoles.length ? h.trackingRoles : ['Revenue manager'], full:[] };
    const conf = { v:1, hotels, people, settings, migrated:{ at:Date.now(), from:legacy ? 'suivi' : 'seed' } };
    const saved = await update('temps/conf', cur => cur && cur.hotels ? undefined : conf, null);
    if(saved !== conf) return saved;   // un autre appel a fait la reprise en même temps

    /* heures : saisies quotidiennes du Hub, puis saisies hebdomadaires faites directement dans l'ancien Suivi */
    const byMonth = {}, put = (day, uid, hid, v) => { (byMonth[monthOf(day)] = byMonth[monthOf(day)] || {})[day + '|' + uid + '|' + hid] = v };
    const tr = await getv('tracking', {}), seenWeek = new Set();
    Object.keys(tr || {}).forEach(k => { const [day, uid] = k.split('|'), e = tr[k]; if(!DAY.test(day || '') || !e) return;
      if(e.none && !(e.lines || []).length){ put(day, uid, '_off', { off:true, ts:e.ts || Date.now() }); return }
      (e.lines || []).forEach(l => { if(!(l.h > 0)) return; put(day, uid, str(l.hotelId, 60), { h:num(l.h, 0, 24), t:str(l.note, 1500), ts:e.ts || Date.now() });
        seenWeek.add(mondayOf(day) + '|' + uid + '|' + l.hotelId) }) });
    Object.entries((legacy && legacy.entries) || {}).forEach(([k, e]) => {
      const [wk, hid, suid] = k.split('|'); if(!e || !(+e.h > 0) || e.src === 'hub') return;
      const mon = mondayOfIsoWeek(wk), hu = mapUser((legacy.users || []).find(u => u.id === suid)); if(!mon || !hu) return;
      if(seenWeek.has(mon + '|' + hu.id + '|' + hid)) return;
      put(mon, hu.id, hid, { h:num(e.h, 0, 168), t:str((e.note ? e.note + ' · ' : '') + 'saisie de la semaine (ancien Suivi client)', 1500), ts:Date.parse(e.ts) || Date.now() });
    });
    for(const mo of Object.keys(byMonth)) await update('temps/e/' + mo, cur => Object.assign({}, byMonth[mo], cur || {}), {});
    return conf;
  }
  function mondayOf(day){ const d = new Date(day + 'T12:00:00Z'), g = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() - g + 1); return d.toISOString().slice(0, 10) }
  async function conf(){ const c = await getv('temps/conf', null); return c && c.hotels ? c : migrate() }

  const isFull = (c, u) => isAdmin(u) || (c.settings.full || []).includes(u.id);
  const portfolio = (c, u) => c.hotels.filter(h => (h.team || []).includes(u.id));
  const canUse = (c, u) => isFull(c, u) || (c.settings.roles || []).includes(u.role) || portfolio(c, u).length > 0;

  async function entries(from, to, uid){
    const out = {};
    const docs = await Promise.all(monthsBetween(from, to).map(mo => getv('temps/e/' + mo, {})));
    docs.forEach(d => Object.entries(d || {}).forEach(([k, v]) => { const [day, u] = k.split('|'); if(day >= from && day <= to && (!uid || u === uid)) out[k] = v }));
    return out;
  }

  function cleanConf(inc, cur, users){
    const next = structuredClone(cur), ids = new Set(users.map(u => u.id));
    if(Array.isArray(inc.hotels)){
      const seen = new Set();
      next.hotels = inc.hotels.slice(0, 400).map(x => {
        let id = str(x.id, 60).replace(/[^\w-]/g, '') || slug(x.name); while(seen.has(id)) id += '2'; seen.add(id);
        return { id, name:str(x.name, 120).trim() || 'Sans nom', city:str(x.city, 80), rooms:num(x.rooms, 0, 5000), group:str(x.group, 120), contact:str(x.contact, 160),
          status:STATUSES.includes(x.status) ? x.status : 'Actif', fee:num(x.fee, 0, 1e6), estHours:num(x.estHours, 0, 1000), notes:str(x.notes, 2000),
          team:[...new Set((x.team || []).map(v => str(v, 40)).filter(v => ids.has(v)))], rmLegacy:str(x.rmLegacy, 60),
          compta:[...new Set((x.compta || []).map(v => str(v, 200)).filter(Boolean))].slice(0, 10), comptaAuto:x.comptaAuto === false ? false : undefined };
      });
    }
    if(inc.people && typeof inc.people === 'object'){
      next.people = {}; Object.entries(inc.people).forEach(([k, v]) => { if(ids.has(k) && v) next.people[k] = { cost:num(v.cost, 0, 1000), capacity:num(v.capacity, 0, 80) } });
    }
    if(inc.settings && typeof inc.settings === 'object'){
      const s = inc.settings;
      next.settings = { marginTarget:num(s.marginTarget, 0, 1) ?? 0.5, roles:(Array.isArray(s.roles) ? s.roles : []).map(r => str(r, 40)).slice(0, 10),
        full:(Array.isArray(s.full) ? s.full : []).map(v => str(v, 40)).filter(v => ids.has(v)), remind:s.remind === false ? false : true };
    }
    return next;
  }

  /* ---------- lecture du Pilotage comptable (serveur à serveur, secret partagé) ---------- */
  async function compta(force){
    const cached = await getv('temps/compta', null), now = Date.now();
    if(!secret()) return Object.assign({}, cached || {}, { status:'unconfigured', url:comptaUrl() });
    if(!force && cached && now - (cached.checkedAt || 0) < 45e3) return cached;
    let next;
    try{
      const r = await fetchImpl(comptaUrl() + '/api/hub/clients' + (cached && cached.rev && cached.clients ? '?rev=' + encodeURIComponent(cached.rev) : ''),
        { headers:{ authorization:'Bearer ' + secret(), accept:'application/json' }, signal:AbortSignal.timeout(20000) });
      const j = await r.json().catch(() => null);
      if(!r.ok || !j) throw new Error(j && j.error ? j.error : 'réponse ' + r.status);
      next = j.unchanged ? Object.assign({}, cached, { checkedAt:now, status:'ok', error:'', at:j.at || cached.at, by:j.by || cached.by })
        : Object.assign({}, j, { checkedAt:now, fetchedAt:now, status:'ok', error:'' });
    }catch(e){
      next = Object.assign({}, cached || {}, { checkedAt:now, status:cached && cached.clients ? 'stale' : 'error', error:String(e.message || e).slice(0, 200) });
    }
    next.url = comptaUrl();
    await update('temps/compta', () => next, null);
    return next;
  }
  /* jeton de connexion automatique au Pilotage comptable (vérifié par comptalewys avec le même secret) */
  async function comptaSso(me){
    if(!secret()) throw new HttpError(503, 'Liaison avec le Pilotage comptable non configurée (HUB_COMPTA_SECRET).');
    const h = await hub(), origin = new URL(comptaUrl()).origin;
    const tool = (h.tools || []).find(t => { try{ return new URL(t.url).origin === origin }catch(e){ return false } });
    if(!isAdmin(me) && !(tool && (tool.roles || []).includes(me.role))) throw new HttpError(403, 'Accès au Pilotage comptable non autorisé.');
    const u = h.users.find(x => x.id === me.id) || me;
    const payload = Buffer.from(JSON.stringify({ u:(u.comptaLogin || u.login), exp:Math.floor(Date.now() / 1000) + 120, n:crypto.randomBytes(9).toString('base64url') })).toString('base64url');
    return { token:payload + '.' + crypto.createHmac('sha256', secret()).update(payload).digest('base64url'), origin };
  }

  async function routes(me, parts, m, url, body){
    const [a, b] = parts;
    if(a === 'compta' && b === 'sso' && m === 'POST') return json(await comptaSso(me));
    if(a !== 'temps') return null;
    const c = await conf();
    if(!canUse(c, me)) throw new HttpError(403, 'Le suivi du temps n’est pas ouvert à votre compte.');
    const full = isFull(c, me), q = k => url.searchParams.get(k) || '';
    const range = () => { let from = q('from'), to = q('to'); if(!DAY.test(from)) from = addDays(todayUTC(), -7); if(!DAY.test(to)) to = addDays(todayUTC(), 7);
      if(to < from) [from, to] = [to, from]; if(monthsBetween(from, to).length > 25) throw new HttpError(400, 'Période trop longue (24 mois au plus).'); return { from, to } };

    if(b === 'init' && m === 'GET'){
      const { from, to } = range(), h = await hub();
      const pubH = x => full ? x : { id:x.id, name:x.name, city:x.city, group:x.group, status:x.status, team:x.team };
      return json({ me:me.id, full, admin:isAdmin(me), from, to,
        hotels:(full ? c.hotels : c.hotels.filter(x => x.status !== 'Inactif')).map(pubH),
        settings:full ? c.settings : { roles:c.settings.roles },
        people:full ? c.people : undefined,
        users:(full ? h.users : h.users.filter(u => u.id === me.id)).map(u => ({ id:u.id, name:u.name, role:u.role, photo:u.photo || '', title:u.title || '' })),
        entries:await entries(from, to, full && q('all') ? '' : me.id), compta:{ url:comptaUrl(), linked:!!secret() }, migrated:c.migrated || null });
    }
    if(b === 'entries' && m === 'GET'){ const { from, to } = range(); return json({ from, to, entries:await entries(from, to, full && !q('mine') ? (q('user') || '') : me.id) }) }
    if(b === 'entry' && m === 'PUT'){
      const inc = await body(), day = str(inc.day, 10), hid = str(inc.hotelId, 60);
      const uid = inc.user && inc.user !== me.id ? (isAdmin(me) ? str(inc.user, 40) : null) : me.id;
      if(!uid) throw new HttpError(403, 'Vous ne pouvez saisir que vos propres heures.');
      if(!DAY.test(day) || day < addDays(todayUTC(), -400) || day > addDays(todayUTC(), 14)) throw new HttpError(400, 'Date invalide.');
      if(hid !== '_off' && !c.hotels.some(x => x.id === hid)) throw new HttpError(400, 'Hôtel inconnu.');
      const h = hid === '_off' ? 0 : num(inc.h, 0, 24) || 0, t = hid === '_off' ? '' : str(inc.t, 1500).trim();
      const k = day + '|' + uid + '|' + hid, val = hid === '_off' ? (inc.off ? { off:true, ts:Date.now() } : null) : (h > 0 || t ? { h, t, ts:Date.now(), ...(uid !== me.id ? { by:me.id } : {}) } : null);
      await update('temps/e/' + monthOf(day), cur => { if(val) cur[k] = val; else delete cur[k]; return cur }, {});
      return json({ ok:true, key:k, entry:val });
    }
    if(b === 'conf' && m === 'PUT'){
      needAdmin(me); const inc = await body(), h = await hub();
      const next = await update('temps/conf', cur => cleanConf(inc, cur || c, h.users), c);
      return json({ hotels:next.hotels, people:next.people, settings:next.settings });
    }
    if(b === 'compta' && m === 'GET'){
      if(!full) throw new HttpError(403, 'Réservé aux personnes qui voient la rentabilité.');
      return json(await compta(!!q('force')));
    }
    throw new HttpError(404, 'Adresse inconnue.');
  }

  /* résumé pour l'accueil : heures de la semaine en cours et de la précédente */
  async function summary(u){
    try{
      const c = await conf();   // première ouverture : reprise des données de l'ancien Suivi client
      if(!canUse(c, u)) return { use:false };
      const from = addDays(mondayOf(todayUTC()), -7), to = addDays(todayUTC(), 7), days = {};
      const e = await entries(from, to, u.id);
      Object.entries(e).forEach(([k, v]) => { const day = k.split('|')[0]; const d = days[day] = days[day] || { h:0, off:false }; if(v.off) d.off = true; else d.h = Math.round((d.h + (+v.h || 0)) * 100) / 100 });
      const must = (c.settings.roles || []).includes(u.role) || portfolio(c, u).length > 0;
      return { use:true, full:isFull(c, u), must, remind:c.settings.remind !== false, days };
    }catch(e){ console.error(e); return { use:isAdmin(u), full:isAdmin(u), days:{} } }
  }
  const comptaInfo = () => ({ url:comptaUrl(), linked:!!secret() });

  return { routes, summary, comptaInfo, conf, compta };
}
