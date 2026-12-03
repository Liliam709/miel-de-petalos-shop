// Helper for Vercel + Upstash Redis / Vercel KV REST API (zero external packages needed)
const STORE_KEY = 'miel_de_petalos:store_v1';

export function getRedisConfig() {
  // 1. Check standard env variable names first
  let url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.STORAGE_REST_API_URL ||
    process.env.STORAGE_KV_REST_API_URL ||
    '';
  let token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.STORAGE_REST_API_TOKEN ||
    process.env.STORAGE_KV_REST_API_TOKEN ||
    '';

  // 2. Auto-detect any custom Vercel prefix (e.g. CUSTOM_KV_REST_API_URL / CUSTOM_REST_API_URL)
  if (!url || !token) {
    for (const [key, val] of Object.entries(process.env)) {
      if (!val) continue;
      if (key.endsWith('_REST_API_URL')) {
        const prefix = key.slice(0, -'_REST_API_URL'.length);
        const matchingToken = process.env[`${prefix}_REST_API_TOKEN`];
        if (matchingToken) {
          url = val;
          token = matchingToken;
          break;
        }
      }
      if (key.endsWith('_REST_URL')) {
        const prefix = key.slice(0, -'_REST_URL'.length);
        const matchingToken = process.env[`${prefix}_REST_TOKEN`];
        if (matchingToken) {
          url = val;
          token = matchingToken;
          break;
        }
      }
    }
  }

  return { url: url.replace(/\/+$/, ''), token, configured: Boolean(url && token) };
}

function unwrapJsonValue(raw) {
  let value = raw;
  let attempts = 0;
  while (typeof value === 'string' && attempts < 4) {
    attempts += 1;
    try {
      const parsed = JSON.parse(value);
      if (parsed === value) break;
      value = parsed;
    } catch {
      break;
    }
  }
  return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
}

export async function readCloudStore() {
  const { url, token, configured } = getRedisConfig();
  if (!configured) return { configured: false, data: null };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['GET', STORE_KEY]),
  });
  if (!res.ok) {
    throw new Error(`Redis GET failed (${res.status})`);
  }
  const payload = await res.json();
  if (!payload || payload.result == null) {
    return { configured: true, data: null };
  }
  const data = unwrapJsonValue(payload.result);
  return { configured: true, data };
}

export async function writeCloudStore(data) {
  const { url, token, configured } = getRedisConfig();
  if (!configured) return { configured: false };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', STORE_KEY, JSON.stringify(data)]),
  });
  if (!res.ok) {
    throw new Error(`Redis SET failed (${res.status})`);
  }
  return { configured: true };
}

export function sanitizeForPublic(data) {
  if (!data || typeof data !== 'object') return null;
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
