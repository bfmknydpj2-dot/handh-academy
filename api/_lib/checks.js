// Email and spam checks for the enquiry form.
const { Resolver } = require('dns').promises;

// Common mistypes of the big email providers.
const TYPOS = {
  'gmail.com': ['gmial.com', 'gmai.com', 'gmal.com', 'gamil.com', 'gnail.com', 'gmaill.com', 'gmail.con', 'gmail.co', 'gmail.cm', 'gmail.om', 'gmail.comm', 'gmail.co.uk', 'gmil.com', 'gmali.com', 'gimail.com'],
  'outlook.com': ['outlok.com', 'outloo.com', 'outlook.con', 'outllook.com', 'oulook.com', 'outlool.com', 'outlook.cm'],
  'hotmail.com': ['hotmial.com', 'hotmai.com', 'hotmal.com', 'hotmil.com', 'hotmail.con', 'hotmail.cm', 'homail.com', 'hotamil.com'],
  'yahoo.com': ['yaho.com', 'yahooo.com', 'yahoo.con', 'yahoo.cm', 'yhoo.com', 'yhaoo.com'],
  'icloud.com': ['iclod.com', 'icloud.con', 'iclould.com', 'icoud.com', 'icloud.cm']
};
const FIX = {};
Object.keys(TYPOS).forEach((good) => TYPOS[good].forEach((bad) => { FIX[bad] = good; }));

// Test-only domains that can never receive email.
const RESERVED = /(^|\.)(example\.(com|net|org)|example|test|invalid|localhost|local)$/;

let disposable;
function isDisposable(domain) {
  if (!disposable) disposable = new Set(require('./disposable.json'));
  const parts = domain.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    if (disposable.has(parts.slice(i).join('.'))) return true;
  }
  return false;
}

const NOT_FOUND = ['ENOTFOUND', 'ENODATA'];

// false only when DNS clearly says the domain cannot receive email.
// Slow or failed lookups count as fine, so a real student is never turned away.
async function canReceiveEmail(domain, resolver) {
  const dns = resolver || new Resolver({ timeout: 1500, tries: 2 });
  try {
    const mx = await dns.resolveMx(domain);
    if (mx.length) return mx.some((r) => r.exchange && r.exchange !== '.');
  } catch (e) {
    if (!NOT_FOUND.includes(e.code)) return true;
  }
  for (const type of ['resolve4', 'resolve6']) {
    try {
      if ((await dns[type](domain)).length) return true;
    } catch (e) {
      if (!NOT_FOUND.includes(e.code)) return true;
    }
  }
  return false;
}

// Returns null when the address looks genuine, otherwise { error, suggestion? }.
async function checkEmail(email, resolver) {
  const m = /^([a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64})@((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9])$/i.exec(email);
  if (!m || /^\.|\.$|\.\./.test(m[1])) return { error: 'email_invalid' };
  const domain = m[2].toLowerCase();
  if (FIX[domain]) return { error: 'email_typo', suggestion: m[1] + '@' + FIX[domain] };
  if (RESERVED.test(domain)) return { error: 'email_domain' };
  if (isDisposable(domain)) return { error: 'email_temporary' };
  if (!(await canReceiveEmail(domain, resolver))) return { error: 'email_domain' };
  return null;
}

// Best-effort limiter, kept in memory by each running copy of the function.
const hits = new Map();
function allow(key, limit, windowMs, now = Date.now()) {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

module.exports = { checkEmail, allow };
