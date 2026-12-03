import React, { useMemo, useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  ShoppingBag,
  Copy,
  Check,
  Truck,
  Sparkles,
  Heart,
} from 'lucide-react';
import {
  formatPrice,
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  settings,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCreated,
}) {
  const [customerName, setCustomerName] = useState('');
  const [deliveryType, setDeliveryType] = useState('Envío a domicilio');
  const [address, setAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(
    settings.paymentMethods?.[0] || 'Yape / Plin'
  );
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [lastOrder, setLastOrder] = useState(null);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0),
    [cart]
  );

  const shippingCost = useMemo(() => {
    if (cart.length === 0 || deliveryType === 'Coordinar entrega por WhatsApp') return 0;
    if (
      settings.freeDeliveryThreshold > 0 &&
      subtotal >= settings.freeDeliveryThreshold
    ) {
      return 0;
    }
    return Number(settings.deliveryFee || 0);
  }, [cart.length, deliveryType, subtotal, settings]);

  const total = subtotal + shippingCost;

  const previewOrder = useMemo(
    () => ({
      id: lastOrder?.id || 'MDP-' + String(Math.floor(1000 + Math.random() * 9000)),
      customerName: customerName.trim() || 'Cliente',
      deliveryType,
      address:
        deliveryType === 'Envío a domicilio'
          ? address.trim()
          : 'A coordinar por WhatsApp',
      deliveryDate: deliveryDate.trim(),
      paymentMethod,
      note: note.trim(),
      shippingCost,
      total,
      items: cart,
    }),
    [
      lastOrder,
      customerName,
      deliveryType,
      address,
      deliveryDate,
      paymentMethod,
      note,
      shippingCost,
      total,
      cart,
    ]
  );

  if (!isOpen) return null;

  const handleCheckoutWhatsApp = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim()) {
      setError('Por favor ingresa tu nombre para preparar el pedido.');
      return;
    }
    if (deliveryType === 'Envío a domicilio' && !address.trim()) {
      setError('Ingresa una dirección o zona de referencia para el envío.');
      return;
    }
    setError('');

    const newOrder = {
      id: 'MDP-' + String(Math.floor(1000 + Math.random() * 9000)),
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      deliveryType,
      address:
        deliveryType === 'Envío a domicilio'
          ? address.trim()
          : 'A coordinar por WhatsApp',
      deliveryDate: deliveryDate.trim() || 'A coordinar',
      paymentMethod,
      note: note.trim(),
      shippingCost,
      total,
      status: 'Nuevo',
      items: cart.map((c) => ({
        name: c.name,
        quantity: c.quantity,
        price: c.price,
        details: c.details || '',
      })),
    };

    const msg = buildOrderWhatsAppMessage(newOrder, settings);
    const waUrl = buildWhatsAppUrl(
      settings.whatsappCountryCode,
      settings.whatsappNumber,
      msg
    );

    onOrderCreated(newOrder);
    setLastOrder({ ...newOrder, waUrl, msg });
    onClearCart();
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyMessage = async () => {
    const msg = lastOrder?.msg || buildOrderWhatsAppMessage(previewOrder, settings);
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const firstName = (lastOrder?.customerName || 'amig@').split(' ')[0];
  const successBadge =
    settings.orderSuccessBadge || '✨ ¡Pedido recibido con mucho cariño! ✨';
  const successTitle = (
    settings.orderSuccessTitle || '¡Gracias por elegir flores eternas, {nombre}! 🌷💕'
  ).replace(/\{nombre\}/gi, firstName);
  const successMessage =
    settings.orderSuccessMessage ||
    'Tu pedido ya está listo para enviarse a nuestro WhatsApp. Te responderemos súper rápido para confirmar los colores, coordinar la entrega y empezar a moldear cada pétalo a mano especialmente para ti. ✨';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2E1E16]/55 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tu Carrito Floral"
        className="w-full max-w-lg bg-[#FFFDF9] h-full shadow-2xl flex flex-col border-l border-[#EEDFD0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#EFE2D5] flex items-center justify-between bg-[#FFF8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FCE8E9] text-[#C48B82] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#4E3427] leading-none">
                Tu Carrito Floral
              </h2>
              <span className="text-xs text-[#8D6E5D]">
                Pedidos 100% personalizados por WhatsApp
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              setLastOrder(null);
              onClose();
            }}
            aria-label="Cerrar carrito"
            className="w-9 h-9 rounded-full bg-white border border-[#E5D3C2] text-[#5C3D2E] hover:bg-[#F7ECE0] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Warm, joyful, boutique post-order celebration screen */}
          {lastOrder ? (
            <div className="relative rounded-[2rem] bg-gradient-to-b from-[#FFF4F5] via-[#FFF9F3] to-[#FDF0E4] border border-[#F2D5D8] p-6 text-center space-y-5 shadow-lg overflow-hidden">
              {/* Soft decorative petals / sparkles */}
              <div className="pointer-events-none select-none absolute top-4 left-5 text-lg opacity-75 animate-bounce">
                🌸
              </div>
              <div className="pointer-events-none select-none absolute top-5 right-6 text-lg opacity-75 animate-pulse">
                ✨
              </div>
              <div className="pointer-events-none select-none absolute bottom-24 left-4 text-base opacity-60">
                🌷
              </div>
              <div className="pointer-events-none select-none absolute bottom-28 right-5 text-base opacity-60">
                💕
              </div>

              {/* Logo Medallion with heart badge */}
              <div className="relative w-22 h-22 mx-auto">
                <div className="w-22 h-22 rounded-full overflow-hidden ring-4 ring-white shadow-md bg-[#FDF3E7]">
                  <img
                    src="/images/logo-hd.png"
                    alt={settings.storeName}
                    className="w-full h-full object-cover scale-105"
                  />
                </div>
                <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-tr from-[#E5989B] to-[#F3B8BC] text-white flex items-center justify-center shadow-md ring-2 ring-white">
                  <Heart className="w-4 h-4 fill-white" />
                </span>
              </div>

              {/* Personalized Heading & Message */}
              <div className="space-y-2 relative z-10">
                <span className="inline-block px-3.5 py-1 rounded-full bg-white/90 border border-[#F2D3D6] text-[11px] font-bold tracking-wide text-[#B4656B] shadow-xs">
                  {successBadge}
                </span>
                <h3 className="font-serif-display text-3xl font-bold text-[#4E3427] leading-tight">
                  {successTitle}
                </h3>
                <p className="text-sm text-[#6D4F3E] leading-relaxed">
                  {successMessage}
                </p>
              </div>

              {/* Cute Mini Floral Receipt Card */}
              <div className="bg-white/90 rounded-2xl border border-[#EFE0D2] p-4 text-left space-y-2 shadow-xs">
                <div className="flex items-center justify-between border-b border-dashed border-[#E8D5C5] pb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C48B82]">
                    Ticket Floral #{lastOrder.id}
                  </span>
                  <span className="text-xs font-bold text-[#5C3D2E]">
                    {formatPrice(lastOrder.total, settings.currencySymbol)}
                  </span>
                </div>
                <div className="space-y-1">
                  {lastOrder.items?.map((item, i) => (
                    <p key={i} className="text-xs text-[#5C3D2E] font-medium">
                      🌷 {item.quantity}x {item.name}
                    </p>
                  ))}
                </div>
                {lastOrder.note && (
                  <p className="text-[11px] italic text-[#8C6239] bg-[#FFF8F0] rounded-lg px-2.5 py-1.5">
                    💌 “{lastOrder.note}”
                  </p>
                )}
              </div>

              {/* Primary WhatsApp & Copy Buttons */}
              <div className="flex flex-col gap-2.5 pt-1 relative z-10">
                <a
                  href={lastOrder.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-gradient-to-r from-[#25D366] to-[#1EB858] hover:brightness-105 text-white font-bold text-sm shadow-md shadow-[#25D366]/25 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar mi pedido en WhatsApp
                </a>
                <button
                  onClick={handleCopyMessage}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-white hover:bg-[#FFF5F5] border border-[#ECCED1] text-[#5C3D2E] font-semibold text-xs sm:text-sm cursor-pointer transition"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[#1D7A41]" />
                  ) : (
                    <Copy className="w-4 h-4 text-[#C48B82]" />
                  )}
                  {copied ? '¡Mensaje copiado con éxito!' : 'Copiar mi resumen por si acaso'}
                </button>
                <button
                  onClick={() => {
                    setLastOrder(null);
                    onClose();
                  }}
                  className="text-xs font-semibold text-[#8C6239] hover:text-[#4E3427] underline pt-1 cursor-pointer"
                >
                  Seguir descubriendo más flores ✨
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#F7ECE0] text-[#C48B82] flex items-center justify-center">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                Tu carrito está vacío
              </h3>
              <p className="text-sm text-[#8D6E5D] max-w-xs mx-auto">
                Agrega un ramo de nuestro catálogo o diseña el tuyo desde cero en el Estudio Arma tu Ramo.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-full bg-[#5C3D2E] text-white text-sm font-semibold cursor-pointer"
              >
                Explorar flores
              </button>
            </div>
          ) : (
            <>
              {/* Cart items list */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3.5 p-3.5 rounded-2xl bg-white border border-[#EFE2D5]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#FAF1E7]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-sm text-[#4E3427] leading-snug">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-[#B89886] hover:text-[#C94C4C] p-1 cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      {item.details && (
                        <p className="text-[11px] text-[#8D6E5D] mt-1 leading-relaxed">
                          {item.details}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-2.5">
                        <span className="font-bold text-sm text-[#8C6239]">
                          {formatPrice(item.price * item.quantity, settings.currencySymbol)}
                        </span>
                        <div className="inline-flex items-center gap-1 border border-[#E8D8C8] rounded-full px-1 py-0.5 bg-[#FFFBF6]">
                          <button
                            onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                            className="w-6 h-6 rounded-full hover:bg-[#F2E3D4] flex items-center justify-center text-[#5C3D2E] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                            className="w-6 h-6 rounded-full hover:bg-[#F2E3D4] flex items-center justify-center text-[#5C3D2E] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Free shipping progress */}
              {settings.freeDeliveryThreshold > 0 && deliveryType === 'Envío a domicilio' && (
                <div className="rounded-2xl bg-[#E9F0E1]/70 border border-[#D4E2C5] px-4 py-3 text-xs text-[#4C6134] font-medium">
                  {subtotal >= settings.freeDeliveryThreshold ? (
                    <span>🎉 ¡Genial! Tienes <strong>envío gratis</strong> en este pedido.</span>
                  ) : (
                    <span>
                      Te faltan{' '}
                      <strong>
                        {formatPrice(
                          settings.freeDeliveryThreshold - subtotal,
                          settings.currencySymbol
                        )}
                      </strong>{' '}
                      para obtener envío gratis.
                    </span>
                  )}
                </div>
              )}

              {/* Checkout Form — 100% online / WhatsApp */}
              <form
                id="wa-checkout-form"
                onSubmit={handleCheckoutWhatsApp}
                className="space-y-4 pt-2 border-t border-[#EFE2D5]"
              >
                <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                  Datos para tu pedido por WhatsApp
                </h3>

                <div>
                  <label className="text-xs font-semibold text-[#6E4F3D] block mb-1">
                    Tu nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej: Valeria Mendoza"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
                  />
                </div>

                {/* Delivery toggle (no physical store) */}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Envío a domicilio', short: 'Envío a domicilio', icon: Truck },
                    {
                      label: 'Coordinar entrega por WhatsApp',
                      short: 'Coordinar por WhatsApp',
                      icon: MessageCircle,
                    },
                  ].map(({ label, short, icon: Icon }) => {
                    const active = deliveryType === label;
                    return (
                      <button
                        type="button"
                        key={label}
                        onClick={() => setDeliveryType(label)}
                        className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-[#5C3D2E] text-white border-[#5C3D2E]'
                            : 'bg-white text-[#6E4F3D] border-[#E5D3C2]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{short}</span>
                      </button>
                    );
                  })}
                </div>

                {deliveryType === 'Envío a domicilio' && (
                  <div>
                    <label className="text-xs font-semibold text-[#6E4F3D] block mb-1">
                      Dirección o distrito de entrega *
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ej: Av. Primavera 320, referencia..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#6E4F3D] block mb-1">
                      Fecha deseada
                    </label>
                    <input
                      type="text"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      placeholder="Ej: Sábado 4:00 PM"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#6E4F3D] block mb-1">
                      Método de pago
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
                    >
                      {(settings.paymentMethods || ['Yape / Plin', 'Transferencia', 'Contra entrega']).map(
                        (pm) => (
                          <option key={pm} value={pm}>
                            {pm}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#6E4F3D] block mb-1">
                    Nota adicional o mensaje para tarjeta
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Indícanos si es sorpresa o qué mensaje escribir en la tarjeta..."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
                  />
                </div>

                {error && (
                  <p className="text-xs font-semibold text-[#B93E3E] bg-[#FDECEC] px-3 py-2 rounded-xl">
                    {error}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Sticky Footer Totals */}
        {!lastOrder && cart.length > 0 && (
          <div className="p-6 border-t border-[#EFE2D5] bg-[#FFF8F0] space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#7A5B4B]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal, settings.currencySymbol)}</span>
              </div>
              <div className="flex justify-between text-[#7A5B4B]">
                <span>Envío</span>
                <span>
                  {deliveryType === 'Coordinar entrega por WhatsApp'
                    ? 'A coordinar'
                    : shippingCost > 0
                      ? formatPrice(shippingCost, settings.currencySymbol)
                      : 'Gratis'}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#4E3427] pt-1 border-t border-[#EBDAD0]">
                <span>Total estimado</span>
                <span>{formatPrice(total, settings.currencySymbol)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="wa-checkout-form"
              className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 rounded-full bg-[#25D366] hover:bg-[#1EB858] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#25D366]/25 transition-all cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
              Confirmar y Enviar por WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
