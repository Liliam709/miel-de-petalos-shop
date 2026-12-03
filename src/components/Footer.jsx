import React from 'react';
import { MessageCircle, Instagram, Clock, MapPin, Heart } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export default function Footer({ settings }) {
  const waUrl = buildWhatsAppUrl(
    settings.whatsappCountryCode,
    settings.whatsappNumber,
    `🌸 ¡Hola ${settings.storeName}! Quisiera hacer una consulta sobre sus flores eternas de limpiapipas ✨`
  );

  return (
    <>
      <footer id="contacto" className="bg-[#4E3427] text-[#F9EFE4] pt-16 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
            {/* Brand */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-[#DFC4AA] bg-[#FDF3E7] shrink-0">
                  <img
                    src="/images/logo-hd.png"
                    alt={settings.storeName}
                    className="w-full h-full object-cover scale-105"
                  />
                </div>
                <div>
                  <span className="font-script text-3xl text-[#F7DEC4] block -mb-1">Miel</span>
                  <span className="font-serif-display text-lg tracking-wider uppercase text-[#F1B6B9]">
                    de Pétalos SHOP
                  </span>
                </div>
              </div>
              <p className="text-sm text-[#E5D4C5] leading-relaxed max-w-md">
                Creamos ramos eternos de limpiapipas hechos pétalo a pétalo con amor. Regala un detalle suave, artesanal y personalizado que florece para siempre.
              </p>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#1EB858] text-white text-sm font-bold shadow-md transition"
              >
                <MessageCircle className="w-4 h-4" />
                Escríbenos por WhatsApp
              </a>
            </div>

            {/* Links */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="font-serif-display text-xl font-bold text-[#FFF8F0]">Explora</h4>
              <ul className="space-y-2 text-sm text-[#E5D4C5]">
                <li>
                  <a href="#catalogo" className="hover:text-[#F4C7C9] transition">
                    Catálogo de Flores
                  </a>
                </li>
                <li>
                  <a href="#armar-ramo" className="hover:text-[#F4C7C9] transition">
                    Estudio Arma tu Ramo
                  </a>
                </li>
                <li>
                  <a href="#por-que-pipa" className="hover:text-[#F4C7C9] transition">
                    Por qué flores de limpiapipas
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="md:col-span-4 space-y-3">
              <h4 className="font-serif-display text-xl font-bold text-[#FFF8F0]">
                Atención & Envíos
              </h4>
              <ul className="space-y-2.5 text-sm text-[#E5D4C5]">
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#E8A2A6] shrink-0" />
                  {settings.workingHours}
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E8A2A6] shrink-0" />
                  {settings.cityLocation}
                </li>
                {settings.instagramHandle && (
                  <li className="flex items-center gap-2.5">
                    <Instagram className="w-4 h-4 text-[#E8A2A6] shrink-0" />
                    {settings.instagramHandle}
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#CBB5A3]">
            <p className="flex items-center gap-1">
              © {new Date().getFullYear()} {settings.storeName} • Hecho con{' '}
              <Heart className="w-3.5 h-3.5 text-[#E8A2A6] fill-[#E8A2A6]" /> pétalo a pétalo.
            </p>
            <p>Pedidos directos vía WhatsApp</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 pl-4 pr-5 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1EB858] text-white font-bold text-sm shadow-xl shadow-[#25D366]/35 hover:scale-105 transition-all"
        aria-label="Chatear por WhatsApp"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">Pedir por WhatsApp</span>
      </a>
    </>
  );
}
