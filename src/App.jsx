import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CatalogSection from './components/CatalogSection';
import BouquetBuilder from './components/BouquetBuilder';
import WhyPipeFlowers from './components/WhyPipeFlowers';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import {
  loadLocalStore,
  saveLocalStore,
  fetchPublicStoreData,
  submitBuyerOrder,
} from './utils/storage';

function detectIsAdminRoute() {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || hash === '#admin' || hash === '#/admin';
}

export default function App() {
  const [storeData, setStoreData] = useState(() => loadLocalStore());
  const [isAdminRoute, setIsAdminRoute] = useState(() => detectIsAdminRoute());
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toast, setToast] = useState('');

  // Keep route synced with browser back/forward buttons
  useEffect(() => {
    const onRouteChange = () => setIsAdminRoute(detectIsAdminRoute());
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  // Load live public catalog from Vercel API / local server for buyers
  useEffect(() => {
    let mounted = true;
    if (!isAdminRoute) {
      fetchPublicStoreData().then(({ data }) => {
        if (mounted && data) {
          setStoreData((prev) => ({
            ...prev,
            settings: { ...prev.settings, ...data.settings },
            categories: data.categories,
            products: data.products,
            builderConfig: data.builderConfig,
          }));
        }
      });
    }
    return () => {
      mounted = false;
    };
  }, [isAdminRoute]);

  const navigateToStore = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2800);
  };

  const handleAddToCart = (newItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === newItem.id);
      if (existing) {
        return prev.map((item) =>
          item.id === newItem.id
            ? { ...item, quantity: item.quantity + (newItem.quantity || 1) }
            : item
        );
      }
      return [...prev, { ...newItem, quantity: newItem.quantity || 1 }];
    });
    showToast(`🌸 "${newItem.name}" añadido a tu carrito`);
  };

  const handleQuickAdd = (product) => {
    handleAddToCart({
      id: `${product.id}-${product.colors?.[0] || 'default'}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image,
      details: product.colors?.[0] ? `Color: ${product.colors[0]}` : '',
    });
  };

  const handleUpdateCartQty = (id, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: nextQty } : item))
    );
  };

  const handleRemoveCartItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleOrderCreated = async (newOrder) => {
    const nextData = {
      ...storeData,
      orders: [newOrder, ...(storeData.orders || [])],
    };
    setStoreData(nextData);
    saveLocalStore(nextData);
    await submitBuyerOrder(newOrder);
    showToast(`✨ Pedido #${newOrder.id} registrado y listo en WhatsApp`);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Separate Private Portal for Administrator (/admin)
  if (isAdminRoute) {
    return (
      <>
        <AdminPanel
          storeData={storeData}
          onSyncStoreData={setStoreData}
          onBackToStore={navigateToStore}
          onNotify={showToast}
        />
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#4E3427] text-[#FFF9F3] text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 border border-[#7A5442]">
            <Check className="w-4 h-4 text-[#A7E6B6]" />
            {toast}
          </div>
        )}
      </>
    );
  }

  // Clean Public Storefront for Buyers (/)
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9F3] text-[#4E3427]">
      <Navbar
        settings={storeData.settings}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        <Hero settings={storeData.settings} />
        <CatalogSection
          products={storeData.products}
          categories={storeData.categories}
          settings={storeData.settings}
          onSelectProduct={setSelectedProduct}
          onQuickAdd={handleQuickAdd}
        />
        <BouquetBuilder
          builderConfig={storeData.builderConfig}
          settings={storeData.settings}
          onAddToCart={handleAddToCart}
        />
        <WhyPipeFlowers />
      </main>

      <Footer settings={storeData.settings} />

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          settings={storeData.settings}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* Shopping Cart & WhatsApp Checkout Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        settings={storeData.settings}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onOrderCreated={handleOrderCreated}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#4E3427] text-[#FFF9F3] text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 border border-[#7A5442]">
          <Check className="w-4 h-4 text-[#A7E6B6]" />
          {toast}
        </div>
      )}
    </div>
  );
}
