import crypto from 'node:crypto';
import { getDb } from './lib/mongodb.js';

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { mode, name, phone, password, location } = req.body || {};
    const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
    if (cleanPhone.length < 10 || !password || String(password).length < 4) {
      return res.status(400).json({ error: 'Valid 10-digit phone and 4+ char password required.' });
    }

    const db = await getDb();
    const users = db.collection('users');

    if (mode === 'signup') {
      if (!name || !String(name).trim()) {
        return res.status(400).json({ error: 'Name is required for sign up.' });
      }
      const existing = await users.findOne({ phone: cleanPhone });
      if (existing) {
        return res.status(409).json({ error: 'This mobile number is already registered. Please login.' });
      }

      const userDoc = {
        id: `USR-${Date.now()}`,
        name: String(name).trim(),
        phone: cleanPhone,
        location: String(location || 'Indore, Madhya Pradesh').trim(),
        passwordHash: hashPassword(String(password)),
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
      await users.insertOne(userDoc);
      const { passwordHash: _ph, _id, ...safeUser } = userDoc;
      return res.status(201).json({ user: safeUser });
    }

    // login
    const user = await users.findOne({ phone: cleanPhone });
    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid mobile number or PIN/password.' });
    }

    const { passwordHash: _ph, _id, ...safeUser } = user;
    return res.status(200).json({ user: safeUser });
  } catch (err) {
    if (err.code === 'MONGODB_NOT_CONFIGURED') {
      return res.status(503).json({ error: 'Database not configured yet', code: 'MONGODB_NOT_CONFIGURED' });
    }
    return res.status(500).json({ error: 'Authentication error' });
  }
}
