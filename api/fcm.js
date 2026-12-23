import admin from 'firebase-admin';
import { getDb } from './lib/mongodb.js';

function getFirebaseMessaging() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawJson) return null;

  if (!admin.apps.length) {
    const serviceAccount = JSON.parse(rawJson);
    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }
  return admin.messaging();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { action } = req.body || {};
    const db = await getDb();
    const tokensCol = db.collection('fcm_tokens');

    if (action === 'register') {
      const { token, role = 'customer', userId = null, phone = null } = req.body || {};
      if (!token) {
        return res.status(400).json({ error: 'FCM token required.' });
      }
      await tokensCol.updateOne(
        { token: String(token) },
        {
          $set: {
            token: String(token),
            role: String(role),
            userId: userId ? String(userId) : null,
            phone: phone ? String(phone) : null,
            updatedAt: new Date().toISOString(),
          },
        },
        { upsert: true }
      );
      return res.status(200).json({ ok: true });
    }

    if (action === 'send') {
      const messaging = getFirebaseMessaging();
      if (!messaging) {
        return res.status(200).json({ ok: false, skipped: 'FIREBASE_SERVICE_ACCOUNT_JSON not set' });
      }

      const { targetRole, targetUserId, targetPhone, title, body, url = '/' } = req.body || {};
      let filter = {};
      if (targetRole === 'admin') {
        filter = { role: 'admin' };
      } else if (targetRole === 'customer') {
        filter = { role: 'customer' };
      } else if (targetUserId || targetPhone) {
        filter = {
          $or: [
            ...(targetUserId ? [{ userId: String(targetUserId) }] : []),
            ...(targetPhone ? [{ phone: String(targetPhone) }] : []),
          ],
        };
      } else {
        return res.status(400).json({ error: 'Target required.' });
      }

      const docs = await tokensCol.find(filter).toArray();
      const tokenList = docs.map((d) => d.token).filter(Boolean);
      if (tokenList.length === 0) {
        return res.status(200).json({ ok: true, sent: 0 });
      }

      const response = await messaging.sendEachForMulticast({
        tokens: tokenList,
        notification: {
          title: String(title || 'Rasoi Jodo'),
          body: String(body || 'New update'),
        },
        data: {
          url: String(url),
        },
      });

      // Clean up invalid tokens
      const invalidTokens = [];
      response.responses.forEach((r, idx) => {
        if (!r.success) invalidTokens.push(tokenList[idx]);
      });
      if (invalidTokens.length > 0) {
        await tokensCol.deleteMany({ token: { $in: invalidTokens } });
      }

      return res.status(200).json({
        ok: true,
        sent: response.successCount,
        failed: response.failureCount,
      });
    }

    return res.status(400).json({ error: 'Invalid action.' });
  } catch (err) {
    if (err.code === 'MONGODB_NOT_CONFIGURED') {
      return res.status(503).json({ error: 'Database not configured yet', code: 'MONGODB_NOT_CONFIGURED' });
    }
    return res.status(500).json({ error: 'FCM API error' });
  }
}
