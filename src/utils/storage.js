import { DEFAULT_STORE_DATA } from '../data/defaultStore';

const STORAGE_KEY = 'miel_de_petalos_store_v1';

export function mergeWithDefaults(parsed) {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_STORE_DATA;
  return {
    settings: { ...DEFAULT_STORE_DATA.settings, ...(parsed.settings || {}) },
    categories:
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : DEFAULT_STORE_DATA.categories,
    products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_STORE_DATA.products,
    builderConfig: {
      ...DEFAULT_STORE_DATA.builderConfig,
      ...(parsed.builderConfig || {}),
    },
    orders: Array.isArray(parsed.orders) ? parsed.orders : DEFAULT_STORE_DATA.orders,
  };
}

export function loadLocalStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_DATA;
    return mergeWithDefaults(JSON.parse(raw));
  } catch {
    return DEFAULT_STORE_DATA;
  }
}

export function saveLocalStore(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('No se pudo guardar en localStorage:', err);
  }
}

// Public fetch for buyers (never receives adminPassword or other customers' orders)
export async function fetchPublicStoreData() {
  try {
    const res = await fetch('/api/store-data', { cache: 'no-store' });
    if (res.ok) {
      const payload = await res.json();
      if (payload?.found && payload.data) {
        return {
          cloudConnected: Boolean(payload.cloudConnected),
          data: mergeWithDefaults(payload.data),
        };
      }
      return { cloudConnected: Boolean(payload?.cloudConnected), data: null };
    }
  } catch {
    // fallback below
  }
  return { cloudConnected: false, data: null };
}

// Public buyer order logger
export async function submitBuyerOrder(order) {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    if (res.ok) {
      const json = await res.json();
      return { ok: true, cloudConnected: Boolean(json.cloudConnected) };
    }
  } catch {
    // ignore offline error
  }
  return { ok: false, cloudConnected: false };
}

// Protected Admin login & full data fetch (includes orders)
export async function fetchAdminStoreData(password) {
  try {
    const res = await fetch('/api/admin', {
      method: 'GET',
      cache: 'no-store',
      headers: { 'x-admin-password': password },
    });
    if (res.status === 401) {
      return { ok: false, unauthorized: true };
    }
    if (res.ok) {
      const payload = await res.json();
      return {
        ok: true,
        cloudConnected: Boolean(payload.cloudConnected),
        data: payload.found && payload.data ? mergeWithDefaults(payload.data) : null,
      };
    }
  } catch {
    // fallback to local password check if running purely static without API
  }
  const local = loadLocalStore();
  if (String(password).trim() === String(local.settings.adminPassword || 'miel2026').trim()) {
    return { ok: true, cloudConnected: false, data: local };
  }
  return { ok: false, unauthorized: true };
}

// Protected Admin save
export async function saveAdminStoreData(data, password) {
  saveLocalStore(data);
  try {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-password': password,
      },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const payload = await res.json();
      return { ok: true, cloudConnected: Boolean(payload.cloudConnected) };
    }
  } catch {
    // fallback saved in localStorage
  }
  return { ok: true, cloudConnected: false };
}

export function compressImageFile(file, maxWidth = 900, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
