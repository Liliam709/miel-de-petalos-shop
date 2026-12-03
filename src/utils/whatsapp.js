export function formatPrice(amount, currencySymbol = 'S/') {
  const num = Number(amount || 0);
  return `${currencySymbol} ${num.toFixed(2)}`;
}

export function cleanWhatsAppPhone(countryCode, number) {
  const cc = String(countryCode || '').replace(/\D/g, '');
  const num = String(number || '').replace(/\D/g, '');
  if (!num) return '';
  if (num.startsWith(cc) && cc.length > 0 && num.length > 10) {
    return num;
  }
  return `${cc}${num}`;
}

export function buildWhatsAppUrl(countryCode, number, message) {
  const phone = cleanWhatsAppPhone(countryCode, number);
  const encoded = encodeURIComponent(message);
  if (!phone) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${phone}?text=${encoded}`;
}

export function buildQuickProductMessage(product, selectedColor, note, settings) {
  const currency = settings.currencySymbol || 'S/';
  const lines = [
    `🌸 *Hola ${settings.storeName}!*`,
    `Quisiera pedir este diseño de flores de limpiapipas:`,
    ``,
    `💐 *Producto:* ${product.name}`,
    selectedColor ? `🎨 *Color / Estilo:* ${selectedColor}` : null,
    `💰 *Precio:* ${formatPrice(product.price, currency)}`,
    note?.trim() ? `💌 *Dedicatoria / Nota:* "${note.trim()}"` : null,
    ``,
    `¿Me confirmas disponibilidad y fecha de entrega? ✨`,
  ].filter(Boolean);
  return lines.join('\n');
}

export function buildCustomBouquetMessage(bouquetItem, settings) {
  const currency = settings.currencySymbol || 'S/';
  const lines = [
    `🌸 *Hola ${settings.storeName}!*`,
    `Diseñé mi propio *Ramo Personalizado* en la web:`,
    ``,
    `💐 *${bouquetItem.name}*`,
    bouquetItem.details,
    `💰 *Precio estimado:* ${formatPrice(bouquetItem.price, currency)}`,
    ``,
    `¿Podemos coordinar mi pedido? ✨`,
  ];
  return lines.join('\n');
}

export function buildOrderWhatsAppMessage(order, settings) {
  const currency = settings.currencySymbol || 'S/';
  const itemLines = order.items.map((item, idx) => {
    const subtotal = item.price * item.quantity;
    const base = `${idx + 1}. *${item.name}* (x${item.quantity}) — ${formatPrice(subtotal, currency)}`;
    return item.details ? `${base}\n   _${item.details}_` : base;
  });

  const lines = [
    `🌸 *NUEVO PEDIDO — ${settings.storeName}* 🌸`,
    `🧾 *Código:* #${order.id}`,
    `👤 *Cliente:* ${order.customerName}`,
    ``,
    `🛍️ *Detalle del pedido:*`,
    ...itemLines,
    ``,
    order.shippingCost > 0
      ? `🚚 *Envío:* ${formatPrice(order.shippingCost, currency)}`
      : `🚚 *Envío:* Gratis / Recojo en tienda`,
    `✨ *TOTAL:* *${formatPrice(order.total, currency)}*`,
    ``,
    `📍 *Modalidad:* ${order.deliveryType}`,
    order.address ? `🏠 *Dirección / Referencia:* ${order.address}` : null,
    order.deliveryDate ? `📅 *Fecha deseada:* ${order.deliveryDate}` : null,
    `💳 *Método de pago:* ${order.paymentMethod}`,
    order.note ? `💌 *Nota / Dedicatoria:* "${order.note}"` : null,
    ``,
    `¡Gracias! Quedo atento(a) para confirmar mi pedido 💐`,
  ].filter(Boolean);

  return lines.join('\n');
}
