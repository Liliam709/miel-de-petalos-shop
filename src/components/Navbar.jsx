import React, { useState } from 'react';
import { ShoppingBag, Sparkles, Menu, X, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Navbar({ settings, cartCount, onOpenCart }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const directWaUrl = buildWhatsAppUrl(
    settings.whatsappCountryCode,
    settings.whatsappNumber,
    `🌸 ¡Hola ${settings.storeName}! Vengo desde tu página web y quisiera consultar sobre sus flores de limpiapipas ✨`
  );

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement bar */}
      {settings.announcement && (
        <div className="bg-[#5C3D2E] text-[#FFF8F0] text-xs sm:text-sm py-2 px-4 text-center font-medium tracking-wide">
          {settings.announcement}
        </div>
      )}

      {/* Main navigation — 100% clean buyer storefront */}
      <nav className="bg-[#FFF9F3]/92 backdrop-blur-md border-b border-[#EEDFD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <a href="#inicio" className="flex items-center gap-3 group shrink-0">
            <div className="w-13 h-13 rounded-full overflow-hidden ring-2 ring-[#DFC4AA] shadow-sm group-hover:scale-105 transition-transform bg-[#FDF3E7]">
              <img
                src="/images/logo-hd.png"
                alt={settings.storeName}
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div className="leading-tight">
              <span className="font-script text-2xl sm:text-3xl text-[#8C6239] block -mb-1">
                Miel
              </span>
              <span className="font-serif-display text-sm sm:text-base font-semibold tracking-wider text-[#C48B82] uppercase">
                de Pétalos
              </span>
            </div>
          </a>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5C3D2E]">
            <a
              href="#catalogo"
              className="whitespace-nowrap hover:text-[#C48B82] transition-colors"
            >
              Catálogo
            </a>
            <a
              href="#armar-ramo"
              className="whitespace-nowrap inline-flex items-center gap-1.5 text-[#8C6239] bg-[#FCE8E9] hover:bg-[#F7D6D8] px-3.5 py-1.5 rounded-full transition-colors font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C48B82] shrink-0" />
              Arma tu Ramo
            </a>
            <a
              href="#por-que-pipa"
              className="whitespace-nowrap hover:text-[#C48B82] transition-colors"
            >
              Arte en Limpiapipas
            </a>
            <a
              href="#contacto"
              className="whitespace-nowrap hover:text-[#C48B82] transition-colors"
            >
              Pedidos
            </a>
          </div>

          {/* Buyer Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#25D366]/14 hover:bg-[#25D366]/24 text-[#1D7A41] text-xs font-semibold transition-colors whitespace-nowrap"
              title="Escribir por WhatsApp"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              WhatsApp
            </a>

            <button
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#5C3D2E] hover:bg-[#452D21] text-[#FFF9F3] text-sm font-semibold shadow-sm transition-all cursor-pointer whitespace-nowrap"
              aria-label="Abrir carrito"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Mi Ramo</span>
              {cartCount > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#E8A2A6] text-[#4E3427] text-xs font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-[#5C3D2E] hover:bg-[#F7ECE0] cursor-pointer"
              aria-label="Menú"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#EEDFD0] bg-[#FFF9F3] px-4 py-4 space-y-2 text-sm font-medium">
            <a
              href="#catalogo"
              onClick={() => setMobileOpen(false)}
              className="block py-2 px-3 rounded-xl hover:bg-[#F7ECE0]"
            >
              Catálogo de Flores
            </a>
            <a
              href="#armar-ramo"
              onClick={() => setMobileOpen(false)}
              className="block py-2 px-3 rounded-xl bg-[#FCE8E9] text-[#8C6239] font-semibold"
            >
              ✨ Arma tu Ramo Personalizado
            </a>
            <a
              href="#por-que-pipa"
              onClick={() => setMobileOpen(false)}
              className="block py-2 px-3 rounded-xl hover:bg-[#F7ECE0]"
            >
              Arte en Limpiapipas
            </a>
            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 py-2 px-3 rounded-xl bg-[#25D366]/15 text-[#1D7A41] font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              Escribir por WhatsApp
            </a>
          </div>
        )}
      </nav>
    </header>
  );
}
