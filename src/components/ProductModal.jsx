import React, { useState } from 'react';
import { X, ShoppingBag, MessageCircle, Heart, Check } from 'lucide-react';
import { formatPrice, buildWhatsAppUrl, buildQuickProductMessage } from '../utils/whatsapp';

export default function ProductModal({ product, settings, onClose, onAddToCart }) {
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || 'Original');
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const handleAdd = () => {
    const details = [
      selectedColor ? `Color: ${selectedColor}` : null,
      note.trim() ? `Dedicatoria: "${note.trim()}"` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    onAddToCart({
      id: `${product.id}-${selectedColor}-${note.trim()}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      image: product.image,
      details,
    });
    onClose();
  };

  const waHref = buildWhatsAppUrl(
    settings.whatsappCountryCode,
    settings.whatsappNumber,
    buildQuickProductMessage(product, selectedColor, note, settings)
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#2E1E16]/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFDF9] rounded-[2rem] max-w-3xl w-full overflow-hidden border border-[#EEDFD0] shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Photo */}
        <div className="relative bg-[#FAF1E7] min-h-[280px]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {product.badge && (
            <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/92 text-[#8C6239] text-xs font-bold shadow-sm">
              {product.badge}
            </span>
          )}
          <button
            onClick={onClose}
            className="md:hidden absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-[#4E3427] flex items-center justify-center shadow"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Details */}
        <div className="p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                {product.stems && (
                  <span className="text-xs font-bold uppercase tracking-wider text-[#6B7F4E]">
                    {product.stems}
                  </span>
                )}
                <h3 className="font-serif-display text-3xl font-bold text-[#4E3427] leading-tight mt-0.5">
                  {product.name}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="hidden md:flex w-9 h-9 rounded-full bg-[#F7ECE0] hover:bg-[#EFE0D0] text-[#5C3D2E] items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="text-2xl font-bold text-[#4E3427]">
                {formatPrice(product.price, settings.currencySymbol)}
              </span>
              {product.oldPrice && (
                <span className="text-sm text-[#B39584] line-through">
                  {formatPrice(product.oldPrice, settings.currencySymbol)}
                </span>
              )}
            </div>

            <p className="mt-3 text-sm text-[#7A5B4B] leading-relaxed">
              {product.description}
            </p>

            {/* Color selector */}
            {product.colors?.length > 0 && (
              <div className="mt-5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#8C6239] block mb-2">
                  Elige el tono o estilo
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => {
                    const active = selectedColor === c;
                    return (
                      <button
                        key={c}
                        onClick={() => setSelectedColor(c)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          active
                            ? 'bg-[#5C3D2E] text-white border-[#5C3D2E]'
                            : 'bg-white text-[#6E4F3D] border-[#E5D3C2] hover:border-[#C48B82]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dedication */}
            <div className="mt-4">
              <label className="text-xs font-semibold text-[#6E4F3D] flex items-center gap-1.5 mb-1.5">
                <Heart className="w-3.5 h-3.5 text-[#E5989B]" />
                Dedicatoria o nota especial (opcional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej: ¡Feliz aniversario, te quiero mucho!"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm text-[#4E3427] focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
              />
            </div>

            {/* Quantity */}
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8C6239]">
                Cantidad:
              </span>
              <div className="inline-flex items-center border border-[#E5D3C2] rounded-full bg-white">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3 py-1 text-sm font-bold text-[#5C3D2E] cursor-pointer"
                >
                  −
                </button>
                <span className="px-3 text-sm font-bold text-[#4E3427]">{qty}</span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="px-3 py-1 text-sm font-bold text-[#5C3D2E] cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-6 space-y-2.5">
            <button
              onClick={handleAdd}
              disabled={!product.available}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] disabled:opacity-40 text-white text-sm font-semibold transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Añadir al carrito • {formatPrice(product.price * qty, settings.currencySymbol)}
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#25D366] hover:bg-[#1EB858] text-white text-sm font-semibold transition"
            >
              <MessageCircle className="w-4 h-4" />
              Pedir este diseño por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
