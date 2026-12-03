import { readCloudStore, writeCloudStore } from './_storage.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const order = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!order || !order.id || !order.customerName) {
      return res.status(400).json({ error: 'Pedido incompleto' });
    }

    const { configured, data } = await readCloudStore();
    if (!configured) {
      return res.status(200).json({ ok: true, cloudConnected: false });
    }

    const base = data || {};
    const nextOrders = [order, ...(Array.isArray(base.orders) ? base.orders : [])].slice(
      0,
      300
    );
    await writeCloudStore({ ...base, orders: nextOrders });
    return res.status(200).json({ ok: true, cloudConnected: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
