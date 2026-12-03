// Helper for Vercel + Upstash Redis / Vercel KV REST API (zero external packages needed)
const STORE_KEY = 'miel_de_petalos:store_v1';

export function getRedisConfig() {
  const url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    '';
  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    '';
  return { url, token, configured: Boolean(url && token) };
}

export async function readCloudStore() {
  const { url, token, configured } = getRedisConfig();
  if (!configured) return { configured: false, data: null };

  const res = await fetch(`${url}/get/${encodeURIComponent(STORE_KEY)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`Redis GET failed (${res.status})`);
  }
  const payload = await res.json();
  if (!payload || payload.result == null) {
    return { configured: true, data: null };
  }
  const data =
    typeof payload.result === 'string' ? JSON.parse(payload.result) : payload.result;
  return { configured: true, data };
}

export async function writeCloudStore(data) {
  const { url, token, configured } = getRedisConfig();
  if (!configured) return { configured: false };

  const res = await fetch(`${url}/set/${encodeURIComponent(STORE_KEY)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(JSON.stringify(data)),
  });
  if (!res.ok) {
    throw new Error(`Redis SET failed (${res.status})`);
  }
  return { configured: true };
}

export function sanitizeForPublic(data) {
  if (!data) return null;
  const { adminPassword, ...safeSettings } = data.settings || {};
  return {
    settings: safeSettings,
    categories: data.categories,
    products: data.products,
    builderConfig: data.builderConfig,
  };
}

export function verifyAdminPassword(provided, storeData) {
  const expected =
    storeData?.settings?.adminPassword ||
    process.env.ADMIN_PASSWORD ||
    'miel2026';
  return Boolean(provided && String(provided).trim() === String(expected).trim());
}
