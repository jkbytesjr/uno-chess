// Minimal Upstash/Vercel-KV REST client (no dependencies).
// Env vars (any one pair works): UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN  or  KV_REST_API_URL / KV_REST_API_TOKEN
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function call(path, body) {
  if (!URL_ || !TOKEN) throw new Error('Database not configured');
  const r = await fetch(URL_ + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'redis error');
  return j;
}
const redis = async (cmd) => (await call('', cmd)).result;
const pipe = async (cmds) => (await call('/pipeline', cmds)).map((x) => x.result);

function cors(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return true; }
  return false;
}
// Fixed-window rate limit. Returns true when the caller is over the limit.
async function limited(key, max, ttl) {
  const [n] = await pipe([['INCR', key], ['EXPIRE', key, String(ttl), 'NX']]);
  return n > max;
}
const ipOf = (req) => String((req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || 'x').trim().slice(0, 64).replace(/[^0-9a-fA-F:.]/g, '_');
const clean = (n) => String(n || '').replace(/[<>&"'`]/g, '').slice(0, 16) || 'Player';
// Never leak upstream/internal error text to clients.
function fail(res, e) {
  console.error('api error:', e && e.message);
  res.status(503).json({ error: String(e && e.message) === 'Database not configured' ? 'Database not configured' : 'Service unavailable' });
}
module.exports = { redis, pipe, cors, clean, limited, ipOf, fail };
