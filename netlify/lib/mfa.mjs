/* =========================================================
   LEWYS HUB — double authentification
   - application sur le téléphone (Google Authenticator, Microsoft Authenticator, 1Password…) : codes TOTP,
     aucun service extérieur nécessaire ;
   - code par e-mail : serveur SMTP (variables SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM) ;
   - code par SMS (facultatif) : Twilio (variables TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM).
   ========================================================= */
import crypto from 'node:crypto';

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function b32enc(buf){
  let bits = 0, val = 0, out = '';
  for(const b of buf){ val = (val << 8) | b; bits += 8; while(bits >= 5){ out += B32[(val >>> (bits - 5)) & 31]; bits -= 5 } }
  if(bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
export function b32dec(s){
  s = String(s || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, val = 0; const out = [];
  for(const c of s){ val = (val << 5) | B32.indexOf(c); bits += 5; if(bits >= 8){ out.push((val >>> (bits - 8)) & 255); bits -= 8 } }
  return Buffer.from(out);
}
export const newTotpSecret = () => b32enc(crypto.randomBytes(20));
export function totpAt(secret, step){
  const key = b32dec(secret), msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', key).update(msg).digest(), o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1e6).padStart(6, '0');
}
/* renvoie le pas de temps accepté (pour refuser la réutilisation d'un code), ou 0 */
export function checkTotp(secret, code, last = 0, now = Date.now()){
  code = String(code || '').replace(/\D/g, ''); if(code.length !== 6) return 0;
  const cur = Math.floor(now / 30000);
  for(const w of [0, -1, 1]){ const st = cur + w; if(st <= last) continue;
    const exp = totpAt(secret, st); if(crypto.timingSafeEqual(Buffer.from(exp), Buffer.from(code))) return st }
  return 0;
}
export const otpUri = (secret, label) => 'otpauth://totp/' + encodeURIComponent('Lewys Hub:' + label) + '?secret=' + secret + '&issuer=' + encodeURIComponent('Lewys Hub') + '&algorithm=SHA1&digits=6&period=30';
export async function qrSvg(text){
  const QR = (await import('qrcode')).default;
  return QR.toString(text, { type:'svg', margin:1, errorCorrectionLevel:'M', color:{ dark:'#2E2E30', light:'#FFFFFF' } });
}
export const code6 = () => String(crypto.randomInt(0, 1e6)).padStart(6, '0');
export const codeHash = (uid, code) => crypto.createHash('sha256').update('lewys-mfa::' + uid + '::' + String(code).replace(/\D/g, '')).digest('hex');
export const sameHex = (a, b) => { const x = Buffer.from(String(a), 'hex'), y = Buffer.from(String(b), 'hex'); return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y) };

export const cleanEmail = v => { const s = String(v || '').trim().toLowerCase().slice(0, 160); return /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(s) ? s : '' };
export function cleanPhone(v){
  let s = String(v || '').replace(/[\s.\-()]/g, '');
  if(/^0[1-9]\d{8}$/.test(s)) s = '+33' + s.slice(1);          // numéro français : 06 12 34 56 78
  if(/^00\d{8,15}$/.test(s)) s = '+' + s.slice(2);
  return /^\+\d{8,15}$/.test(s) ? s : '';
}
export const maskEmail = e => { const [a, d] = String(e || '').split('@'); if(!d) return ''; return a.slice(0, 2) + '•••@' + d };
export const maskPhone = p => p ? '•• •• •• ' + String(p).slice(-4, -2) + ' ' + String(p).slice(-2) : '';

/* Envoi des codes. En test, un « mailer » peut être fourni pour lire les codes sans rien envoyer. */
export function channels(env, mailer){
  return {
    totp:true,
    email:!!((mailer && mailer.mail) || (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS)),
    sms:!!((mailer && mailer.sms) || (env.TWILIO_SID && env.TWILIO_TOKEN && env.TWILIO_FROM))
  };
}
export async function sendMail(env, mailer, to, subject, text, html){
  if(mailer && mailer.mail) return mailer.mail(to, subject, text, html);
  if(!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS)) throw new Error('Envoi d’e-mails non configuré sur le serveur du Hub.');
  const nm = (await import('nodemailer')).default, port = +env.SMTP_PORT || 587;
  const t = nm.createTransport({ host:env.SMTP_HOST, port, secure:port === 465, auth:{ user:env.SMTP_USER, pass:env.SMTP_PASS }, connectionTimeout:10000, greetingTimeout:10000, socketTimeout:15000 });
  await t.sendMail({ from:env.MAIL_FROM || ('Lewys Hub <' + env.SMTP_USER + '>'), to, subject, text, html });
}
export async function sendSms(env, mailer, fetchImpl, to, text){
  if(mailer && mailer.sms) return mailer.sms(to, text);
  if(!(env.TWILIO_SID && env.TWILIO_TOKEN && env.TWILIO_FROM)) throw new Error('Envoi de SMS non configuré sur le serveur du Hub.');
  const r = await fetchImpl('https://api.twilio.com/2010-04-01/Accounts/' + encodeURIComponent(env.TWILIO_SID) + '/Messages.json', {
    method:'POST', signal:AbortSignal.timeout(10000),
    headers:{ authorization:'Basic ' + Buffer.from(env.TWILIO_SID + ':' + env.TWILIO_TOKEN).toString('base64'), 'content-type':'application/x-www-form-urlencoded' },
    body:new URLSearchParams({ From:env.TWILIO_FROM, To:to, Body:text }).toString() });
  if(!r.ok){ let m = 'SMS non envoyé (' + r.status + ')'; try{ const j = await r.json(); if(j.message) m = 'SMS non envoyé : ' + j.message }catch(e){} throw new Error(m) }
}
export function codeMail(name, code, why){
  const first = String(name || '').split(/\s+/)[0] || '';
  const text = `Bonjour ${first},\n\nVotre code ${why} : ${code}\n\nIl est valable 10 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez ce message et prévenez l’administrateur du Hub.\n\nLewys Hub`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;background:#F2F2F4;padding:28px"><div style="max-width:460px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;box-shadow:0 0 32px rgba(0,0,0,.08)">
    <div style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#B28958">Lewys Hub</div>
    <h1 style="font-size:20px;color:#2E2E30;margin:10px 0 6px">Votre code ${why}</h1>
    <p style="color:#5C5C66;font-size:14px;line-height:1.5;margin:0 0 18px">Bonjour ${first.replace(/[<>&]/g, '')}, saisissez ce code dans le Hub. Il est valable 10 minutes.</p>
    <div style="font-size:32px;letter-spacing:.3em;font-weight:700;color:#3721CA;background:#EEF0FE;border-radius:8px;padding:14px 0;text-align:center">${code}</div>
    <p style="color:#8A8A94;font-size:12px;line-height:1.5;margin:18px 0 0">Vous n’êtes pas à l’origine de cette demande ? Ignorez ce message et prévenez l’administrateur du Hub.</p></div></div>`;
  return { subject:'Lewys Hub · votre code ' + why, text, html };
}
