import React from 'react';
import { Sparkles, ArrowRight, MessageCircle, Heart, Infinity as InfinityIcon, HandHeart } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Hero({ settings }) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappCountryCode,
    settings.whatsappNumber,
    `🌸 ¡Hola ${settings.storeName}! Quisiera información para hacer un pedido de flores de limpiapipas ✨`
  );

  return (
    <section id="inicio" className="relative overflow-hidden">
      {/* Main Hero Canvas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 lg:pt-12 lg:pb-24">
        <div className="relative rounded-[2.25rem] overflow-hidden border border-[#EEDFD0] shadow-2xl shadow-[#8C6239]/10 bg-[#F7ECE0] min-h-[540px] lg:min-h-[600px] flex items-center">
          {/* Background Studio Bouquet Photography */}
          <img
            src="/images/hero-bouquet.png"
            alt="Ramo artesanal de flores de limpiapipas Miel de Pétalos"
            className="absolute inset-0 w-full h-full object-cover object-right lg:object-center"
          />
          {/* Warm Soft Gradient Overlay for Crisp Legibility on Left */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFF8F0]/96 via-[#FFF8F0]/84 to-[#FFF8F0]/15 lg:via-[#FFF8F0]/72 lg:to-transparent" />

          {/* Content Container */}
          <div className="relative z-10 max-w-2xl px-6 sm:px-10 lg:px-14 py-12 lg:py-16">
            {/* Brand Seal + Pill */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/90 border border-[#EBD6C3] shadow-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-[#E5989B] animate-pulse" />
              <span className="text-xs font-bold tracking-wider uppercase text-[#8C6239]">
                {settings.tagline}
              </span>
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[3.65rem] font-bold text-[#4E3427] leading-[1.08] tracking-tight">
              {settings.heroTitle}
            </h1>

            <p className="mt-5 text-[#6D4F3E] text-base sm:text-lg leading-relaxed max-w-xl">
              {settings.heroSubtitle}
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#armar-ramo"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] text-[#FFF9F3] text-sm sm:text-base font-semibold shadow-lg shadow-[#5C3D2E]/20 transition-all hover:-translate-y-0.5"
              >
                <Sparkles className="w-4 h-4 text-[#F4C95D]" />
                Arma tu Ramo Ahora
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full bg-white/92 hover:bg-white text-[#5C3D2E] border border-[#E5D3C2] text-sm sm:text-base font-semibold shadow-sm transition-all"
              >
                Ver Catálogo
              </a>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-4 rounded-full bg-[#25D366]/14 hover:bg-[#25D366]/24 text-[#166C36] text-sm font-bold transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Directo
              </a>
            </div>

            {/* Trust Micro-badges */}
            <div className="mt-9 pt-6 border-t border-[#E6D5C4]/80 grid grid-cols-3 gap-4 max-w-lg">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#FCE8E9] flex items-center justify-center text-[#C48B82] shrink-0">
                  <InfinityIcon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#5C3D2E] leading-tight">
                  Eternas, no se marchitan
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#E9F0E1] flex items-center justify-center text-[#6B7F4E] shrink-0">
                  <HandHeart className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#5C3D2E] leading-tight">
                  100% hechas a mano
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#FDF0D5] flex items-center justify-center text-[#B7822E] shrink-0">
                  <Heart className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#5C3D2E] leading-tight">
                  Colores a tu gusto
                </span>
              </div>
            </div>
          </div>

          {/* Floating Restored HD Logo Medallion on Desktop */}
          <div className="hidden xl:block absolute bottom-7 right-7 z-10 animate-float-slow">
            <div className="w-28 h-28 rounded-full p-1 bg-white/90 shadow-xl ring-2 ring-[#DFC4AA]">
              <img
                src="/images/logo-hd.png"
                alt="Sello Miel de Pétalos SHOP"
                className="w-full h-full rounded-full object-cover scale-105"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
