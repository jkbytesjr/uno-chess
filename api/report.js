// A game result only counts when BOTH players report matching results for the same game id.
const { redis, pipe, cors, clean, limited, ipOf, fail } = require('./_redis');
const ID = /^[A-Za-z0-9_-]{8,48}$/;
const GID = /^[A-Za-z0-9_-]{6,48}$/;
const K = 32;

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    // anti-abuse: cap requests per IP, and games between the same two ids per day
    if (await limited('rl:rep:' + ipOf(req), 30, 3600)) return res.status(429).json({ error: 'Too many requests' });
    let b = req.body;
    if (typeof b === 'string') { if (b.length > 2000) return res.status(413).json({ error: 'too large' }); b = JSON.parse(b); }
    if (!b || typeof b !== 'object' || Array.isArray(b)) return res.status(400).json({ error: 'bad request' });
    const { gid, pid, oid, result } = b || {};
    if (!GID.test(gid || '') || !ID.test(pid || '') || !ID.test(oid || '') || pid === oid ||
        !['win', 'loss', 'draw'].includes(result)) return res.status(400).json({ error: 'bad request' });
    const name = clean(b.name);

    await redis(['SET', `r:${gid}:${pid}`, JSON.stringify({ o: oid, r: result, n: name }), 'EX', '86400']);
    const other = await redis(['GET', `r:${gid}:${oid}`]);
    if (!other) return res.status(200).json({ ok: true, pending: true });
    const o = typeof other === 'string' ? JSON.parse(other) : other;
    const consistent = o.o === pid && (
      (result === 'win' && o.r === 'loss') || (result === 'loss' && o.r === 'win') || (result === 'draw' && o.r === 'draw'));
    if (!consistent) return res.status(409).json({ ok: false, error: 'results do not match' });

    const first = await redis(['SET', `done:${gid}`, '1', 'NX', 'EX', '604800']);
    if (!first) return res.status(200).json({ ok: true, applied: false });
    // the same two players can only move each other's rating 4 times a day (limits win-trading)
    const pair = [pid, oid].sort().join(':');
    if (await limited('pair:' + pair, 4, 86400)) return res.status(200).json({ ok: true, applied: false, reason: 'daily limit for this pair' });

    const [eA, eB] = await pipe([['HGET', 'p:' + pid, 'elo'], ['HGET', 'p:' + oid, 'elo']]);
    const ra = +eA || 1000, rb = +eB || 1000;
    const sA = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
    const expA = 1 / (1 + Math.pow(10, (rb - ra) / 400));
    const na = Math.round(ra + K * (sA - expA));
    const nb = Math.round(rb + K * ((1 - sA) - (1 - expA)));
    const col = (r) => (r === 'win' ? 'w' : r === 'loss' ? 'l' : 'd');
    const ca = col(result), cb = col(o.r);
    await pipe([
      ['HSET', 'p:' + pid, 'name', name, 'elo', String(na)], ['HINCRBY', 'p:' + pid, ca, '1'], ['ZADD', 'lb', String(na), pid],
      ['HSET', 'p:' + oid, 'name', clean(o.n), 'elo', String(nb)], ['HINCRBY', 'p:' + oid, cb, '1'], ['ZADD', 'lb', String(nb), oid],
    ]);
    res.status(200).json({ ok: true, applied: true, elo: na });
  } catch (e) {
    fail(res, e);
  }
};
