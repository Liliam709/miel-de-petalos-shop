import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Plus,
  Minus,
  ShoppingBag,
  MessageCircle,
  RotateCcw,
  Heart,
  Wand2,
  Check,
} from 'lucide-react';
import { formatPrice, buildWhatsAppUrl, buildCustomBouquetMessage } from '../utils/whatsapp';

// Cute stylized SVG flower illustrations with tactile fuzzy chenille aura
function ChenilleFlowerSVG({ type, color, x, y, scale = 1, rotate = 0 }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      {/* Soft fuzzy chenille halo */}
      <circle cx="0" cy="0" r="24" fill={color} opacity="0.18" />
      {type === 'tulipan' && (
        <g>
          <path
            d="M-16 8 C-18 -8 -10 -20 -5 -22 C-2 -14 0 -10 0 -10 C0 -10 2 -14 5 -22 C10 -20 18 -8 16 8 C12 18 -12 18 -16 8 Z"
            fill={color}
            stroke="#5C3D2E"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
          <path
            d="M-8 10 C-10 -6 -4 -22 0 -25 C4 -22 10 -6 8 10 C4 16 -4 16 -8 10 Z"
            fill="#FFFFFF"
            opacity="0.28"
          />
        </g>
      )}
      {type === 'girasol' && (
        <g>
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-16"
              rx="5.5"
              ry="11"
              fill={color}
              transform={`rotate(${deg})`}
              stroke="#C98A2B"
              strokeWidth="0.6"
              strokeOpacity="0.4"
            />
          ))}
          <circle cx="0" cy="0" r="10.5" fill="#5C3D2E" />
          <circle cx="-3" cy="-2" r="2" fill="#8C6239" />
          <circle cx="3" cy="2" r="2" fill="#8C6239" />
          <circle cx="2" cy="-3" r="1.5" fill="#A67B52" />
        </g>
      )}
      {type === 'rosa' && (
        <g>
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle
              key={deg}
              cx="0"
              cy="-10"
              r="11"
              fill={color}
              transform={`rotate(${deg})`}
              stroke="#5C3D2E"
              strokeOpacity="0.14"
              strokeWidth="1"
            />
          ))}
          <circle cx="0" cy="0" r="10" fill={color} />
          <path
            d="M-6 0 C-6 -5 6 -6 6 0 C6 5 -4 5 -4 1 C-4 -2 2 -2 2 0"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}
      {type === 'lavanda' && (
        <g>
          {[-22, -14, -6, 2, 10].map((cy, idx) => (
            <g key={cy}>
              <ellipse cx={idx % 2 === 0 ? -5 : 5} cy={cy} rx="5" ry="4" fill={color} />
              <ellipse cx={idx % 2 === 0 ? 4 : -4} cy={cy - 2} rx="4.5" ry="3.5" fill={color} opacity="0.88" />
            </g>
          ))}
        </g>
      )}
      {type === 'lirio' && (
        <g>
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M0 0 C-7 -9 -6 -22 0 -26 C6 -22 7 -9 0 0 Z"
              fill={color}
              transform={`rotate(${deg})`}
              stroke="#5C3D2E"
              strokeOpacity="0.16"
              strokeWidth="0.9"
            />
          ))}
          <circle cx="0" cy="0" r="4.5" fill="#F2C864" />
        </g>
      )}
      {(type === 'margarita' || !['tulipan', 'girasol', 'rosa', 'lavanda', 'lirio'].includes(type)) && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-13"
              rx="6"
              ry="10"
              fill={color}
              transform={`rotate(${deg})`}
              stroke="#C48B82"
              strokeOpacity="0.25"
              strokeWidth="0.9"
            />
          ))}
          <circle cx="0" cy="0" r="7.5" fill="#F4C95D" />
          <circle cx="-2" cy="-2" r="2" fill="#FFF7D6" opacity="0.8" />
        </g>
      )}
    </g>
  );
}

export default function BouquetBuilder({ builderConfig, settings, onAddToCart }) {
  const { flowers, petalColors, wraps, ribbons, extras, baseWrapPrice } = builderConfig;

  // Initial charming recipe so the live preview looks gorgeous right away
  const [selectedFlowers, setSelectedFlowers] = useState([
    { uid: 'init-1', flowerId: flowers[0]?.id || 'tulipan', colorHex: '#F3B0BC', colorName: 'Rosa Pastel' },
    { uid: 'init-2', flowerId: flowers[1]?.id || 'margarita', colorHex: '#FFF7EB', colorName: 'Crema Marfil' },
    { uid: 'init-3', flowerId: flowers[0]?.id || 'tulipan', colorHex: '#F7BE9F', colorName: 'Durazno' },
    { uid: 'init-4', flowerId: flowers[4]?.id || 'lavanda', colorHex: '#C7B1E6', colorName: 'Lila Suave' },
    { uid: 'init-5', flowerId: flowers[1]?.id || 'margarita', colorHex: '#F3B0BC', colorName: 'Rosa Pastel' },
  ]);

  const [activeColor, setActiveColor] = useState(petalColors[0] || { id: 'rosa', name: 'Rosa Pastel', hex: '#F3B0BC' });
  const [selectedWrap, setSelectedWrap] = useState(wraps[0]);
  const [selectedRibbon, setSelectedRibbon] = useState(ribbons[0]);
  const [selectedExtras, setSelectedExtras] = useState(['led']);
  const [dedication, setDedication] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const flowerMap = useMemo(() => {
    const map = {};
    flowers.forEach((f) => {
      map[f.id] = f;
    });
    return map;
  }, [flowers]);

  const addFlower = (flowerId) => {
    if (selectedFlowers.length >= 15) return;
    setSelectedFlowers((prev) => [
      ...prev,
      {
        uid: `${flowerId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        flowerId,
        colorHex: activeColor.hex,
        colorName: activeColor.name,
      },
    ]);
  };

  const removeLastOfFlower = (flowerId) => {
    setSelectedFlowers((prev) => {
      const idx = [...prev].reverse().findIndex((item) => item.flowerId === flowerId);
      if (idx === -1) return prev;
      const realIdx = prev.length - 1 - idx;
      return prev.filter((_, i) => i !== realIdx);
    });
  };

  const countByFlower = useMemo(() => {
    const counts = {};
    selectedFlowers.forEach((f) => {
      counts[f.flowerId] = (counts[f.flowerId] || 0) + 1;
    });
    return counts;
  }, [selectedFlowers]);

  const toggleExtra = (id) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const totalPrice = useMemo(() => {
    const flowersSum = selectedFlowers.reduce(
      (sum, item) => sum + Number(flowerMap[item.flowerId]?.price || 0),
      0
    );
    const wrapSum = Number(baseWrapPrice || 0) + Number(selectedWrap?.price || 0);
    const extrasSum = selectedExtras.reduce((sum, exId) => {
      const ex = extras.find((e) => e.id === exId);
      return sum + Number(ex?.price || 0);
    }, 0);
    return selectedFlowers.length > 0 ? flowersSum + wrapSum + extrasSum : 0;
  }, [selectedFlowers, flowerMap, baseWrapPrice, selectedWrap, selectedExtras, extras]);

  const bouquetSummaryText = useMemo(() => {
    const grouped = {};
    selectedFlowers.forEach((f) => {
      const name = flowerMap[f.flowerId]?.name || f.flowerId;
      const key = `${name} (${f.colorName})`;
      grouped[key] = (grouped[key] || 0) + 1;
    });
    const flowersDesc = Object.entries(grouped)
      .map(([k, count]) => `${count}x ${k}`)
      .join(', ');
    const extrasDesc = selectedExtras
      .map((id) => extras.find((e) => e.id === id)?.name)
      .filter(Boolean)
      .join(', ');

    const parts = [
      `Flores (${selectedFlowers.length}): ${flowersDesc}`,
      `Envoltura: ${selectedWrap?.name}`,
      `Lazo: ${selectedRibbon?.name}`,
      extrasDesc ? `Extras: ${extrasDesc}` : null,
      dedication.trim() ? `Dedicatoria: "${dedication.trim()}"` : null,
    ].filter(Boolean);
    return parts.join(' | ');
  }, [selectedFlowers, flowerMap, selectedWrap, selectedRibbon, selectedExtras, extras, dedication]);

  const buildCartPayload = () => ({
    id: `custom-${Date.now()}`,
    name: `Ramo Personalizado (${selectedFlowers.length} flores)`,
    price: totalPrice,
    quantity: 1,
    image: '/images/hero-bouquet.png',
    isCustom: true,
    details: bouquetSummaryText,
  });

  const handleAddCustomToCart = () => {
    if (selectedFlowers.length === 0) return;
    onAddToCart(buildCartPayload());
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2200);
  };

  const handleDirectWhatsApp = () => {
    if (selectedFlowers.length === 0) return;
    const payload = buildCartPayload();
    const msg = buildCustomBouquetMessage(payload, settings);
    window.open(
      buildWhatsAppUrl(settings.whatsappCountryCode, settings.whatsappNumber, msg),
      '_blank',
      'noopener,noreferrer'
    );
  };

  const applyPreset = (presetType) => {
    const pickFlower = (preferredId, fallbackIdx = 0) =>
      flowerMap[preferredId]?.id || flowers[fallbackIdx % flowers.length]?.id || preferredId;
    const pickExtras = (ids) => ids.filter((id) => extras.some((e) => e.id === id));

    if (presetType === 'romantico') {
      setSelectedFlowers([
        { uid: 'p1', flowerId: pickFlower('tulipan', 0), colorHex: '#F3B0BC', colorName: 'Rosa Pastel' },
        { uid: 'p2', flowerId: pickFlower('rosa', 1), colorHex: '#C95A6B', colorName: 'Rojo Cereza' },
        { uid: 'p3', flowerId: pickFlower('tulipan', 0), colorHex: '#F3B0BC', colorName: 'Rosa Pastel' },
        { uid: 'p4', flowerId: pickFlower('margarita', 2), colorHex: '#FFF7EB', colorName: 'Crema Marfil' },
        { uid: 'p5', flowerId: pickFlower('rosa', 1), colorHex: '#F3B0BC', colorName: 'Rosa Pastel' },
        { uid: 'p6', flowerId: pickFlower('margarita', 2), colorHex: '#FFF7EB', colorName: 'Crema Marfil' },
      ]);
      setSelectedWrap(wraps[1] || wraps[0]);
      setSelectedRibbon(ribbons[0]);
      setSelectedExtras(pickExtras(['led', 'tarjeta']));
    } else if (presetType === 'soleado') {
      setSelectedFlowers([
        { uid: 's1', flowerId: pickFlower('girasol', 0), colorHex: '#F4C95D', colorName: 'Amarillo Miel' },
        { uid: 's2', flowerId: pickFlower('margarita', 1), colorHex: '#FFF7EB', colorName: 'Crema Marfil' },
        { uid: 's3', flowerId: pickFlower('margarita', 1), colorHex: '#FFF7EB', colorName: 'Crema Marfil' },
        { uid: 's4', flowerId: pickFlower('tulipan', 2), colorHex: '#F7BE9F', colorName: 'Durazno' },
        { uid: 's5', flowerId: pickFlower('tulipan', 2), colorHex: '#F4C95D', colorName: 'Amarillo Miel' },
      ]);
      setSelectedWrap(wraps[2] || wraps[0]);
      setSelectedRibbon(ribbons[1] || ribbons[0]);
      setSelectedExtras(pickExtras(['mariposa']));
    } else if (presetType === 'lavanda') {
      setSelectedFlowers([
        { uid: 'l1', flowerId: pickFlower('lavanda', 0), colorHex: '#C7B1E6', colorName: 'Lila Suave' },
        { uid: 'l2', flowerId: pickFlower('tulipan', 1), colorHex: '#C7B1E6', colorName: 'Lila Suave' },
        { uid: 'l3', flowerId: pickFlower('lirio', 2), colorHex: '#FFF7EB', colorName: 'Crema Marfil' },
        { uid: 'l4', flowerId: pickFlower('lavanda', 0), colorHex: '#C7B1E6', colorName: 'Lila Suave' },
        { uid: 'l5', flowerId: pickFlower('tulipan', 1), colorHex: '#F3B0BC', colorName: 'Rosa Pastel' },
        { uid: 'l6', flowerId: pickFlower('margarita', 2), colorHex: '#FFF7EB', colorName: 'Crema Marfil' },
      ]);
      setSelectedWrap(wraps[3] || wraps[0]);
      setSelectedRibbon(ribbons[3] || ribbons[0]);
      setSelectedExtras(pickExtras(['led', 'aroma']));
    }
  };

  // Precomputed harmonious flower bouquet layout slots inside the SVG canvas
  const flowerSlots = [
    { x: 180, y: 128, scale: 1.05, rotate: 0 },
    { x: 138, y: 142, scale: 0.98, rotate: -14 },
    { x: 222, y: 142, scale: 0.98, rotate: 14 },
    { x: 158, y: 100, scale: 0.92, rotate: -8 },
    { x: 202, y: 100, scale: 0.92, rotate: 8 },
    { x: 112, y: 168, scale: 0.92, rotate: -22 },
    { x: 248, y: 168, scale: 0.92, rotate: 22 },
    { x: 180, y: 80, scale: 0.9, rotate: 0 },
    { x: 144, y: 180, scale: 0.95, rotate: -10 },
    { x: 216, y: 180, scale: 0.95, rotate: 10 },
    { x: 180, y: 166, scale: 1.0, rotate: 0 },
    { x: 120, y: 116, scale: 0.86, rotate: -18 },
    { x: 240, y: 116, scale: 0.86, rotate: 18 },
    { x: 98, y: 145, scale: 0.84, rotate: -26 },
    { x: 262, y: 145, scale: 0.84, rotate: 26 },
  ];

  const hasLed = selectedExtras.includes('led');
  const hasButterfly = selectedExtras.includes('mariposa');
  const hasCard = selectedExtras.includes('tarjeta');

  return (
    <section id="armar-ramo" className="py-20 bg-gradient-to-b from-[#FFF9F3] via-[#FDF1E6] to-[#FFF9F3] border-y border-[#F0E1D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FCE8E9] text-[#A2635D] text-xs font-bold uppercase tracking-widest mb-4">
            <Wand2 className="w-3.5 h-3.5" />
            Experiencia Interactiva Exclusiva
          </span>
          <h2 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#4E3427] leading-tight">
            Estudio <span className="font-script text-[#8C6239] font-normal">Arma tu Ramo</span>
          </h2>
          <p className="mt-3 text-[#7A5B4B] text-base">
            Elige el color de tus limpiapipas, añade cada flor, selecciona el papel coreano y mira cómo cobra vida tu ramo eterno en tiempo real.
          </p>

          {/* Quick inspiration presets */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
            <span className="text-xs font-semibold text-[#8C6239] mr-1">Ideas rápidas:</span>
            <button
              onClick={() => applyPreset('romantico')}
              className="px-3 py-1.5 rounded-full bg-white border border-[#EBD8C8] hover:border-[#E5989B] text-xs font-semibold text-[#5C3D2E] transition cursor-pointer"
            >
              🌷 Romántico Pastel
            </button>
            <button
              onClick={() => applyPreset('soleado')}
              className="px-3 py-1.5 rounded-full bg-white border border-[#EBD8C8] hover:border-[#F4C95D] text-xs font-semibold text-[#5C3D2E] transition cursor-pointer"
            >
              🌻 Sol de Girasol
            </button>
            <button
              onClick={() => applyPreset('lavanda')}
              className="px-3 py-1.5 rounded-full bg-white border border-[#EBD8C8] hover:border-[#C7B1E6] text-xs font-semibold text-[#5C3D2E] transition cursor-pointer"
            >
              🪻 Sueño de Lavanda
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Live Interactive Bouquet Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="rounded-3xl bg-white/90 border border-[#EEDFD0] shadow-xl shadow-[#8C6239]/5 p-6 relative overflow-hidden">
              {/* Top status strip */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C48B82]">
                    Vista previa en vivo
                  </span>
                  <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                    {selectedFlowers.length} {selectedFlowers.length === 1 ? 'flor' : 'flores'} en tu ramo
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedFlowers([])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C6239] hover:text-[#4E3427] px-2.5 py-1.5 rounded-full bg-[#F7ECE0] cursor-pointer"
                  title="Vaciar ramo"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reiniciar
                </button>
              </div>

              {/* SVG Live Bouquet Stage */}
              <div
                className={`relative rounded-2xl border border-[#F2E5D8] flex items-center justify-center transition-colors duration-500 ${
                  hasLed
                    ? 'bg-gradient-to-b from-[#3E2B24] via-[#51372D] to-[#2F201A]'
                    : 'bg-gradient-to-b from-[#FFFBF6] to-[#F9EFE4]'
                }`}
              >
                {hasLed && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#F7D774]/20 border border-[#F7D774]/40 text-[#FFE89C] text-[11px] font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Modo Luces LED
                  </span>
                )}

                <svg viewBox="0 0 360 390" className="w-full max-w-[330px] h-auto">
                  {/* Back Korean wrapping paper folds */}
                  <polygon
                    points="180,340 70,150 135,92 180,120 225,92 290,150"
                    fill={selectedWrap?.color || '#F6E8D7'}
                    stroke={selectedWrap?.accent || '#DFC7A9'}
                    strokeWidth="2"
                  />
                  <polygon
                    points="180,335 88,162 152,115 208,115 272,162"
                    fill="#FFFFFF"
                    opacity="0.35"
                  />

                  {/* Green chenille stems and sage leaves */}
                  {selectedFlowers.map((item, idx) => {
                    const slot = flowerSlots[idx % flowerSlots.length];
                    return (
                      <g key={`stem-${item.uid}`}>
                        <path
                          d={`M ${slot.x} ${slot.y + 10} Q ${(slot.x + 180) / 2} 235 180 315`}
                          stroke="#6B7F4E"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                          fill="none"
                        />
                        {idx % 2 === 0 && (
                          <ellipse
                            cx={slot.x + (slot.x < 180 ? -12 : 12)}
                            cy={slot.y + 38}
                            rx="14"
                            ry="6"
                            fill="#7D965D"
                            transform={`rotate(${slot.x < 180 ? 35 : -35} ${slot.x + (slot.x < 180 ? -12 : 12)} ${slot.y + 38})`}
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Empty state hint */}
                  {selectedFlowers.length === 0 && (
                    <g>
                      <text
                        x="180"
                        y="175"
                        textAnchor="middle"
                        fill={hasLed ? '#FFE8D6' : '#A48372'}
                        fontSize="14"
                        fontWeight="600"
                      >
                        Añade flores desde el panel →
                      </text>
                    </g>
                  )}

                  {/* Flowers */}
                  {selectedFlowers.map((item, idx) => {
                    const slot = flowerSlots[idx % flowerSlots.length];
                    const flowerMeta = flowerMap[item.flowerId];
                    const visualType = flowerMeta?.shape || item.flowerId;
                    return (
                      <ChenilleFlowerSVG
                        key={item.uid}
                        type={visualType}
                        color={item.colorHex}
                        x={slot.x}
                        y={slot.y}
                        scale={slot.scale}
                        rotate={slot.rotate}
                      />
                    );
                  })}

                  {/* Golden butterfly accent */}
                  {hasButterfly && (
                    <g transform="translate(248, 108) rotate(18)">
                      <ellipse cx="-8" cy="-4" rx="10" ry="7" fill="#F2C864" stroke="#B6822A" strokeWidth="1" />
                      <ellipse cx="8" cy="-4" rx="10" ry="7" fill="#F2C864" stroke="#B6822A" strokeWidth="1" />
                      <ellipse cx="-6" cy="5" rx="7" ry="5" fill="#F9DE91" stroke="#B6822A" strokeWidth="0.9" />
                      <ellipse cx="6" cy="5" rx="7" ry="5" fill="#F9DE91" stroke="#B6822A" strokeWidth="0.9" />
                      <line x1="0" y1="-9" x2="0" y2="9" stroke="#6E471B" strokeWidth="2" strokeLinecap="round" />
                    </g>
                  )}

                  {/* Front wrapping paper cone */}
                  <path
                    d="M 102 205 L 180 355 L 258 205 Q 218 228 180 218 Q 142 228 102 205 Z"
                    fill={selectedWrap?.color || '#F6E8D7'}
                    stroke={selectedWrap?.accent || '#DFC7A9'}
                    strokeWidth="2"
                  />
                  {/* Soft paper pleat highlight */}
                  <path
                    d="M 122 214 L 180 345 L 210 220"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />

                  {/* Satin Ribbon Bow */}
                  <g transform="translate(180, 280)">
                    <path
                      d="M -36 -5 C -26 -20 -4 -10 0 0 C -4 10 -26 20 -36 5 Z"
                      fill={selectedRibbon?.hex || '#E5989B'}
                    />
                    <path
                      d="M 36 -5 C 26 -20 4 -10 0 0 C 4 10 26 20 36 5 Z"
                      fill={selectedRibbon?.hex || '#E5989B'}
                    />
                    <path
                      d="M -4 4 L -20 46 L -9 40 L 0 47 L 0 6 Z"
                      fill={selectedRibbon?.hex || '#E5989B'}
                      opacity="0.92"
                    />
                    <path
                      d="M 4 4 L 20 46 L 9 40 L 0 47 L 0 6 Z"
                      fill={selectedRibbon?.hex || '#E5989B'}
                      opacity="0.92"
                    />
                    <circle cx="0" cy="0" r="8" fill={selectedRibbon?.hex || '#E5989B'} stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.5" />
                  </g>

                  {/* Twinkling LED fairy lights */}
                  {hasLed && (
                    <g>
                      {[
                        [135, 128],
                        [180, 108],
                        [224, 134],
                        [152, 175],
                        [206, 174],
                        [180, 152],
                        [122, 162],
                        [240, 160],
                      ].map(([lx, ly], i) => (
                        <g key={i} className="animate-twinkle" style={{ animationDelay: `${i * 0.25}s` }}>
                          <circle cx={lx} cy={ly} r="9" fill="#FFE68C" opacity="0.28" />
                          <circle cx={lx} cy={ly} r="3.2" fill="#FFF9D6" />
                        </g>
                      ))}
                    </g>
                  )}

                  {/* Miniature handwritten card preview */}
                  {hasCard && (
                    <g transform="translate(222, 238) rotate(8)">
                      <rect x="0" y="0" width="52" height="34" rx="4" fill="#FFFDF9" stroke="#DFC7B8" strokeWidth="1.2" />
                      <line x1="8" y1="12" x2="42" y2="12" stroke="#C48B82" strokeWidth="1.5" strokeLinecap="round" />
                      <line x1="8" y1="19" x2="36" y2="19" stroke="#DFC7B8" strokeWidth="1.3" strokeLinecap="round" />
                      <circle cx="42" cy="24" r="3" fill="#E5989B" />
                    </g>
                  )}
                </svg>
              </div>

              {/* Price Summary & CTA */}
              <div className="mt-5 pt-4 border-t border-[#F0E1D2]">
                <div className="flex items-end justify-between mb-3">
                  <div>
                    <p className="text-xs text-[#8C6239] font-medium">
                      Incluye armado artesanal y papel ({formatPrice(baseWrapPrice + (selectedWrap?.price || 0), settings.currencySymbol)})
                    </p>
                    <p className="text-xs text-[#9C7C6B] mt-0.5 line-clamp-2">
                      {selectedFlowers.length > 0
                        ? `${selectedWrap?.name} • Lazo ${selectedRibbon?.name}`
                        : 'Selecciona al menos 1 flor para calcular'}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <span className="text-xs uppercase tracking-wider text-[#9C7C6B] block">Total</span>
                    <span className="font-serif-display text-3xl font-bold text-[#4E3427]">
                      {formatPrice(totalPrice, settings.currencySymbol)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={handleAddCustomToCart}
                    disabled={selectedFlowers.length === 0}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#5C3D2E] hover:bg-[#452D21] disabled:opacity-40 text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-4 h-4 text-[#A7E6B6]" />
                        ¡Agregado!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        Añadir al carrito
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleDirectWhatsApp}
                    disabled={selectedFlowers.length === 0}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#25D366] hover:bg-[#1EB858] disabled:opacity-40 text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Pedir por WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Step-by-Step Controls */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Choose active pipe-cleaner color */}
            <div className="bg-white/90 rounded-3xl border border-[#EEDFD0] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                  1. Elige el color del limpiapipas
                </h3>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F7ECE0] text-[#8C6239]">
                  Activo: {activeColor.name}
                </span>
              </div>
              <p className="text-xs text-[#8D6E5D] mb-4">
                Selecciona un color y luego pulsa <strong>+</strong> en las flores que desees añadir en ese tono. ¡Puedes combinar varios colores!
              </p>
              <div className="flex flex-wrap gap-2.5">
                {petalColors.map((c) => {
                  const isSelected = activeColor.id === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setActiveColor(c)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#5C3D2E] bg-[#FFF4EA] text-[#4E3427] shadow-sm scale-105'
                          : 'border-[#EBDCD0] bg-white text-[#7A5B4B] hover:border-[#C48B82]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Add flowers */}
            <div className="bg-white/90 rounded-3xl border border-[#EEDFD0] p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                  2. Agrega tus flores artesanales
                </h3>
                <span className="text-xs font-semibold text-[#8C6239]">
                  {selectedFlowers.length} / 15 máx.
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {flowers.map((flower) => {
                  const count = countByFlower[flower.id] || 0;
                  return (
                    <div
                      key={flower.id}
                      className={`rounded-2xl p-4 border transition-all flex items-center justify-between gap-3 ${
                        count > 0
                          ? 'border-[#E5989B] bg-[#FFF8F7]'
                          : 'border-[#F0E3D6] bg-[#FFFCF9]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{flower.emoji}</span>
                          <h4 className="font-semibold text-sm text-[#4E3427] truncate">
                            {flower.name}
                          </h4>
                        </div>
                        <p className="text-xs text-[#8D6E5D] mt-1 line-clamp-1">
                          {flower.description}
                        </p>
                        <span className="inline-block mt-1.5 text-xs font-bold text-[#8C6239]">
                          {formatPrice(flower.price, settings.currencySymbol)} c/u
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => removeLastOfFlower(flower.id)}
                          disabled={count === 0}
                          className="w-8 h-8 rounded-full border border-[#E5D3C2] bg-white hover:bg-[#F7ECE0] disabled:opacity-35 flex items-center justify-center text-[#5C3D2E] cursor-pointer"
                          aria-label={`Quitar ${flower.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold text-[#4E3427]">
                          {count}
                        </span>
                        <button
                          onClick={() => addFlower(flower.id)}
                          disabled={selectedFlowers.length >= 15}
                          className="w-8 h-8 rounded-full bg-[#5C3D2E] hover:bg-[#452D21] disabled:opacity-35 flex items-center justify-center text-white cursor-pointer"
                          aria-label={`Añadir ${flower.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Wrap & Ribbon */}
            <div className="bg-white/90 rounded-3xl border border-[#EEDFD0] p-6 shadow-sm space-y-5">
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#4E3427] mb-3">
                  3. Envoltura y Lazo de Satén
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {wraps.map((w) => {
                    const active = selectedWrap?.id === w.id;
                    return (
                      <button
                        key={w.id}
                        onClick={() => setSelectedWrap(w)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#5C3D2E] bg-[#FFF4EA] shadow-sm'
                            : 'border-[#EFE2D5] bg-white hover:border-[#C48B82]'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: w.color }}
                          />
                          <span className="text-xs font-bold text-[#4E3427] leading-tight">
                            {w.name}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#8C6239]">
                          {w.price > 0 ? `+${formatPrice(w.price, settings.currencySymbol)}` : 'Incluido'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C6239] mb-2.5">
                  Color del lazo
                </p>
                <div className="flex flex-wrap gap-2">
                  {ribbons.map((r) => {
                    const active = selectedRibbon?.id === r.id;
                    return (
                      <button
                        key={r.id}
                        onClick={() => setSelectedRibbon(r)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                          active
                            ? 'border-[#5C3D2E] bg-[#FFF4EA] text-[#4E3427]'
                            : 'border-[#EFE2D5] bg-white text-[#7A5B4B]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: r.hex }}
                        />
                        {r.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 4: Magical Extras & Dedication */}
            <div className="bg-white/90 rounded-3xl border border-[#EEDFD0] p-6 shadow-sm">
              <h3 className="font-serif-display text-2xl font-bold text-[#4E3427] mb-3">
                4. Toques mágicos y dedicatoria
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                {extras.map((ex) => {
                  const checked = selectedExtras.includes(ex.id);
                  return (
                    <button
                      key={ex.id}
                      onClick={() => toggleExtra(ex.id)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                        checked
                          ? 'border-[#E5989B] bg-[#FCE8E9]/55 text-[#4E3427]'
                          : 'border-[#EFE2D5] bg-white text-[#7A5B4B] hover:border-[#DFC7B8]'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-semibold flex items-center gap-2">
                        <span
                          className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                            checked
                              ? 'bg-[#C48B82] border-[#C48B82] text-white'
                              : 'border-[#D5BFA9]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        {ex.name}
                      </span>
                      <span className="text-xs font-bold text-[#8C6239]">
                        +{formatPrice(ex.price, settings.currencySymbol)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="text-xs font-semibold text-[#6E4F3D] flex items-center gap-1.5 mb-1.5">
                  <Heart className="w-3.5 h-3.5 text-[#E5989B]" />
                  Dedicatoria personalizada (opcional)
                </label>
                <input
                  type="text"
                  value={dedication}
                  onChange={(e) => setDedication(e.target.value)}
                  maxLength={140}
                  placeholder="Ej: Para que estas flores duren tanto como mi cariño por ti..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E5D3C2] bg-[#FFFCF9] text-sm text-[#4E3427] placeholder:text-[#B69B8A] focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
