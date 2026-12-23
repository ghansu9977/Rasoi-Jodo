import { getDb } from './lib/mongodb.js';

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const ordersCol = db.collection('orders');

    if (req.method === 'GET') {
      const { scope, phone, userId } = req.query || {};
      let filter = {};
      if (scope !== 'admin') {
        if (userId) {
          filter = { $or: [{ userId: String(userId) }, ...(phone ? [{ phone: String(phone) }] : [])] };
        } else if (phone) {
          filter = { phone: String(phone) };
        } else {
          return res.status(200).json({ orders: [] });
        }
      }
      const list = await ordersCol.find(filter).sort({ createdAtTs: -1 }).toArray();
      const cleaned = list.map(({ _id, ...rest }) => rest);
      return res.status(200).json({ orders: cleaned });
    }

    if (req.method === 'POST') {
      const order = req.body?.order;
      if (!order || !order.id) {
        return res.status(400).json({ error: 'Valid order payload required.' });
      }
      const doc = {
        ...order,
        createdAtTs: order.createdAtTs || Date.now(),
      };
      await ordersCol.insertOne(doc);
      const { _id, ...safeOrder } = doc;
      return res.status(201).json({ order: safeOrder });
    }

    if (req.method === 'PATCH') {
      const { id, updates } = req.body || {};
      if (!id || !updates) {
        return res.status(400).json({ error: 'Order id and updates required.' });
      }
      await ordersCol.updateOne({ id: String(id) }, { $set: updates });
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const clearAll = req.query?.all === 'true' || req.body?.all === true;
      if (clearAll) {
        await ordersCol.deleteMany({});
        return res.status(200).json({ ok: true, cleared: true });
      }
      const id = req.query?.id || req.body?.id;
      if (!id) {
        return res.status(400).json({ error: 'Order id required.' });
      }
      await ordersCol.deleteOne({ id: String(id) });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    if (err.code === 'MONGODB_NOT_CONFIGURED') {
      return res.status(503).json({ error: 'Database not configured yet', code: 'MONGODB_NOT_CONFIGURED' });
    }
    return res.status(500).json({ error: 'Orders API error' });
  }
}
