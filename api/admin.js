import { readCloudStore, writeCloudStore, verifyAdminPassword } from './_storage.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const providedPassword = req.headers['x-admin-password'] || '';

  try {
    const { configured, data } = await readCloudStore();

    if (!verifyAdminPassword(providedPassword, data)) {
      return res.status(401).json({ ok: false, error: 'Contraseña incorrecta' });
    }

    if (req.method === 'GET') {
      return res.status(200).json({
        ok: true,
        cloudConnected: configured,
        found: Boolean(data),
        data,
      });
    }

    if (req.method === 'POST') {
      const nextData = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!nextData || !nextData.settings || !Array.isArray(nextData.products)) {
        return res.status(400).json({ ok: false, error: 'Datos inválidos' });
      }
      if (!configured) {
        return res.status(200).json({ ok: true, cloudConnected: false });
      }
      await writeCloudStore(nextData);
      return res.status(200).json({ ok: true, cloudConnected: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
