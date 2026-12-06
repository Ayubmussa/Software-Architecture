const crypto = require('crypto');

// Only the gateway may call this service: it sends the shared key in X-Internal-Key.
function requireInternalKey(req, res, next) {
  const expected = process.env.INTERNAL_API_KEY;
  if (!expected) {
    return res.status(503).json({ message: 'INTERNAL_API_KEY is not configured' });
  }
  const given = Buffer.from(String(req.header('x-internal-key') || ''));
  const want = Buffer.from(expected);
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
    return res.status(401).json({ message: 'Missing or wrong internal key' });
  }
  return next();
}

module.exports = requireInternalKey;
