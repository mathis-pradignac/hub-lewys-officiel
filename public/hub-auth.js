/* =========================================================
   LEWYS HUB — connexion et double authentification
   Étapes : mot de passe → code (application du téléphone, e-mail ou SMS) → Hub.
   Si la double authentification est obligatoire et pas encore activée : mise en place guidée.
   « Mon compte → Sécurité » permet ensuite d'ajouter ou de retirer une méthode.
   ========================================================= */
const MfaIcons = {
  phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  sms:'<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
  key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M17 6l3 3M14 9l2 2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/>',
  bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  grid:'<circle cx="5" cy="5" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/>'
};
if(typeof HubIcons !== 'undefined') Object.assign(HubIcons, MfaIcons);

const Auth = {
  login:'', m:null, s:null, method:null, sent:{},
  DEV(l){ return 'lewysHub.dev.' + l },
  LABEL:{ totp:'Application', email:'E-mail', sms:'SMS' },
  ICON:{ totp:'phone', email:'mail', sms:'sms' },
  step(name){ ['loginForm', 'lgCode', 'lgSetup'].forEach(id => { const el = document.getElementById(id); el.hidden = id !== { pw:'loginForm', code:'lgCode', setup:'lgSetup' }[name] }) },
  reset(){ this.m = null; this.s = null; this.method = null; this.sent = {}; this.step('pw'); const e = document.getElementById('lgErr'); if(e) e.textContent = '' },

  /* 1. mot de passe */
  async submit(login, pw){
    let device = null; try{ device = localStorage.getItem(this.DEV(login)) }catch(e){}
    const r = await Remote.req('POST', '/login', { login, hash:await hashPass(pw), device });
    this.login = login;
    if(r.token) return this.finish(r);
    if(r.mfa) return this.showCode(r.mfa);
    if(r.mfaSetup) return this.showSetup(r.mfaSetup);
    throw new Error('Réponse inattendue du serveur.');
  },
  finish(r){
    try{ if(r.device) localStorage.setItem(this.DEV(this.login), r.device) }catch(e){}
    Remote.useSession(r); this.reset(); start();
  },
  back(){ this.reset(); const p = document.getElementById('lgPass'); if(p){ p.value = ''; p.focus() } },

  /* 2. code de sécurité */
  showCode(m){ this.m = m; this.method = m.methods.includes('totp') ? 'totp' : m.methods[0]; this.sent = {}; this.step('code'); this.renderCode() },
  renderCode(){
    const m = this.m, me = this.method, el = document.getElementById('lgCode');
    const what = me === 'totp' ? 'Ouvrez votre application d’authentification et saisissez le code à 6 chiffres affiché pour « Lewys Hub ».'
      : me === 'email' ? (this.sent.email ? `Un code a été envoyé à <b>${esc(m.hints.email)}</b>. Il est valable 10 minutes.` : `Nous allons envoyer un code à <b>${esc(m.hints.email)}</b>.`)
      : (this.sent.sms ? `Un code a été envoyé par SMS au <b>${esc(m.hints.sms)}</b>.` : `Nous allons envoyer un code par SMS au <b>${esc(m.hints.sms)}</b>.`);
    const needSend = me !== 'totp' && !this.sent[me];
    el.innerHTML = `<button type="button" class="lg-back" id="mfBack">${ic('back')} Changer de compte</button>
      <div class="eyebrow">Vérification en deux étapes</div><h2>Code de sécurité</h2>
      <p style="color:var(--muted);margin:0 0 4px;font-size:14px;line-height:1.5">Bonjour ${esc(firstName(m.name))}, une dernière vérification pour protéger votre compte.</p>
      ${m.methods.length > 1 ? `<div class="lg-methods" role="tablist">${m.methods.map(k => `<button type="button" role="tab" data-mm="${k}" class="${k === me ? 'on' : ''}">${ic(this.ICON[k])}${this.LABEL[k]}</button>`).join('')}</div>` : ''}
      <p style="font-size:13.5px;line-height:1.5;margin:12px 0 0">${what}</p>
      <form id="mfForm" autocomplete="off">
        ${needSend ? `<button class="btn" type="button" id="mfSend" style="width:100%;justify-content:center;margin-top:16px">Envoyer le code</button>` : `
        <label class="lbl" for="mfCode">Code à 6 chiffres</label>
        <input class="input code-in" id="mfCode" inputmode="numeric" autocomplete="one-time-code" maxlength="7" pattern="[0-9 ]*" required>
        ${m.trustDays ? `<label class="lg-trust"><input type="checkbox" id="mfTrust"> Ne plus demander de code sur cet appareil pendant ${m.trustDays} jours</label>` : ''}
        <button class="btn" style="width:100%;justify-content:center;margin-top:18px" id="mfGo">Valider →</button>
        ${me !== 'totp' ? `<button type="button" class="lg-back" id="mfResend" style="margin:12px 0 0">Renvoyer un code</button>` : ''}`}
        <div class="err" id="mfErr"></div>
      </form>
      <p class="lg-help">Plus accès à votre ${me === 'totp' ? 'téléphone' : me === 'email' ? 'messagerie' : 'téléphone'} ? ${m.methods.length > 1 ? 'Choisissez une autre méthode ci-dessus, ou d' : 'D'}emandez à l’administrateur du Hub de réinitialiser votre double authentification.</p>`;
    document.getElementById('mfBack').onclick = () => this.back();
    el.querySelectorAll('[data-mm]').forEach(b => b.onclick = () => { this.method = b.dataset.mm; this.renderCode() });
    const send = async () => { const err = document.getElementById('mfErr'); err.textContent = '';
      try{ await Remote.req('POST', '/login/2fa/send', { ticket:m.ticket, method:me }); this.sent[me] = true; this.renderCode() }
      catch(e){ err.textContent = e.message; if(e.status === 401) setTimeout(() => this.back(), 1800) } };
    const sb = document.getElementById('mfSend'); if(sb) sb.onclick = () => { sb.disabled = true; send() };
    const rs = document.getElementById('mfResend'); if(rs) rs.onclick = send;
    const inp = document.getElementById('mfCode');
    if(inp){ setTimeout(() => inp.focus(), 30); inp.oninput = () => { inp.value = inp.value.replace(/[^\d]/g, '').slice(0, 6); if(inp.value.length === 6) document.getElementById('mfForm').requestSubmit() } }
    document.getElementById('mfForm').onsubmit = async e => { e.preventDefault(); if(!inp) return; const go = document.getElementById('mfGo'), err = document.getElementById('mfErr');
      if(inp.value.length !== 6){ err.textContent = 'Saisissez les 6 chiffres.'; return }
      go.disabled = true; err.textContent = '';
      try{ this.finish(await Remote.req('POST', '/login/2fa', { ticket:m.ticket, method:me, code:inp.value, trust:!!(document.getElementById('mfTrust') || {}).checked })) }
      catch(x){ err.textContent = x.message; go.disabled = false; inp.value = ''; inp.focus(); if(x.status === 401 && /recommencez/i.test(x.message)) setTimeout(() => this.back(), 1800) } };
  },

  /* 3. mise en place obligatoire (première connexion après l'activation de la règle) */
  showSetup(s){ this.s = s; this.step('setup'); this.renderChoice() },
  renderChoice(){
    const s = this.s, el = document.getElementById('lgSetup');
    el.innerHTML = `<button type="button" class="lg-back" id="msBack">${ic('back')} Changer de compte</button>
      <div class="eyebrow">Sécurité du compte</div><h2>Activez la double authentification</h2>
      <p style="color:var(--muted);margin:0;font-size:14px;line-height:1.5">${esc(firstName(s.name))}, l’accès au Hub demande désormais un code en plus du mot de passe. Choisissez comment le recevoir : cela prend une minute.</p>
      ${this.choiceHTML(s.channels)}`;
    document.getElementById('msBack').onclick = () => this.back();
    this.wireChoice(el, { ticket:s.ticket, email:s.email, trustDays:s.trustDays, done:r => this.finish(r), back:() => this.renderChoice() });
  },
  choiceHTML(ch, mine){
    mine = mine || {};
    const opt = (k, title, sub, ok, extra) => `<button type="button" data-setup="${k}" ${ok ? '' : 'disabled'}><span class="mi">${ic(this.ICON[k])}</span><span><b>${title}${extra || ''}</b><small>${ok ? sub : 'Pas encore disponible : l’administrateur doit configurer l’envoi.'}</small></span></button>`;
    return `<div class="mfa-choice">
      ${mine.totp ? '' : opt('totp', 'Application sur le téléphone', 'Google Authenticator, Microsoft Authenticator, 1Password… Fonctionne même sans réseau.', true, '<em>Recommandé</em>')}
      ${mine.email ? '' : opt('email', 'Code par e-mail', 'Un code vous est envoyé à chaque connexion.', ch.email)}
      ${mine.sms || !ch.sms ? '' : opt('sms', 'Code par SMS', 'Un code vous est envoyé sur votre téléphone portable.', ch.sms)}
    </div>`;
  },
  wireChoice(root, ctx){ root.querySelectorAll('[data-setup]').forEach(b => b.onclick = () => this.setupFlow(root, b.dataset.setup, ctx)) },

  /* déroulé commun (page de connexion et fenêtre « Sécurité ») */
  async setupFlow(root, kind, ctx){
    const body = extra => Object.assign(ctx.ticket ? { ticket:ctx.ticket } : {}, extra || {});
    const trustHTML = ctx.ticket && ctx.trustDays ? `<label class="lg-trust"><input type="checkbox" id="suTrust"> Ne plus demander de code sur cet appareil pendant ${ctx.trustDays} jours</label>` : '';
    const trust = () => !!(root.querySelector('#suTrust') || {}).checked;
    const head = t => `<button type="button" class="lg-back" id="suBack">${ic('back')} Autre méthode</button><div class="eyebrow">Double authentification</div><h2>${t}</h2>`;
    const wireBack = () => { root.querySelector('#suBack').onclick = () => ctx.back() };
    const codeStep = (intro, confirm) => {
      const box = root.querySelector('#suCode');
      box.innerHTML = `${intro}<label class="lbl" for="suIn">Code à 6 chiffres</label><input class="input code-in" id="suIn" inputmode="numeric" autocomplete="one-time-code" maxlength="6">
        ${trustHTML}<button class="btn" type="button" id="suOk" style="width:100%;justify-content:center;margin-top:16px">Activer →</button><div class="err" id="suErr"></div>`;
      const inp = box.querySelector('#suIn'), ok = box.querySelector('#suOk'), err = box.querySelector('#suErr');
      setTimeout(() => inp.focus(), 30);
      const go = async () => { if(inp.value.length !== 6){ err.textContent = 'Saisissez les 6 chiffres.'; return } ok.disabled = true; err.textContent = '';
        try{ ctx.done(await confirm(inp.value)) }catch(e){ err.textContent = e.message; ok.disabled = false; inp.value = ''; inp.focus() } };
      inp.oninput = () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); if(inp.value.length === 6) go() };
      ok.onclick = go;
    };
    if(kind === 'totp'){
      root.innerHTML = head('Application d’authentification') + `<div class="empty" style="text-align:left"><span class="dots"><i></i><i></i><i></i></span> Préparation…</div>`;
      wireBack();
      let st; try{ st = await Remote.req('POST', '/mfa/totp/start', body()) }catch(e){ root.querySelector('.empty').textContent = e.message; return }
      root.innerHTML = head('Application d’authentification') + `
        <div class="qr"><div class="qr-img" aria-label="QR code à scanner">${st.qr}</div>
        <ol><li>Ouvrez votre application d’authentification (ou installez Google Authenticator / Microsoft Authenticator).</li><li>Ajoutez un compte en scannant ce QR code.</li><li>Saisissez le code affiché.</li></ol></div>
        <details class="lg-help"><summary>Impossible de scanner ?</summary><p style="margin:8px 0 4px">Ajoutez le compte à la main avec cette clé :</p><div class="secret">${esc(st.secret.replace(/(.{4})/g, '$1 ').trim())}</div>
        <p style="margin:8px 0 0">Sur le téléphone même : <a href="${esc(st.uri)}">ouvrir dans l’application</a>.</p></details>
        <div id="suCode"></div>`;
      wireBack();
      codeStep('', code => Remote.req('POST', '/mfa/totp/confirm', body({ code, trust:trust() })));
      return;
    }
    const isMail = kind === 'email';
    root.innerHTML = head(isMail ? 'Code par e-mail' : 'Code par SMS') + `
      <label class="lbl" for="suDest">${isMail ? 'Adresse e-mail' : 'Numéro de téléphone portable'}</label>
      <div style="display:flex;gap:8px"><input class="input" id="suDest" ${isMail ? 'type="email" autocomplete="email"' : 'type="tel" autocomplete="tel" placeholder="06 12 34 56 78"'} value="${esc(isMail ? (ctx.email || '') : '')}" style="flex:1">
      <button class="btn" type="button" id="suSend">Envoyer</button></div><div class="err" id="suErr0"></div><div id="suCode"></div>`;
    wireBack();
    const dest = root.querySelector('#suDest'); setTimeout(() => dest.focus(), 30);
    dest.onkeydown = e => { if(e.key === 'Enter'){ e.preventDefault(); root.querySelector('#suSend').click() } };
    root.querySelector('#suSend').onclick = async () => {
      const b = root.querySelector('#suSend'), err = root.querySelector('#suErr0'); b.disabled = true; err.textContent = '';
      try{ const r = await Remote.req('POST', '/mfa/' + kind + '/start', body(isMail ? { email:dest.value } : { phone:dest.value }));
        b.textContent = 'Renvoyer'; setTimeout(() => { b.disabled = false }, 30000);
        codeStep(`<p style="font-size:13.5px;margin:14px 0 0">Code envoyé à <b>${esc(r.dest)}</b> (valable 10 minutes).</p>`, code => Remote.req('POST', '/mfa/' + kind + '/confirm', body({ code, trust:trust() })));
      }catch(e){ err.textContent = e.message; b.disabled = false }
    };
  },

  /* « Mon compte → Sécurité » */
  async securityModal(){
    openModal(`<button class="modal-x" id="secX" aria-label="Fermer">${ic('x')}</button><div class="eyebrow">Mon compte</div><h2>Sécurité du compte</h2><div id="secBody"><div class="empty"><span class="dots"><i></i><i></i><i></i></span></div></div>`);
    document.getElementById('secX').onclick = closeModal;
    let sec; try{ sec = (await Remote.req('GET', '/mfa')).security }catch(e){ document.getElementById('secBody').innerHTML = `<p class="note">${esc(e.message)}</p>`; return }
    Remote.security = sec; this.renderSecurity(sec);
  },
  renderSecurity(sec){
    const box = document.getElementById('secBody'); if(!box) return;
    const mine = sec.mine, on = ['totp', 'email', 'sms'].filter(k => mine[k]);
    const pol = { all:'obligatoire pour toute l’équipe', admins:'obligatoire pour les administrateurs', off:'facultative' }[sec.policy];
    const row = (k, title, detail) => `<div class="row ${mine[k] ? 'on' : ''}"><span class="mi">${ic(this.ICON[k])}</span><div><b>${title}</b><small>${mine[k] ? detail : 'Non activé'}</small></div>
      ${mine[k] ? `<button class="btn danger sm" data-off="${k}">Retirer</button>` : ''}</div>`;
    box.innerHTML = `<p class="note">Double authentification : <b>${on.length ? 'activée' : 'non activée'}</b> (règle du Hub : ${pol}). À chaque connexion sur un nouvel appareil, un code vous est demandé en plus du mot de passe.</p>
      <div class="my-mfa">${on.length ? (mine.totp ? row('totp', 'Application d’authentification', 'Activée le ' + new Date(mine.totp.at).toLocaleDateString('fr-FR')) : '')
        + (mine.email ? row('email', 'Code par e-mail', esc(mine.email.address)) : '') + (mine.sms ? row('sms', 'Code par SMS', esc(mine.sms.phone)) : '')
        : '<p class="quiet" style="margin:0">Aucune méthode activée pour le moment.</p>'}</div>
      ${['totp', 'email', 'sms'].some(k => !mine[k] && (k !== 'sms' || sec.channels.sms)) ? `<h3 style="font-size:14px;margin:18px 0 0">Ajouter une méthode</h3>${this.choiceHTML(sec.channels, mine)}` : ''}
      <p class="note" style="margin-top:16px">Conseil : activez deux méthodes (application + e-mail) pour garder l’accès si vous changez de téléphone.</p>
      <div class="actions"><button class="btn ghost" id="secForget">Oublier les appareils de confiance de ce navigateur</button><button class="btn" id="secDone">Fermer</button></div>`;
    document.getElementById('secDone').onclick = closeModal;
    document.getElementById('secForget').onclick = () => { try{ Object.keys(localStorage).filter(k => k.startsWith('lewysHub.dev.')).forEach(k => localStorage.removeItem(k)) }catch(e){} toast('Un code sera demandé à la prochaine connexion sur ce navigateur.') };
    box.querySelectorAll('[data-off]').forEach(b => b.onclick = async () => {
      if(!confirm('Retirer cette méthode de double authentification ?')) return;
      try{ const r = await Remote.req('DELETE', '/mfa/' + b.dataset.off); Remote.security = r.security; this.renderSecurity(r.security); Shell.refresh(); toast('Méthode retirée') }catch(e){ toast(e.message) } });
    this.wireChoice(box, { ticket:null, email:ME.email || '', done:r => { Remote.security = r.security; this.renderSecurity(r.security); Shell.refresh(); toast('Double authentification activée') }, back:() => this.renderSecurity(sec) });
  }
};
