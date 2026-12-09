const { pipe, redis, cors } = require('./_redis');

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  try {
    const ids = (await redis(['ZREVRANGE', 'lb', '0', '49'])) || [];
    const rows = ids.length ? await pipe(ids.map((id) => ['HGETALL', 'p:' + id])) : [];
    const out = rows.map((flat) => {
      const h = {};
      for (let i = 0; i < flat.length; i += 2) h[flat[i]] = flat[i + 1];
      return { name: h.name, elo: +h.elo || 1000, w: +h.w || 0, l: +h.l || 0, d: +h.d || 0 };
    });
    res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');
    res.status(200).json({ rows: out });
  } catch (e) {
    res.status(503).json({ error: String(e.message || e) });
  }
};
