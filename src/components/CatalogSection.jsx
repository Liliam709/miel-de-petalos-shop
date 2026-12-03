import React, { useMemo, useState } from 'react';
import { Search, ShoppingBag, MessageCircle, Eye, Sparkles, SlidersHorizontal } from 'lucide-react';
import { formatPrice, buildWhatsAppUrl, buildQuickProductMessage } from '../utils/whatsapp';

export default function CatalogSection({
  products,
  categories,
  settings,
  onSelectProduct,
  onQuickAdd,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const catOk = activeCategory === 'all' || p.category === activeCategory;
      const textOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.badge || '').toLowerCase().includes(q);
      return catOk && textOk;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else {
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return list;
  }, [products, activeCategory, searchQuery, sortBy]);

  return (
    <section id="catalogo" className="py-16 lg:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#C48B82] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Colección Artesanal
            </span>
            <h2 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#4E3427]">
              Nuestro Catálogo de Flores
            </h2>
            <p className="text-[#7A5B4B] mt-2 max-w-xl text-sm sm:text-base">
              Cada ramo se moldea a mano con limpiapipas suaves de alta densidad. Puedes pedirlo tal cual o personalizar los colores.
            </p>
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#A98A78] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar tulipanes, girasol..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#E8D8C8] text-sm text-[#4E3427] placeholder:text-[#B59A89] focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal className="w-4 h-4 text-[#8C6239] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pl-9 pr-8 py-2.5 rounded-full bg-white border border-[#E8D8C8] text-sm font-medium text-[#5C3D2E] focus:outline-none focus:ring-2 focus:ring-[#E5989B] cursor-pointer"
              >
                <option value="featured">Destacados</option>
                <option value="price-asc">Menor precio</option>
                <option value="price-desc">Mayor precio</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#5C3D2E] text-[#FFF9F3] shadow-md shadow-[#5C3D2E]/15'
                    : 'bg-white border border-[#EBDCD0] text-[#6E4F3D] hover:bg-[#F7ECE0]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-[#EFE2D5]">
            <p className="font-serif-display text-2xl font-bold text-[#4E3427]">
              No encontramos flores con esa búsqueda
            </p>
            <p className="text-sm text-[#8D6E5D] mt-1">
              Prueba con otra categoría o crea tu propio diseño en el Estudio Arma tu Ramo.
            </p>
            <button
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 px-5 py-2 rounded-full bg-[#5C3D2E] text-white text-sm font-semibold cursor-pointer"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => {
              const directMsg = buildQuickProductMessage(
                product,
                product.colors?.[0] || '',
                '',
                settings
              );
              const waHref = buildWhatsAppUrl(
                settings.whatsappCountryCode,
                settings.whatsappNumber,
                directMsg
              );

              return (
                <article
                  key={product.id}
                  className="group bg-white rounded-[1.75rem] border border-[#EFE2D5] overflow-hidden shadow-sm hover:shadow-xl hover:shadow-[#8C6239]/10 transition-all duration-300 flex flex-col"
                >
                  {/* Image Header */}
                  <div className="relative aspect-square overflow-hidden bg-[#FAF1E7]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                        !product.available ? 'grayscale opacity-65' : ''
                      }`}
                    />

                    {/* Badges */}
                    <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                      {product.badge && (
                        <span className="px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm text-[#8C6239] text-xs font-bold shadow-sm border border-[#EFE2D5]">
                          {product.badge}
                        </span>
                      )}
                      {!product.available && (
                        <span className="px-3 py-1 rounded-full bg-[#5C3D2E] text-white text-xs font-bold">
                          Agotado
                        </span>
                      )}
                    </div>

                    {/* Quick view hover button */}
                    <button
                      onClick={() => onSelectProduct(product)}
                      className="absolute bottom-3.5 right-3.5 w-10 h-10 rounded-full bg-white/92 hover:bg-[#5C3D2E] text-[#5C3D2E] hover:text-white shadow-md flex items-center justify-center transition-all cursor-pointer"
                      title="Ver detalles y personalizar"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {product.stems && (
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7F4E]">
                            {product.stems}
                          </span>
                        )}
                        <h3
                          onClick={() => onSelectProduct(product)}
                          className="font-serif-display text-2xl font-bold text-[#4E3427] leading-snug mt-0.5 cursor-pointer hover:text-[#C48B82] transition-colors"
                        >
                          {product.name}
                        </h3>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#7A5B4B] mt-2 line-clamp-2 flex-1">
                      {product.description}
                    </p>

                    {/* Available colors chips */}
                    {product.colors?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {product.colors.slice(0, 3).map((col) => (
                          <span
                            key={col}
                            className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FAF2EA] text-[#8C6239] font-medium"
                          >
                            {col}
                          </span>
                        ))}
                        {product.colors.length > 3 && (
                          <span className="text-[11px] px-2 py-0.5 text-[#A48372] font-medium">
                            +{product.colors.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Price & Actions */}
                    <div className="mt-5 pt-4 border-t border-[#F4E9DE] flex items-center justify-between gap-2">
                      <div>
                        {product.oldPrice && (
                          <span className="text-xs text-[#B39584] line-through block">
                            {formatPrice(product.oldPrice, settings.currencySymbol)}
                          </span>
                        )}
                        <span className="text-xl font-bold text-[#4E3427]">
                          {formatPrice(product.price, settings.currencySymbol)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-10 h-10 rounded-full bg-[#25D366]/14 hover:bg-[#25D366] text-[#1D7A41] hover:text-white flex items-center justify-center transition-colors"
                          title="Pedir directo por WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>

                        <button
                          onClick={() => onQuickAdd(product)}
                          disabled={!product.available}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          Añadir
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
