// Checks an email address before the free test starts. Sends and stores nothing.
const { checkEmail } = require('./_lib/checks');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }
  const email = String((req.body && req.body.email) || '').trim().slice(0, 150);
  const problem = await checkEmail(email);
  return problem ? res.status(400).json({ ok: false, ...problem }) : res.status(200).json({ ok: true });
};
