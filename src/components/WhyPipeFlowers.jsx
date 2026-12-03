import React from 'react';
import { Sparkles, Feather, Sun, Gift, HeartHandshake } from 'lucide-react';

export default function WhyPipeFlowers() {
  const pillars = [
    {
      icon: Sparkles,
      bg: 'bg-[#FCE8E9]',
      color: 'text-[#C48B82]',
      title: 'Duran toda la vida',
      text: 'A diferencia de las flores naturales que duran pocos días, nuestros ramos de limpiapipas conservan su forma y color intactos por años.',
    },
    {
      icon: Feather,
      bg: 'bg-[#E9F0E1]',
      color: 'text-[#6B7F4E]',
      title: 'Textura aterciopelada',
      text: 'Usamos chenille suave y esponjoso de alta densidad que invita a tocarlas. Además son 100% hipoalergénicas y seguras para mascotas.',
    },
    {
      icon: Sun,
      bg: 'bg-[#FDF0D5]',
      color: 'text-[#B7822E]',
      title: 'Cero agua, cero cuidados',
      text: 'Ideales para escritorios, dormitorios u oficinas. Solo un pequeño soplo para quitar el polvo y seguirán luciendo recién hechas.',
    },
    {
      icon: Gift,
      bg: 'bg-[#EFE8FA]',
      color: 'text-[#7F64A8]',
      title: 'Hechas 100% a tu medida',
      text: '¿Quieres tulipanes azul cielo con luces LED o un girasol gigante? Al moldearlas pétalo a pétalo, hacemos realidad cualquier idea.',
    },
  ];

  const occasions = [
    '🎂 Cumpleaños inolvidables',
    '💍 Aniversarios & Mesarios',
    '🎓 Graduaciones',
    '💻 Decoración de escritorio',
    '💝 Detalles espontáneos',
    '🌸 Regalos hipoalergénicos',
  ];

  return (
    <section id="por-que-pipa" className="py-20 bg-[#FFF9F3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#6B7F4E] mb-2">
            <HeartHandshake className="w-4 h-4" />
            El encanto de lo hecho a mano
          </span>
          <h2 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#4E3427]">
            ¿Por qué regalar flores de limpiapipas?
          </h2>
          <p className="mt-3 text-[#7A5B4B] text-base">
            Tendencia artesanal que combina ternura, creatividad y un recuerdo eterno en cada tallo.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-3xl p-6 border border-[#EFE2D5] hover:border-[#DFC4AA] hover:-translate-y-1 transition-all shadow-sm"
              >
                <div className={`w-12 h-12 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center mb-4`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif-display text-2xl font-bold text-[#4E3427] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#7A5B4B] leading-relaxed">{item.text}</p>
              </div>
            );
          })}
        </div>

        {/* Occasion ribbon */}
        <div className="mt-12 rounded-3xl bg-[#F7ECE0] border border-[#EAD8C6] p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#4E3427]">
              Perfectas para cualquier ocasión especial
            </h3>
            <p className="text-sm text-[#7A5B4B] mt-1">
              Preparamos tu pedido con papel coreano, lazo de satén y tarjetita lista para regalar.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 justify-center lg:justify-end">
            {occasions.map((occ) => (
              <span
                key={occ}
                className="px-4 py-2 rounded-full bg-white text-xs sm:text-sm font-semibold text-[#5C3D2E] border border-[#E8D6C5]"
              >
                {occ}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
