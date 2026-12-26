// Sends the student an automatic email to say their enquiry has arrived.
// Needs one secret in Vercel: RESEND_API_KEY. Without it, nothing is sent and the form still works.
const crypto = require('crypto');

const SITE = 'https://handhacademy.com';
const FROM = 'H&H Academy <info@handhacademy.com>';
const COURSES = {
  'B1 English': '20 live classes',
  'B2 English for ILR': '20 live classes',
  'Life in the UK Test': '10 live classes'
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Only greet by name when it looks like a name, so nobody can use the form to send links to strangers.
const greeting = (name) => (name.length <= 50 && /^[\p{L}\p{M}][\p{L}\p{M}' ’\-]*(\.? [\p{L}\p{M}' ’\-]+)*$/u.test(name) ? 'Dear ' + name + ',' : 'Hello,');

function buildReply({ name, course }) {
  const known = Object.prototype.hasOwnProperty.call(COURSES, course);
  const about = known ? (course === 'Life in the UK Test' ? 'our Life in the UK test course' : 'our ' + course + ' course') : 'our courses';
  const hello = greeting(name);
  const lines = [
    'Thank you for your enquiry about ' + about + '. We have received your details.',
    'A member of our team will reply with your class timetable and payment details. You do not need to pay anything now.',
    'If you have a question, simply reply to this email.'
  ];
  const P = 'margin:0 0 16px;font-size:16px;line-height:1.6;color:#1A1A1A';
  const font = "font-family:'DM Sans','Segoe UI',Helvetica,Arial,sans-serif";
  const html = `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>We have received your enquiry</title></head>
<body style="margin:0;padding:0;background:#EEF1ED;${font}">
<div style="display:none;max-height:0;overflow:hidden">We will reply with your class timetable and payment details.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF1ED"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#F9F8F6;${font}">
<tr><td style="padding:28px 28px 20px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:12px"><img src="${SITE}/apple-touch-icon.png" width="44" height="44" alt="" style="display:block;border:0;border-radius:7px"></td><td style="font-size:20px;line-height:1.2;color:#1A1A1A"><span style="color:#1B4332">H&amp;H</span> Academy</td></tr></table></td></tr>
<tr><td style="padding:8px 28px 4px"><h1 style="margin:0 0 20px;font-size:26px;line-height:1.25;font-weight:500;color:#1A1A1A">We have received your enquiry</h1>
<p style="${P}">${esc(hello)}</p>
${lines.slice(0, 1).map((l) => `<p style="${P}">${esc(l)}</p>`).join('\n')}
${known ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;background:#DCE7DF"><tr><td style="padding:14px 18px;font-size:16px;line-height:1.5;color:#1A1A1A"><strong style="font-weight:600">${esc(course === 'Life in the UK Test' ? 'Life in the UK test' : course)}</strong><br>${COURSES[course]} on Zoom or Teams</td></tr></table>\n` : ''}${lines.slice(1).map((l) => `<p style="${P}">${esc(l)}</p>`).join('\n')}
<p style="${P}">Kind regards,<br>H&amp;H Academy</p></td></tr>
<tr><td style="padding:14px 0 0;font-size:0;line-height:0"><img src="${SITE}/email-skyline.jpg" width="560" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td style="background:#1B4332;padding:18px 28px 24px;font-size:13px;line-height:1.6;color:#D5E1D7"><a href="${SITE}" style="color:#F9F8F6">handhacademy.com</a> &nbsp; <a href="mailto:info@handhacademy.com" style="color:#F9F8F6">info@handhacademy.com</a><br>You received this email because this address was entered in our enquiry form. If that was not you, please ignore it.</td></tr>
</table></td></tr></table></body></html>`;
  const text = [hello, ...lines, 'Kind regards,\nH&H Academy\n' + SITE, 'You received this email because this address was entered in our enquiry form. If that was not you, please ignore it.'].join('\n\n');
  return { subject: 'We have received your enquiry | H&H Academy', html, text };
}

// Never throws: a problem with this email must not affect the enquiry itself.
async function sendReply({ name, email, course }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 'off';
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 6000);
  try {
    // Pressing Send twice for the same course on the same day sends one email, not two.
    const id = crypto.createHash('sha256').update([email.toLowerCase(), course, name, new Date().toISOString().slice(0, 10)].join('|')).digest('hex').slice(0, 40);
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: stop.signal,
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Idempotency-Key': 'enquiry-' + id },
      body: JSON.stringify({ from: FROM, to: [email], reply_to: 'info@handhacademy.com', ...buildReply({ name, course }) })
    });
    if (!r.ok) console.error('Automatic reply not sent, status ' + r.status);
    return r.ok ? 'sent' : 'failed';
  } catch (e) {
    console.error('Automatic reply not sent, ' + e.name);
    return 'failed';
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { buildReply, sendReply };
