import { readCloudStore, sanitizeForPublic } from './_storage.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { configured, data } = await readCloudStore();
    return res.status(200).json({
      cloudConnected: configured,
      found: Boolean(data),
      data: sanitizeForPublic(data),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
