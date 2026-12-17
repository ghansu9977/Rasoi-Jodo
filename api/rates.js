import { getDb } from './lib/mongodb.js';

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const ratesCol = db.collection('rates');

    if (req.method === 'GET') {
      const doc = await ratesCol.findOne({ _id: 'master_rates' });
      return res.status(200).json({ rates: doc?.rates || {} });
    }

    if (req.method === 'POST') {
      const rates = req.body?.rates;
      if (!rates || typeof rates !== 'object') {
        return res.status(400).json({ error: 'Valid rates object required.' });
      }
      await ratesCol.updateOne(
        { _id: 'master_rates' },
        { $set: { rates, updatedAt: new Date().toISOString() } },
        { upsert: true }
      );
      return res.status(200).json({ ok: true, rates });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    if (err.code === 'MONGODB_NOT_CONFIGURED') {
      return res.status(503).json({ error: 'Database not configured yet', code: 'MONGODB_NOT_CONFIGURED' });
    }
    return res.status(500).json({ error: 'Rates API error' });
  }
}
