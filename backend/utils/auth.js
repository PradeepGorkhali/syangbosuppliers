import crypto from 'crypto';

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret() {
  return process.env.SESSION_SECRET || EPHEMERAL_SESSION_SECRET;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function sanitizeUser(user) {
  if (!user) return null;
  const plain = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  const hasPassword = Boolean(plain.passwordHash);
  delete plain.passwordHash;
  delete plain._id;
  delete plain.__v;
  return { ...plain, hasPassword };
}

export function signToken(user) {
  const payload = {
    uid: user.uid,
    email: user.email,
    username: user.username || '',
    name: user.name,
    role: user.role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  try {
    const [encoded, sig] = token.split('.');
    const expected = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function extractAuthUser(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const verified = verifyToken(token);
    if (verified) return verified;
  }
  const rawCookie = req.headers.cookie || '';
  if (rawCookie) {
    const cookies = rawCookie.split(';').map(part => part.trim());
    const match = cookies.find(c => c.startsWith('syangbo_token='));
    if (match) {
      const token = decodeURIComponent(match.slice('syangbo_token='.length));
      const verified = verifyToken(token);
      if (verified) return verified;
    }
  }
  return null;
}

export function setSessionCookie(res, token, req) {
  const isHttps = Boolean(
    req?.secure ||
    String(req?.headers?.['x-forwarded-proto'] || '').includes('https') ||
    process.env.NODE_ENV === 'production'
  );
  res.cookie('syangbo_token', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    ...(isHttps ? { partitioned: true } : {}),
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

export function clearSessionCookie(res, req) {
  const isHttps = Boolean(
    req?.secure ||
    String(req?.headers?.['x-forwarded-proto'] || '').includes('https') ||
    process.env.NODE_ENV === 'production'
  );
  res.clearCookie('syangbo_token', {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    ...(isHttps ? { partitioned: true } : {})
  });
}

export function requireAuth(req, res, next) {
  const user = extractAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.authUser = user;
  next();
}

export function requireAdmin(req, res, next) {
  const user = extractAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  req.authUser = user;
  next();
}

export function requireStaff(req, res, next) {
  const user = extractAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const allowed = ['admin', 'sales_person', 'customer_support', 'order_management', 'technician'];
  if (!allowed.includes(user.role)) {
    return res.status(403).json({ error: 'Staff or technician access required' });
  }
  req.authUser = user;
  next();
}
