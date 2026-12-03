# 🌸 Miel de Pétalos SHOP — Flores Eternas de Limpiapipas

Tienda web artesanal de flores hechas a mano con limpiapipas, con **Estudio Interactivo «Arma tu Ramo»**, conexión directa a **WhatsApp** y **Panel Administrador privado (`/admin`)** listo para **Vercel**.

## Rutas separadas
- **`/`** — Tienda pública para compradores (catálogo, Arma tu Ramo, carrito y pedidos a WhatsApp).
- **`/admin`** — Panel privado del administrador protegido por clave (clave inicial: `miel2026`).

## Ejecutar en local
```bash
npm install
npm run dev
```
- Tienda compradores: `http://localhost:5173/`
- Panel administrador: `http://localhost:5173/admin`

## Publicar en Vercel (gratis)
1. Sube este repositorio a **GitHub**.
2. En **Vercel**, haz clic en **Add New → Project**, importa el repositorio y pulsa **Deploy**.
3. Para sincronizar productos, precios, WhatsApp y pedidos entre todos los dispositivos:
   - En tu proyecto de Vercel ve a **Storage → Create Database → Upstash Redis (Free)** y conéctalo al proyecto.
   - Haz **Redeploy** desde la pestaña **Deployments**.
4. Ingresa a `https://tu-dominio.vercel.app/admin`, inicia sesión con `miel2026`, configura tu número real de WhatsApp y cambia tu contraseña.
