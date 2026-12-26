// Receives enrolment enquiries from the website form and forwards them to Telegram.
// Secrets are read from Vercel environment variables, never stored in the code:
//   TELEGRAM_BOT_TOKEN  - the token from @BotFather
//   TELEGRAM_CHAT_ID    - the chat ID that should receive enquiries

const { checkEmail, allow } = require('./_lib/checks');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ ok: false, error: 'not_configured' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      body = Object.fromEntries(new URLSearchParams(body));
    }
  }
  body = body || {};

  // Hidden spam trap: real visitors never fill this in.
  if (body['bot-field']) {
    return res.status(200).json({ ok: true });
  }

  const clean = (value, max) =>
    String(value == null ? '' : value)
      .replace(/[\u0000-\u001f]/g, ' ')
      .trim()
      .slice(0, max);

  const name = clean(body.name, 100);
  const email = clean(body.email, 150);
  const phone = clean(body.phone, 40);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone) {
    return res.status(400).json({ ok: false, error: 'invalid' });
  }

  const problem = await checkEmail(email);
  if (problem) {
    return res.status(400).json({ ok: false, ...problem });
  }

  // At most 5 enquiries per visitor and 3 per email address every 10 minutes.
  const ip = String(req.headers['x-real-ip'] || 'unknown');
  const tenMinutes = 10 * 60 * 1000;
  if (!allow('ip:' + ip, 5, tenMinutes) || !allow('email:' + email.toLowerCase(), 3, tenMinutes)) {
    return res.status(429).json({ ok: false, error: 'too_many' });
  }

  const lines = [
    'New course enquiry',
    'Course: ' + clean(body.course, 100) + ' (' + clean(body.classes, 30) + ', ' + clean(body.price, 20) + ')',
    'Name: ' + name,
    'Email: ' + email,
    'Phone: ' + phone,
    'Practice quiz: ' + clean(body.practiceResult, 40) + ' (' + clean(body.score, 5) + '/10)',
    'Notes: ' + (clean(body.notes, 1000) || '-')
  ];

  try {
    const response = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        disable_web_page_preview: true
      })
    });
    if (!response.ok) {
      return res.status(502).json({ ok: false, error: 'telegram_failed' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'telegram_unreachable' });
  }
};
