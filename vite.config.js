import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

// Local dev middleware matching the Vercel /api/* endpoints 1-to-1
function storePersistencePlugin() {
  const dataDir = path.resolve(process.cwd(), 'public', 'data');
  const dataFile = path.join(dataDir, 'store-data.json');

  const readFileData = () => {
    if (!fs.existsSync(dataFile)) return null;
    try {
      return JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
    } catch {
      return null;
    }
  };

  const writeFileData = (data) => {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf-8');
  };

  const sanitizeForPublic = (data) => {
    if (!data) return null;
    const { adminPassword, ...safeSettings } = data.settings || {};
    return {
      settings: safeSettings,
      categories: data.categories,
      products: data.products,
      builderConfig: data.builderConfig,
    };
  };

  return {
    name: 'miel-store-persistence',
    configureServer(server) {
      // Public storefront read
      server.middlewares.use('/api/store-data', (req, res, next) => {
        if (req.method !== 'GET') return next();
        const data = readFileData();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            cloudConnected: true,
            found: Boolean(data),
            data: sanitizeForPublic(data),
          })
        );
      });

      // Public buyer order submission
      server.middlewares.use('/api/orders', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        try {
          const order = await readJsonBody(req);
          const current = readFileData() || {};
          const nextOrders = [
            order,
            ...(Array.isArray(current.orders) ? current.orders : []),
          ].slice(0, 300);
          writeFileData({ ...current, orders: nextOrders });
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: true, cloudConnected: true }));
        } catch (err) {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: err.message }));
        }
      });

      // Protected Admin API
      server.middlewares.use('/api/admin', async (req, res, next) => {
        const current = readFileData();
        const provided = String(req.headers['x-admin-password'] || '').trim();
        const expected = String(current?.settings?.adminPassword || 'miel2026').trim();

        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (!provided || provided !== expected) {
          res.statusCode = 401;
          res.end(JSON.stringify({ ok: false, error: 'Contraseña incorrecta' }));
          return;
        }

        if (req.method === 'GET') {
          res.end(
            JSON.stringify({
              ok: true,
              cloudConnected: true,
              found: Boolean(current),
              data: current,
            })
          );
          return;
        }

        if (req.method === 'POST') {
          try {
            const nextData = await readJsonBody(req);
            writeFileData(nextData);
            res.end(JSON.stringify({ ok: true, cloudConnected: true }));
          } catch (err) {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: err.message }));
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), storePersistencePlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
