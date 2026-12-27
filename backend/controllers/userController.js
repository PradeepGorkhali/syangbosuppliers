import { db, saveDb, getIsMongoConnected } from '../config/db.js';
import { User } from '../models/schemas.js';
import { hashPassword, verifyPassword, sanitizeUser, signToken, setSessionCookie, clearSessionCookie, extractAuthUser } from '../utils/auth.js';

const SUPER_ADMIN_EMAIL = 'adhikaripradeep11@gmail.com';
const VALID_ROLES = ['admin', 'technician', 'sales_person', 'customer_support', 'order_management', 'customer'];

export async function listUsers(req, res) {
  const roleFilter = req.query.role ? String(req.query.role).trim() : '';
  let users = [...db.users];
  try {
    if (getIsMongoConnected()) {
      const mongoUsers = await User.find();
      if (mongoUsers.length > 0) users = mongoUsers;
    }
  } catch {}

  if (roleFilter) {
    users = users.filter(u => u.role === roleFilter);
  }
  res.json(users.map(sanitizeUser));
}

export async function syncUser(req, res) {
  const cleanEmail = String(req.body.email || '').trim().toLowerCase();
  if (!cleanEmail) return res.status(400).json({ error: 'Email is required' });

  const name = String(req.body.name || cleanEmail.split('@')[0]).trim();
  const uid = String(req.body.uid || 'u-' + Date.now()).trim();
  const phone = String(req.body.phone || '').trim();
  const isSuperAdmin = cleanEmail === SUPER_ADMIN_EMAIL;

  try {
    if (getIsMongoConnected()) {
      let user = await User.findOne({ email: cleanEmail });
      if (!user) {
        user = await User.create({
          uid,
          email: cleanEmail,
          name,
          role: isSuperAdmin ? 'admin' : 'customer',
          phone
        });
      } else if (isSuperAdmin && user.role !== 'admin') {
        user.role = 'admin';
        await user.save();
      }
      const token = signToken(user);
      setSessionCookie(res, token, req);
      return res.json({ ...sanitizeUser(user), token });
    }
  } catch {}

  let user = db.users.find(u => String(u.email || '').toLowerCase() === cleanEmail);
  if (!user) {
    user = {
      uid,
      email: cleanEmail,
      username: cleanEmail.split('@')[0],
      name,
      role: isSuperAdmin ? 'admin' : 'customer',
      phone,
      address: '',
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    saveDb();
  } else if (isSuperAdmin && user.role !== 'admin') {
    user.role = 'admin';
    saveDb();
  }
  const token = signToken(user);
  setSessionCookie(res, token, req);
  res.json({ ...sanitizeUser(user), token });
}

export async function registerUser(req, res) {
  const cleanEmail = String(req.body.email || '').trim().toLowerCase();
  const name = String(req.body.name || '').trim();
  const phone = String(req.body.phone || '').trim();
  const password = String(req.body.password || '');

  if (!cleanEmail || !password || password.length < 4) {
    return res.status(400).json({ error: 'Valid email and password (min 4 characters) are required' });
  }

  const existing = db.users.find(u => String(u.email || '').toLowerCase() === cleanEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const newUser = {
    uid: 'u-' + Date.now(),
    email: cleanEmail,
    username: cleanEmail.split('@')[0],
    name: name || cleanEmail.split('@')[0],
    role: cleanEmail === SUPER_ADMIN_EMAIL ? 'admin' : 'customer',
    phone,
    address: '',
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };

  try {
    if (getIsMongoConnected()) await User.create(newUser);
  } catch {}
  db.users.push(newUser);
  saveDb();

  const token = signToken(newUser);
  setSessionCookie(res, token, req);
  res.status(201).json({ ...sanitizeUser(newUser), token });
}

export async function loginWithCredentials(req, res) {
  const identifier = String(req.body.identifier || req.body.email || req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!identifier || !password) {
    return res.status(400).json({ error: 'Username/Email and password are required' });
  }

  let user = db.users.find(
    u =>
      String(u.email || '').toLowerCase() === identifier ||
      String(u.username || '').toLowerCase() === identifier
  );

  try {
    if (getIsMongoConnected() && !user) {
      user = await User.findOne({
        $or: [{ email: identifier }, { username: identifier }]
      });
    }
  } catch {}

  if (!user) {
    return res.status(401).json({ error: 'Account not found. Check your username/email.' });
  }

  // Primary Admin support when signing in via password if env passcode or passwordHash exists
  if (String(user.email || '').toLowerCase() === SUPER_ADMIN_EMAIL) {
    if (process.env.ADMIN_PASSCODE) {
      if (password !== process.env.ADMIN_PASSCODE) {
        return res.status(401).json({ error: 'Invalid admin password' });
      }
    } else if (user.passwordHash) {
      if (!verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: 'Invalid admin password' });
      }
    }
  } else {
    if (!user.passwordHash) {
      return res.status(401).json({
        error: 'No password configured for this account. Please sign in with Google or ask Admin to set a password.'
      });
    }
    if (!verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
  }

  const token = signToken(user);
  setSessionCookie(res, token, req);
  res.json({ ...sanitizeUser(user), token });
}

export async function getCurrentUser(req, res) {
  const authUser = extractAuthUser(req);
  if (!authUser) {
    if (req.headers.cookie && req.headers.cookie.includes('syangbo_token=')) {
      clearSessionCookie(res, req);
    }
    return res.json({ authenticated: false, user: null });
  }
  const user = db.users.find(
    u => u.uid === authUser.uid || String(u.email || '').toLowerCase() === String(authUser.email || '').toLowerCase()
  );
  if (!user) {
    clearSessionCookie(res, req);
    return res.json({ authenticated: false, user: null });
  }
  const token = signToken(user);
  setSessionCookie(res, token, req);
  res.json({ ...sanitizeUser(user), authenticated: true, token });
}

export function logoutUser(req, res) {
  clearSessionCookie(res, req);
  res.json({ success: true });
}

export async function createUser(req, res) {
  const cleanEmail = String(req.body.email || '').trim().toLowerCase();
  const cleanUsername = String(req.body.username || '').trim().toLowerCase();
  const name = String(req.body.name || '').trim();
  const phone = String(req.body.phone || '').trim();
  const address = String(req.body.address || '').trim();
  const specialty = String(req.body.specialty || '').trim();
  const password = String(req.body.password || '');
  const requestedRole = String(req.body.role || 'customer').trim();

  if (!name) return res.status(400).json({ error: 'Full name is required' });
  if (!cleanEmail && !cleanUsername) {
    return res.status(400).json({ error: 'Email or Username is required' });
  }
  if (!VALID_ROLES.includes(requestedRole)) {
    return res.status(400).json({ error: 'Invalid role selected' });
  }

  const duplicate = db.users.find(
    u =>
      (cleanEmail && String(u.email || '').toLowerCase() === cleanEmail) ||
      (cleanUsername && String(u.username || '').toLowerCase() === cleanUsername)
  );
  if (duplicate) {
    return res.status(409).json({ error: 'A user with that email or username already exists' });
  }

  const assignedRole = cleanEmail === SUPER_ADMIN_EMAIL ? 'admin' : requestedRole;
  const generatedEmail = cleanEmail || `${cleanUsername}@syangbosuppliers.local`;

  const newUser = {
    uid: 'u-' + Date.now(),
    email: generatedEmail,
    username: cleanUsername || generatedEmail.split('@')[0],
    name,
    role: assignedRole,
    phone,
    address,
    specialty,
    ...(password ? { passwordHash: hashPassword(password) } : {}),
    createdAt: new Date().toISOString()
  };

  try {
    if (getIsMongoConnected()) await User.create(newUser);
  } catch {}
  db.users.push(newUser);
  saveDb();

  res.status(201).json(sanitizeUser(newUser));
}

export async function updateUser(req, res) {
  const targetId = decodeURIComponent(String(req.params.id || '')).trim();
  const idx = db.users.findIndex(
    u => u.uid === targetId || String(u.email || '').toLowerCase() === targetId.toLowerCase()
  );

  if (idx === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const existing = db.users[idx];
  const isSuperAdmin = String(existing.email || '').toLowerCase() === SUPER_ADMIN_EMAIL;

  const nextRole = req.body.role ? String(req.body.role).trim() : existing.role;
  if (isSuperAdmin && nextRole !== 'admin') {
    return res.status(403).json({ error: 'Primary admin role cannot be changed' });
  }
  if (!VALID_ROLES.includes(nextRole)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  const cleanUsername = req.body.username !== undefined ? String(req.body.username).trim().toLowerCase() : existing.username;
  const cleanEmail = req.body.email !== undefined ? String(req.body.email).trim().toLowerCase() : existing.email;

  if (isSuperAdmin && cleanEmail !== SUPER_ADMIN_EMAIL) {
    return res.status(403).json({ error: 'Primary admin email cannot be changed' });
  }

  const duplicate = db.users.find(
    (u, i) =>
      i !== idx &&
      ((cleanEmail && String(u.email || '').toLowerCase() === cleanEmail) ||
        (cleanUsername && String(u.username || '').toLowerCase() === cleanUsername))
  );
  if (duplicate) {
    return res.status(409).json({ error: 'Email or username is already in use by another user' });
  }

  const updates = {
    name: req.body.name !== undefined ? String(req.body.name).trim() : existing.name,
    email: cleanEmail,
    username: cleanUsername,
    phone: req.body.phone !== undefined ? String(req.body.phone).trim() : existing.phone,
    address: req.body.address !== undefined ? String(req.body.address).trim() : existing.address,
    specialty: req.body.specialty !== undefined ? String(req.body.specialty).trim() : existing.specialty,
    role: nextRole
  };

  if (req.body.password && String(req.body.password).trim().length > 0) {
    updates.passwordHash = hashPassword(String(req.body.password));
  }

  db.users[idx] = { ...existing, ...updates };
  saveDb();

  try {
    if (getIsMongoConnected()) {
      await User.findOneAndUpdate({ uid: existing.uid }, updates);
    }
  } catch {}

  res.json(sanitizeUser(db.users[idx]));
}

export async function updateUserRole(req, res) {
  const role = String(req.body.role || '').trim();
  const targetEmail = decodeURIComponent(String(req.params.email || '')).toLowerCase();

  if (targetEmail === SUPER_ADMIN_EMAIL && role !== 'admin') {
    return res.status(403).json({ error: 'Primary admin role cannot be revoked' });
  }
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }

  try {
    if (getIsMongoConnected()) {
      const updated = await User.findOneAndUpdate({ email: targetEmail }, { role }, { new: true });
      if (updated) return res.json(sanitizeUser(updated));
    }
  } catch {}

  const user = db.users.find(u => String(u.email || '').toLowerCase() === targetEmail);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.role = role;
  saveDb();
  res.json(sanitizeUser(user));
}

export async function deleteUser(req, res) {
  const targetId = decodeURIComponent(String(req.params.id || '')).trim();
  const user = db.users.find(
    u => u.uid === targetId || String(u.email || '').toLowerCase() === targetId.toLowerCase()
  );

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  if (String(user.email || '').toLowerCase() === SUPER_ADMIN_EMAIL) {
    return res.status(403).json({ error: 'Primary admin account cannot be deleted' });
  }

  db.users = db.users.filter(u => u.uid !== user.uid);
  saveDb();

  try {
    if (getIsMongoConnected()) await User.findOneAndDelete({ uid: user.uid });
  } catch {}

  res.json({ success: true });
}
