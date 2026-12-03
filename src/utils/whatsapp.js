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

export function buildGeneralWhatsAppMessage(settings) {
  if (settings?.whatsappGreeting?.trim()) {
    return settings.whatsappGreeting.trim();
  }
  return `🌷✨ ¡Holaaa ${settings?.storeName || 'Miel de Pétalos'}! Acabo de entrar a su tienda web y me enamoré de sus flores de limpiapipas 💕 ¿Me ayudas con un pedido?`;
}

export function buildQuickProductMessage(product, selectedColor, note, settings) {
  const currency = settings.currencySymbol || 'S/';
  const lines = [
    `🌷✨ *¡Holaaa ${settings.storeName}!* ✨🌷`,
    `Me enamoré de este diseño en su tienda web y quiero pedirlo 💕`,
    ``,
    `╭────────────────────╮`,
    `💐 *Diseño:* ${product.name}`,
    selectedColor ? `🎨 *Color favorito:* ${selectedColor}` : null,
    `🏷️ *Precio:* ${formatPrice(product.price, currency)}`,
    note?.trim() ? `💌 *Dedicatoria:* "${note.trim()}"` : null,
    `╰────────────────────╯`,
    ``,
    `¿Me confirmas para cuándo lo tendrían listito? ¡Gracias! 🥰🌸`,
  ].filter(Boolean);
  return lines.join('\n');
}

export function buildCustomBouquetMessage(bouquetItem, settings) {
  const currency = settings.currencySymbol || 'S/';
  const lines = [
    `🎨🌸 *¡Holaaa ${settings.storeName}!* 🌸🎨`,
    `¡Acabo de diseñar mi propio *Ramo Soñado* en su Estudio *Arma tu Ramo*! ✨💕`,
    ``,
    `╭────────────────────╮`,
    `💐 *${bouquetItem.name}*`,
    `✨ *Mi combinación:*`,
    bouquetItem.details
      .split(' | ')
      .map((line) => `   • ${line}`)
      .join('\n'),
    `🏷️ *Total estimado:* ${formatPrice(bouquetItem.price, currency)}`,
    `╰────────────────────╯`,
    ``,
    `¿Podemos hacerlo realidad? ¡Me muero por verlo terminado! 🥰🌷`,
  ];
  return lines.join('\n');
}

export function buildOrderWhatsAppMessage(order, settings) {
  const currency = settings.currencySymbol || 'S/';
  const intro =
    settings?.whatsappOrderIntro?.trim() ||
    `🌸✨ ¡Holaaa ${settings.storeName}! Acabo de armar mi pedido en su web y estoy súper emocionad@ 💕`;
  const outro =
    settings?.whatsappOrderOutro?.trim() ||
    `💐 Quedo atent@ para confirmar el pago y coordinar la entrega. ¡Muchas gracias por crear con tanto amor! ✨🌷`;

  const itemLines = order.items.map((item, idx) => {
    const subtotal = item.price * item.quantity;
    const base = `🌷 *${idx + 1}. ${item.name}* (x${item.quantity}) — *${formatPrice(subtotal, currency)}*`;
    return item.details ? `${base}\n     ↳ _${item.details}_` : base;
  });

  const shippingLine =
    order.deliveryType === 'Coordinar entrega por WhatsApp'
      ? `🤝 *Entrega:* A coordinar por WhatsApp`
      : order.shippingCost > 0
        ? `🛵 *Delivery:* ${formatPrice(order.shippingCost, currency)}`
        : `🎉 *Delivery:* ¡Gratis!`;

  const lines = [
    intro,
    ``,
    `✨ *RESUMEN DE MI PEDIDO* ✨`,
    `🧾 *Código:* #${order.id}`,
    `💖 *A nombre de:* ${order.customerName}`,
    ``,
    `🛍️ *Mis flores elegidas:*`,
    ...itemLines,
    ``,
    shippingLine,
    `💎 *TOTAL ESTIMADO:* *${formatPrice(order.total, currency)}*`,
    ``,
    `📦 *Modalidad:* ${order.deliveryType}`,
    order.address && order.deliveryType === 'Envío a domicilio'
      ? `📍 *Dirección / Referencia:* ${order.address}`
      : null,
    order.deliveryDate ? `🗓️ *Fecha deseada:* ${order.deliveryDate}` : null,
    `💳 *Forma de pago:* ${order.paymentMethod}`,
    order.note ? `💌 *Mensaje especial / Tarjeta:* "${order.note}"` : null,
    ``,
    outro,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildWhatsAppBusinessWelcomeTemplate(storeOrigin, storeName) {
  const cleanOrigin = (storeOrigin || 'https://miel-de-petalos-shop.vercel.app').replace(
    /\/+$/,
    ''
  );
  return [
    `🌷✨ ¡Hola! Bienvenid@ a *${storeName || 'Miel de Pétalos SHOP'}* ✨🌷`,
    `Creamos flores eternas de limpiapipas hechas a mano con mucho amor 💕`,
    ``,
    `👇 Elige lo que te gustaría ver:`,
    `💐 *Ver Catálogo completo:*`,
    `${cleanOrigin}/#catalogo`,
    ``,
    `🎨 *Arma tu propio Ramo personalizado:*`,
    `${cleanOrigin}/#armar-ramo`,
    ``,
    `Cuéntame para qué ocasión buscas tu detalle y te ayudo enseguida 🥰🌸`,
  ].join('\n');
}
