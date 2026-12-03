import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  Wand2,
  Database,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Check,
  X,
  MessageCircle,
  Download,
  Lock,
  ArrowLeft,
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Cloud,
  CloudOff,
  Copy,
  Link as LinkIcon,
  LogOut,
} from 'lucide-react';
import {
  formatPrice,
  buildWhatsAppUrl,
  cleanWhatsAppPhone,
  buildWhatsAppBusinessWelcomeTemplate,
} from '../utils/whatsapp';
import {
  compressImageFile,
  fetchAdminStoreData,
  saveAdminStoreData,
} from '../utils/storage';
import { DEFAULT_STORE_DATA } from '../data/defaultStore';

const COUNTRY_CODES = [
  { code: '51', label: 'Perú (+51)' },
  { code: '52', label: 'México (+52)' },
  { code: '57', label: 'Colombia (+57)' },
  { code: '54', label: 'Argentina (+54)' },
  { code: '56', label: 'Chile (+56)' },
  { code: '593', label: 'Ecuador (+593)' },
  { code: '591', label: 'Bolivia (+591)' },
  { code: '58', label: 'Venezuela (+58)' },
  { code: '502', label: 'Guatemala (+502)' },
  { code: '506', label: 'Costa Rica (+506)' },
  { code: '507', label: 'Panamá (+507)' },
  { code: '34', label: 'España (+34)' },
  { code: '1', label: 'EE.UU. / RD (+1)' },
];

const ORDER_STATUSES = ['Nuevo', 'En preparación', 'Listo', 'Entregado', 'Cancelado'];

export default function AdminPanel({
  storeData,
  onSyncStoreData,
  onBackToStore,
  onNotify,
}) {
  const [isAuthed, setIsAuthed] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [copiedUrl, setCopiedUrl] = useState('');

  // Product Form State
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Settings & builder drafts
  const [settingsDraft, setSettingsDraft] = useState(storeData.settings);
  const [builderDraft, setBuilderDraft] = useState(storeData.builderConfig);

  const { settings, products, orders, categories } = storeData;

  const storeUrl = typeof window !== 'undefined' ? `${window.location.origin}/` : '/';
  const adminUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/admin` : '/admin';

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelado');
    const totalRevenue = activeOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingCount = orders.filter(
      (o) => o.status === 'Nuevo' || o.status === 'En preparación'
    ).length;
    return {
      totalProducts: products.length,
      availableProducts: products.filter((p) => p.available).length,
      totalOrders: orders.length,
      pendingCount,
      totalRevenue,
    };
  }, [products, orders]);

  const persistChanges = async (nextData, passwordOverride) => {
    setSaving(true);
    onSyncStoreData(nextData);
    const pwdToUse = passwordOverride ?? adminPassword;
    const result = await saveAdminStoreData(nextData, pwdToUse);
    setCloudConnected(Boolean(result.cloudConnected));
    if (nextData.settings?.adminPassword) {
      setAdminPassword(nextData.settings.adminPassword);
    }
    setSaving(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    const pwd = passwordInput.trim();
    const res = await fetchAdminStoreData(pwd);
    setAuthLoading(false);

    if (!res.ok) {
      setAuthError('Contraseña incorrecta. Verifica e intenta nuevamente.');
      return;
    }

    const hydrated = res.data || storeData;
    onSyncStoreData(hydrated);
    setSettingsDraft(hydrated.settings);
    setBuilderDraft(hydrated.builderConfig);
    setAdminPassword(pwd);
    setCloudConnected(Boolean(res.cloudConnected));
    setIsAuthed(true);
  };

  const handleRefreshCloud = async () => {
    const res = await fetchAdminStoreData(adminPassword);
    if (res.ok && res.data) {
      onSyncStoreData(res.data);
      setSettingsDraft(res.data.settings);
      setBuilderDraft(res.data.builderConfig);
      setCloudConnected(Boolean(res.cloudConnected));
      onNotify('Datos actualizados desde el servidor');
    }
  };

  const copyLink = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUrl(label);
      setTimeout(() => setCopiedUrl(''), 2000);
    } catch {
      // ignore
    }
  };

  // --- Product CRUD ---
  const openNewProductForm = () => {
    setEditingProduct({
      id: `prod-${Date.now()}`,
      name: '',
      category: 'ramos',
      price: 45,
      oldPrice: '',
      badge: 'Nuevo',
      description: '',
      image: '/images/prod-tulipanes.png',
      colorsText: 'Rosa Pastel, Crema, Lila',
      stems: '5 flores',
      featured: true,
      available: true,
      isNew: true,
    });
    setShowProductForm(true);
  };

  const openEditProductForm = (product) => {
    setEditingProduct({
      ...product,
      oldPrice: product.oldPrice ?? '',
      colorsText: (product.colors || []).join(', '),
      isNew: false,
    });
    setShowProductForm(true);
  };

  const handleProductImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const dataUrl = await compressImageFile(file, 900, 0.82);
      setEditingProduct((prev) => ({ ...prev, image: dataUrl }));
      onNotify('Foto cargada y optimizada correctamente');
    } catch {
      onNotify('No se pudo procesar la imagen seleccionada');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct.name.trim()) return;

    const cleanProduct = {
      id: editingProduct.id,
      name: editingProduct.name.trim(),
      category: editingProduct.category,
      price: Number(editingProduct.price || 0),
      oldPrice: editingProduct.oldPrice !== '' ? Number(editingProduct.oldPrice) : null,
      badge: editingProduct.badge?.trim() || '',
      description: editingProduct.description?.trim() || '',
      image: editingProduct.image || '/images/prod-tulipanes.png',
      colors: editingProduct.colorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      stems: editingProduct.stems?.trim() || '',
      featured: Boolean(editingProduct.featured),
      available: Boolean(editingProduct.available),
    };

    const nextProducts = editingProduct.isNew
      ? [cleanProduct, ...products]
      : products.map((p) => (p.id === cleanProduct.id ? cleanProduct : p));

    await persistChanges({ ...storeData, products: nextProducts });
    setShowProductForm(false);
    setEditingProduct(null);
    onNotify(editingProduct.isNew ? 'Producto publicado en la tienda' : 'Producto actualizado');
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este producto del catálogo?')) return;
    await persistChanges({
      ...storeData,
      products: products.filter((p) => p.id !== id),
    });
    onNotify('Producto eliminado');
  };

  const handleToggleProductField = async (id, field) => {
    await persistChanges({
      ...storeData,
      products: products.map((p) => (p.id === id ? { ...p, [field]: !p[field] } : p)),
    });
  };

  // --- Orders ---
  const handleChangeOrderStatus = async (orderId, newStatus) => {
    await persistChanges({
      ...storeData,
      orders: orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
    });
    onNotify(`Pedido #${orderId} actualizado a "${newStatus}"`);
  };

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm(`¿Eliminar el registro del pedido #${orderId}?`)) return;
    await persistChanges({
      ...storeData,
      orders: orders.filter((o) => o.id !== orderId),
    });
  };

  // --- Settings Save ---
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const cleanedNum = String(settingsDraft.whatsappNumber || '').replace(/\D/g, '');
    const updatedSettings = {
      ...settingsDraft,
      whatsappNumber: cleanedNum,
      whatsappConfigured: cleanedNum.length >= 7 && cleanedNum !== '999999999',
      deliveryFee: Number(settingsDraft.deliveryFee || 0),
      freeDeliveryThreshold: Number(settingsDraft.freeDeliveryThreshold || 0),
    };
    setSettingsDraft(updatedSettings);
    await persistChanges({ ...storeData, settings: updatedSettings }, adminPassword);
    onNotify('¡Configuración de tienda y WhatsApp guardada!');
  };

  // --- Builder Pricing Save ---
  const handleSaveBuilder = async (e) => {
    e.preventDefault();
    await persistChanges({ ...storeData, builderConfig: builderDraft });
    onNotify('Precios del Estudio Arma tu Ramo actualizados');
  };

  // --- Backup Export / Import ---
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(storeData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `miel-de-petalos-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Respaldo JSON descargado');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed && parsed.settings && Array.isArray(parsed.products)) {
          await persistChanges(parsed);
          setSettingsDraft(parsed.settings);
          setBuilderDraft(parsed.builderConfig || storeData.builderConfig);
          onNotify('Respaldo importado y publicado correctamente');
        } else {
          onNotify('El archivo JSON no tiene un formato válido');
        }
      } catch {
        onNotify('Error al leer el archivo JSON');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDemo = async () => {
    if (!window.confirm('¿Restaurar todos los productos y configuración de fábrica?')) return;
    await persistChanges(DEFAULT_STORE_DATA);
    setSettingsDraft(DEFAULT_STORE_DATA.settings);
    setBuilderDraft(DEFAULT_STORE_DATA.builderConfig);
    onNotify('Tienda restaurada a valores iniciales');
  };

  // --- Standalone Admin Login Screen (/admin) ---
  if (!isAuthed) {
    return (
      <section className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-b from-[#FFF9F3] to-[#F5E7D9]">
        <div className="max-w-md w-full bg-white rounded-[2rem] border border-[#EEDFD0] shadow-xl p-8">
          <button
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6239] hover:text-[#4E3427] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Ir a la tienda pública
          </button>

          <div className="text-center mb-6">
            <div className="w-20 h-20 mx-auto rounded-full overflow-hidden ring-2 ring-[#DFC4AA] mb-3 bg-[#FDF3E7]">
              <img
                src="/images/logo-hd.png"
                alt="Miel de Pétalos"
                className="w-full h-full object-cover scale-105"
              />
            </div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#FCE8E9] text-[#A2635D] text-[11px] font-bold uppercase tracking-wider mb-2">
              Acceso Privado (/admin)
            </span>
            <h1 className="font-serif-display text-3xl font-bold text-[#4E3427]">
              Panel Administrador
            </h1>
            <p className="text-sm text-[#8D6E5D] mt-1">
              Solo para el dueño de {settings.storeName}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#8C6239] block mb-1.5">
                Clave de acceso
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A48372] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Ingresa tu clave"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E5D3C2] bg-[#FFFCF9] text-sm focus:outline-none focus:ring-2 focus:ring-[#E5989B]"
                  autoFocus
                />
              </div>
            </div>

            {authError && (
              <p className="text-xs font-semibold text-[#B93E3E] bg-[#FDECEC] px-3 py-2 rounded-xl">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] disabled:opacity-60 text-white font-semibold text-sm shadow-md transition cursor-pointer"
            >
              {authLoading ? 'Verificando...' : 'Ingresar al Panel'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
    { id: 'products', label: `Productos (${products.length})`, icon: Package },
    { id: 'orders', label: `Pedidos (${orders.length})`, icon: ShoppingBag },
    { id: 'builder', label: 'Arma tu Ramo', icon: Wand2 },
    { id: 'settings', label: 'WhatsApp y Tienda', icon: Settings },
    { id: 'backup', label: 'Respaldo', icon: Database },
  ];

  const fullPhone = cleanWhatsAppPhone(
    settingsDraft.whatsappCountryCode,
    settingsDraft.whatsappNumber
  );

  return (
    <div className="min-h-screen bg-[#FFF9F3]">
      {/* Dedicated Private Admin Header (completely separate from buyer navbar) */}
      <header className="sticky top-0 z-30 bg-[#4E3427] text-[#FFF9F3] border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-[#DFC4AA] bg-[#FDF3E7] shrink-0">
              <img
                src="/images/logo-hd.png"
                alt="Logo"
                className="w-full h-full object-cover scale-105"
              />
            </div>
            <div className="leading-tight truncate">
              <span className="text-[10px] uppercase tracking-widest text-[#F4C7C9] font-bold block">
                Modo Administrador • /admin
              </span>
              <span className="font-serif-display text-lg sm:text-xl font-bold truncate">
                {settings.storeName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                cloudConnected
                  ? 'bg-[#25D366]/20 text-[#A7F3C1]'
                  : 'bg-[#F4C95D]/20 text-[#FDE6A8]'
              }`}
            >
              {cloudConnected ? (
                <>
                  <Cloud className="w-3.5 h-3.5" />
                  {saving ? 'Guardando...' : 'Sincronizado'}
                </>
              ) : (
                <>
                  <CloudOff className="w-3.5 h-3.5" />
                  Solo este navegador
                </>
              )}
            </span>

            <button
              onClick={handleRefreshCloud}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              title="Actualizar pedidos y datos"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFF9F3] text-[#4E3427] hover:bg-[#F7ECE0] text-xs font-bold transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Abrir Tienda</span>
            </a>

            <button
              onClick={() => {
                setIsAuthed(false);
                setPasswordInput('');
              }}
              className="p-2 rounded-full bg-white/10 hover:bg-[#C94C4C] text-white cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#EFE2D5]">
          <div>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#4E3427]">
              Centro de Control de la Tienda
            </h1>
            <p className="text-xs sm:text-sm text-[#8D6E5D] mt-0.5">
              Tus clientes solo ven la tienda pública; tú manejas todo desde aquí.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={onBackToStore}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] text-white text-xs font-bold transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Ver como Comprador
            </button>
          </div>
        </div>

        {/* Warning banner if WhatsApp is still placeholder */}
        {!settings.whatsappConfigured && (
          <div className="mb-6 rounded-2xl bg-[#FFF4DC] border border-[#F0D599] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#B7822E] shrink-0 mt-0.5" />
              <div className="text-sm text-[#6B4A1B]">
                <strong>¡Conecta tu número real de WhatsApp!</strong> Actualmente hay un número de ejemplo. Configura tu número para recibir los pedidos directamente en tu celular.
              </div>
            </div>
            <button
              onClick={() => setActiveTab('settings')}
              className="px-4 py-2 rounded-full bg-[#5C3D2E] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Configurar WhatsApp ahora
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-[#5C3D2E] text-white shadow-sm'
                    : 'bg-white border border-[#EBDCD0] text-[#6E4F3D] hover:bg-[#F7ECE0]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Separate URLs Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-[#CBEAD2] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D7A41] flex items-center gap-1.5">
                    <LinkIcon className="w-3.5 h-3.5" />
                    Link público para compradores (compartir en redes)
                  </span>
                  <p className="text-sm font-bold text-[#4E3427] truncate mt-1">{storeUrl}</p>
                </div>
                <button
                  onClick={() => copyLink(storeUrl, 'store')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#E9F7EE] hover:bg-[#D5F0DF] text-[#1D7A41] text-xs font-bold shrink-0 cursor-pointer"
                >
                  {copiedUrl === 'store' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl === 'store' ? 'Copiado' : 'Copiar'}
                </button>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-[#EEDFD0] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C6239] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Tu link privado de Administrador (no compartir)
                  </span>
                  <p className="text-sm font-bold text-[#4E3427] truncate mt-1">{adminUrl}</p>
                </div>
                <button
                  onClick={() => copyLink(adminUrl, 'admin')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F7ECE0] hover:bg-[#EFE0D0] text-[#5C3D2E] text-xs font-bold shrink-0 cursor-pointer"
                >
                  {copiedUrl === 'admin' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedUrl === 'admin' ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white rounded-3xl p-5 border border-[#EFE2D5]">
                <span className="text-xs font-bold uppercase text-[#8D6E5D]">Productos Activos</span>
                <p className="font-serif-display text-4xl font-bold text-[#4E3427] mt-1">
                  {stats.availableProducts}{' '}
                  <span className="text-base font-sans text-[#A48372]">/ {stats.totalProducts}</span>
                </p>
              </div>
              <div className="bg-white rounded-3xl p-5 border border-[#EFE2D5]">
                <span className="text-xs font-bold uppercase text-[#8D6E5D]">Pedidos Pendientes</span>
                <p className="font-serif-display text-4xl font-bold text-[#C48B82] mt-1">
                  {stats.pendingCount}
                </p>
              </div>
              <div className="bg-white rounded-3xl p-5 border border-[#EFE2D5]">
                <span className="text-xs font-bold uppercase text-[#8D6E5D]">Ventas Registradas</span>
                <p className="font-serif-display text-4xl font-bold text-[#6B7F4E] mt-1">
                  {formatPrice(stats.totalRevenue, settings.currencySymbol)}
                </p>
              </div>
              <div className="bg-white rounded-3xl p-5 border border-[#EFE2D5]">
                <span className="text-xs font-bold uppercase text-[#8D6E5D]">Estado WhatsApp</span>
                <p className="text-base font-bold mt-2 flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      settings.whatsappConfigured ? 'bg-[#25D366]' : 'bg-[#E6A23C]'
                    }`}
                  />
                  {settings.whatsappConfigured
                    ? `+${cleanWhatsAppPhone(settings.whatsappCountryCode, settings.whatsappNumber)}`
                    : 'Pendiente de configurar'}
                </p>
              </div>
            </div>

            {/* Enhanced HD Logo Preview Card */}
            <div className="bg-white rounded-3xl border border-[#EFE2D5] p-6 flex flex-col md:flex-row items-center gap-6">
              <div className="w-36 h-36 rounded-full overflow-hidden ring-4 ring-[#F4E3D3] shadow-md shrink-0 bg-[#FDF3E7]">
                <img
                  src="/images/logo-hd.png"
                  alt="Logo restaurado en alta definición"
                  className="w-full h-full object-cover scale-105"
                />
              </div>
              <div className="flex-1 text-center md:text-left">
                <span className="inline-block px-3 py-1 rounded-full bg-[#E9F0E1] text-[#4C6134] text-xs font-bold mb-2">
                  ✨ Logo Restaurado en Alta Definición (HD)
                </span>
                <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                  Tu logo de Miel de Pétalos aclarado y listo para usar
                </h3>
                <p className="text-sm text-[#7A5B4B] mt-1">
                  Descárgalo en alta calidad para usarlo en tu foto de perfil de WhatsApp Business, Instagram o etiquetas impresas.
                </p>
                <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2.5">
                  <a
                    href="/images/logo-hd.png"
                    download="Miel-de-Petalos-Logo-HD.png"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] text-white text-xs font-bold"
                  >
                    <Download className="w-4 h-4" />
                    Descargar Logo HD (.PNG)
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                Catálogo de Productos
              </h2>
              <button
                onClick={openNewProductForm}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Nuevo Producto
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl border border-[#EFE2D5] overflow-hidden flex flex-col"
                >
                  <div className="flex gap-3.5 p-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-22 h-22 rounded-2xl object-cover shrink-0 bg-[#FAF1E7]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            product.available
                              ? 'bg-[#E9F0E1] text-[#4C6134]'
                              : 'bg-[#FDECEC] text-[#B93E3E]'
                          }`}
                        >
                          {product.available ? 'Disponible' : 'Agotado'}
                        </span>
                        {product.badge && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FCE8E9] text-[#A2635D]">
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-[#4E3427] mt-1 line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-base font-bold text-[#8C6239] mt-1">
                        {formatPrice(product.price, settings.currencySymbol)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto px-4 py-3 bg-[#FFFBF6] border-t border-[#F4E9DE] flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleToggleProductField(product.id, 'available')}
                      className="text-xs font-semibold text-[#6E4F3D] hover:text-[#4E3427] cursor-pointer"
                    >
                      {product.available ? 'Marcar agotado' : 'Activar stock'}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditProductForm(product)}
                        className="p-2 rounded-xl bg-white border border-[#E5D3C2] text-[#5C3D2E] hover:bg-[#F7ECE0] cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2 rounded-xl bg-white border border-[#F3D1D1] text-[#C94C4C] hover:bg-[#FDECEC] cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Product Add/Edit Modal */}
            {showProductForm && editingProduct && (
              <div
                className="fixed inset-0 z-50 bg-[#2E1E16]/55 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setShowProductForm(false)}
              >
                <div
                  className="bg-[#FFFDF9] rounded-[2rem] max-w-2xl w-full p-6 sm:p-7 border border-[#EEDFD0] shadow-2xl max-h-[92vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-serif-display text-3xl font-bold text-[#4E3427]">
                      {editingProduct.isNew ? 'Agregar Nuevo Producto' : 'Editar Producto'}
                    </h3>
                    <button
                      onClick={() => setShowProductForm(false)}
                      className="w-9 h-9 rounded-full bg-[#F7ECE0] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveProduct} className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-[#FAF2EA] border border-[#EEDFD0]">
                      <img
                        src={editingProduct.image}
                        alt="Vista previa"
                        className="w-24 h-24 rounded-2xl object-cover bg-white shrink-0"
                      />
                      <div className="flex-1 w-full space-y-2">
                        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#5C3D2E] text-white text-xs font-bold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          {uploadingImg ? 'Procesando...' : 'Subir foto desde mi dispositivo'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProductImageUpload}
                            className="hidden"
                          />
                        </label>
                        <input
                          type="text"
                          value={editingProduct.image}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, image: e.target.value })
                          }
                          placeholder="O pega la URL de una imagen"
                          className="w-full px-3 py-1.5 rounded-xl border border-[#E5D3C2] bg-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                          Nombre del ramo o producto *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingProduct.name}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, name: e.target.value })
                          }
                          placeholder="Ej: Ramo de 9 Tulipanes Rosa Pastel"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                          Precio ({settings.currencySymbol}) *
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          required
                          value={editingProduct.price}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, price: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                          Precio anterior tachado (opcional)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={editingProduct.oldPrice}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, oldPrice: e.target.value })
                          }
                          placeholder="Dejar vacío si no hay oferta"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                          Categoría
                        </label>
                        <select
                          value={editingProduct.category}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, category: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                        >
                          {categories
                            .filter((c) => c.id !== 'all')
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                          Etiqueta destacada
                        </label>
                        <input
                          type="text"
                          value={editingProduct.badge}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, badge: e.target.value })
                          }
                          placeholder="Ej: Más vendido, Con Luces LED"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                          Cantidad de flores / detalle
                        </label>
                        <input
                          type="text"
                          value={editingProduct.stems}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, stems: e.target.value })
                          }
                          placeholder="Ej: 7 tulipanes + papel coreano"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                          Colores disponibles (separados por coma)
                        </label>
                        <input
                          type="text"
                          value={editingProduct.colorsText}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, colorsText: e.target.value })
                          }
                          placeholder="Rosa Pastel, Crema, Lila"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                          Descripción
                        </label>
                        <textarea
                          rows={3}
                          value={editingProduct.description}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, description: e.target.value })
                          }
                          placeholder="Describe los detalles artesanales, papel de envoltura y extras..."
                          className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-6 pt-1">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C3D2E] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProduct.available}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, available: e.target.checked })
                          }
                          className="rounded accent-[#5C3D2E]"
                        />
                        Disponible para venta
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C3D2E] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProduct.featured}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, featured: e.target.checked })
                          }
                          className="rounded accent-[#5C3D2E]"
                        />
                        Mostrar primero (Destacado)
                      </label>
                    </div>

                    <div className="flex justify-end gap-2.5 pt-4 border-t border-[#EFE2D5]">
                      <button
                        type="button"
                        onClick={() => setShowProductForm(false)}
                        className="px-5 py-2.5 rounded-full border border-[#E5D3C2] text-sm font-semibold text-[#6E4F3D] cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] text-white text-sm font-bold cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        Guardar Producto
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                Pedidos Generados hacia WhatsApp
              </h2>
              <button
                onClick={handleRefreshCloud}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E5D3C2] text-xs font-bold text-[#5C3D2E] hover:bg-[#F7ECE0] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Actualizar lista
              </button>
            </div>
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#EFE2D5] text-sm text-[#8D6E5D]">
                Aún no hay pedidos registrados. Cuando un cliente confirme desde el carrito, aparecerá aquí automáticamente.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl p-5 border border-[#EFE2D5] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F4E9DE]">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#4E3427]">#{order.id}</span>
                          <span className="text-xs text-[#9C7C6B]">
                            {new Date(order.createdAt).toLocaleString('es-ES')}
                          </span>
                        </div>
                        <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                          {order.customerName}
                        </h3>
                        <p className="text-xs text-[#7A5B4B]">
                          {order.deliveryType} • {order.address} • Pago: {order.paymentMethod}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <select
                          value={order.status}
                          onChange={(e) => handleChangeOrderStatus(order.id, e.target.value)}
                          className="px-3.5 py-2 rounded-full border border-[#E5D3C2] bg-[#FFFBF6] text-xs font-bold text-[#4E3427] cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              Estado: {st}
                            </option>
                          ))}
                        </select>
                        <span className="px-3.5 py-2 rounded-full bg-[#E9F0E1] text-[#4C6134] text-xs font-bold">
                          {formatPrice(order.total, settings.currencySymbol)}
                        </span>
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="p-2 rounded-full text-[#C94C4C] hover:bg-[#FDECEC] cursor-pointer"
                          title="Eliminar pedido"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {order.items?.map((it, idx) => (
                        <div key={idx} className="text-xs sm:text-sm text-[#5C3D2E]">
                          <strong>
                            {it.quantity}x {it.name}
                          </strong>{' '}
                          — {formatPrice(it.price * it.quantity, settings.currencySymbol)}
                          {it.details && (
                            <span className="block text-xs text-[#8D6E5D] ml-4">{it.details}</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {order.note && (
                      <p className="text-xs bg-[#FFF8F0] border border-[#F0E1D2] rounded-xl px-3.5 py-2 text-[#6E4F3D]">
                        💌 <strong>Nota:</strong> {order.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: BUILDER CONFIG */}
        {activeTab === 'builder' && (
          <form onSubmit={handleSaveBuilder} className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#EFE2D5] space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#4E3427]">
                    Configuración del Estudio "Arma tu Ramo"
                  </h2>
                  <p className="text-xs text-[#8D6E5D]">
                    Edita nombres, precios, descripciones o agrega nuevas flores y extras mágicos.
                  </p>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer shrink-0"
                >
                  <Check className="w-4 h-4" />
                  Guardar Cambios
                </button>
              </div>

              <div className="max-w-xs">
                <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                  Costo base de armado y papel ({settings.currencySymbol})
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={builderDraft.baseWrapPrice}
                  onChange={(e) =>
                    setBuilderDraft({
                      ...builderDraft,
                      baseWrapPrice: Number(e.target.value),
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] text-sm font-semibold"
                />
              </div>

              {/* FLOWERS EDITOR (Edit name, emoji, description, visual shape, price + Add/Delete) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8C6239]">
                    Flores disponibles ({builderDraft.flowers.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const newFlower = {
                        id: `flor-${Date.now()}`,
                        name: 'Nueva Flor Artesanal',
                        price: 8,
                        emoji: '🌸',
                        shape: 'margarita',
                        defaultColor: '#F3B0BC',
                        description: 'Hecha a mano pétalo a pétalo con limpiapipas.',
                      };
                      setBuilderDraft({
                        ...builderDraft,
                        flowers: [...builderDraft.flowers, newFlower],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FCE8E9] hover:bg-[#F5D3D6] text-[#8C4A47] text-xs font-bold cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar Flor
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {builderDraft.flowers.map((f, idx) => (
                    <div
                      key={f.id}
                      className="p-4 rounded-2xl border border-[#EFE2D5] bg-[#FFFCF9] space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={f.emoji || '🌸'}
                          onChange={(e) => {
                            const updated = [...builderDraft.flowers];
                            updated[idx] = { ...f, emoji: e.target.value };
                            setBuilderDraft({ ...builderDraft, flowers: updated });
                          }}
                          maxLength={4}
                          title="Emoji"
                          className="w-11 px-2 py-1.5 rounded-lg border border-[#E5D3C2] bg-white text-center text-base shrink-0"
                        />
                        <input
                          type="text"
                          value={f.name}
                          onChange={(e) => {
                            const updated = [...builderDraft.flowers];
                            updated[idx] = { ...f, name: e.target.value };
                            setBuilderDraft({ ...builderDraft, flowers: updated });
                          }}
                          placeholder="Nombre de la flor"
                          className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#E5D3C2] bg-white text-sm font-semibold text-[#4E3427]"
                        />
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-xs font-bold text-[#8C6239]">
                            {settings.currencySymbol}
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={f.price}
                            onChange={(e) => {
                              const updated = [...builderDraft.flowers];
                              updated[idx] = { ...f, price: Number(e.target.value) };
                              setBuilderDraft({ ...builderDraft, flowers: updated });
                            }}
                            className="w-18 px-2 py-1.5 rounded-lg border border-[#E5D3C2] bg-white text-sm font-bold text-right"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={builderDraft.flowers.length <= 1}
                          onClick={() => {
                            setBuilderDraft({
                              ...builderDraft,
                              flowers: builderDraft.flowers.filter((_, i) => i !== idx),
                            });
                          }}
                          className="p-1.5 rounded-lg text-[#C94C4C] hover:bg-[#FDECEC] disabled:opacity-30 cursor-pointer shrink-0"
                          title="Eliminar flor"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={f.description || ''}
                          onChange={(e) => {
                            const updated = [...builderDraft.flowers];
                            updated[idx] = { ...f, description: e.target.value };
                            setBuilderDraft({ ...builderDraft, flowers: updated });
                          }}
                          placeholder="Descripción corta"
                          className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-[#EFE2D5] bg-white text-xs text-[#6E4F3D]"
                        />
                        <select
                          value={f.shape || f.id}
                          onChange={(e) => {
                            const updated = [...builderDraft.flowers];
                            updated[idx] = { ...f, shape: e.target.value };
                            setBuilderDraft({ ...builderDraft, flowers: updated });
                          }}
                          title="Forma en la vista previa"
                          className="px-2.5 py-1.5 rounded-lg border border-[#EFE2D5] bg-white text-xs text-[#6E4F3D]"
                        >
                          <option value="tulipan">Forma: Tulipán</option>
                          <option value="margarita">Forma: Margarita</option>
                          <option value="girasol">Forma: Girasol</option>
                          <option value="rosa">Forma: Rosa</option>
                          <option value="lavanda">Forma: Lavanda</option>
                          <option value="lirio">Forma: Lirio</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* EXTRAS EDITOR (Edit name & price + Add/Delete) */}
              <div className="space-y-3 pt-2 border-t border-[#F4E9DE]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8C6239]">
                    Extras mágicos ({builderDraft.extras.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const newExtra = {
                        id: `extra-${Date.now()}`,
                        name: 'Nuevo Extra Especial',
                        price: 6,
                        icon: 'sparkles',
                      };
                      setBuilderDraft({
                        ...builderDraft,
                        extras: [...builderDraft.extras, newExtra],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FCE8E9] hover:bg-[#F5D3D6] text-[#8C4A47] text-xs font-bold cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar Extra
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {builderDraft.extras.map((ex, idx) => (
                    <div
                      key={ex.id}
                      className="p-3.5 rounded-2xl border border-[#EFE2D5] bg-[#FFFCF9] flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={ex.name}
                        onChange={(e) => {
                          const updated = [...builderDraft.extras];
                          updated[idx] = { ...ex, name: e.target.value };
                          setBuilderDraft({ ...builderDraft, extras: updated });
                        }}
                        placeholder="Nombre del extra"
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#E5D3C2] bg-white text-sm font-semibold text-[#4E3427]"
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-xs font-bold text-[#8C6239]">
                          {settings.currencySymbol}
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={ex.price}
                          onChange={(e) => {
                            const updated = [...builderDraft.extras];
                            updated[idx] = { ...ex, price: Number(e.target.value) };
                            setBuilderDraft({ ...builderDraft, extras: updated });
                          }}
                          className="w-18 px-2 py-1.5 rounded-lg border border-[#E5D3C2] bg-white text-sm font-bold text-right"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setBuilderDraft({
                            ...builderDraft,
                            extras: builderDraft.extras.filter((_, i) => i !== idx),
                          });
                        }}
                        className="p-1.5 rounded-lg text-[#C94C4C] hover:bg-[#FDECEC] cursor-pointer shrink-0"
                        title="Eliminar extra"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end border-t border-[#F4E9DE]">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] text-white font-bold text-sm shadow-md cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Guardar Cambios de Arma tu Ramo
                </button>
              </div>
            </div>
          </form>
        )}

        {/* TAB: WHATSAPP & STORE SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#CBEAD2] shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#25D366]/15 text-[#1D7A41] flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                    Conexión con tu WhatsApp
                  </h2>
                  <p className="text-xs text-[#7A5B4B]">
                    Todos los pedidos del carrito, botones rápidos y ramos personalizados llegarán a este número.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Código de país
                  </label>
                  <select
                    value={settingsDraft.whatsappCountryCode}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        whatsappCountryCode: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Tu número de WhatsApp (solo dígitos, sin espacios ni +)
                  </label>
                  <input
                    type="tel"
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                    }
                    placeholder="Ej: 987654321"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] bg-white text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-[#6D4F3E]">
                  Enlace generado:{' '}
                  <code className="bg-[#F2FBF4] text-[#1D7A41] px-2 py-0.5 rounded font-bold">
                    https://wa.me/{fullPhone}
                  </code>
                </p>
                <a
                  href={buildWhatsAppUrl(
                    settingsDraft.whatsappCountryCode,
                    settingsDraft.whatsappNumber,
                    `✅ ¡Prueba exitosa! Tu tienda ${settingsDraft.storeName} ya está conectada a este WhatsApp 🌸`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#1EB858] text-white text-xs font-bold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Probar conexión a mi WhatsApp
                </a>
              </div>
            </div>

            {/* Custom WhatsApp & Post-Order Celebration Messages Editor */}
            <div className="bg-white rounded-3xl p-6 border border-[#F2D5D8] shadow-sm space-y-5">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#FCE8E9] text-[#A2635D] text-[11px] font-bold uppercase tracking-wider mb-1.5">
                  ✨ Mensajes Personalizados
                </span>
                <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                  Personaliza los mensajes de WhatsApp y después de pedir
                </h3>
                <p className="text-xs text-[#7A5B4B] mt-0.5">
                  Dale tu toque cálido y único a los mensajes que llegan a tu WhatsApp y a la tarjetita bonita que ve tu cliente al confirmar su pedido.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                      Mensaje cuando tocan el botón general de WhatsApp
                    </label>
                    <textarea
                      rows={2}
                      value={settingsDraft.whatsappGreeting || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          whatsappGreeting: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] bg-[#FFFCF9] text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                      Saludo inicial de los pedidos por WhatsApp
                    </label>
                    <textarea
                      rows={2}
                      value={settingsDraft.whatsappOrderIntro || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          whatsappOrderIntro: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] bg-[#FFFCF9] text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                      Despedida final de los pedidos por WhatsApp
                    </label>
                    <textarea
                      rows={2}
                      value={settingsDraft.whatsappOrderOutro || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          whatsappOrderOutro: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] bg-[#FFFCF9] text-sm"
                    />
                  </div>
                </div>

                {/* Post-order celebration card editor + live preview */}
                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                      Etiqueta superior después de pedir
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.orderSuccessBadge || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          orderSuccessBadge: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] bg-[#FFFCF9] text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                      Título bonito post-pedido (usa <code>{'{nombre}'}</code> para el nombre del cliente)
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.orderSuccessTitle || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          orderSuccessTitle: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] bg-[#FFFCF9] text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                      Mensaje cariñoso que ve el cliente después de pedir
                    </label>
                    <textarea
                      rows={3}
                      value={settingsDraft.orderSuccessMessage || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          orderSuccessMessage: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E5D3C2] bg-[#FFFCF9] text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Mini Live Preview of the Post-Order Card */}
              <div className="rounded-2xl bg-gradient-to-r from-[#FFF4F5] via-[#FFF9F3] to-[#FDF0E4] border border-[#F2D5D8] p-4 flex flex-col sm:flex-row items-center gap-4">
                <img
                  src="/images/logo-hd.png"
                  alt="Preview"
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-white shadow-sm shrink-0"
                />
                <div className="text-center sm:text-left">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white text-[10px] font-bold text-[#B4656B]">
                    {settingsDraft.orderSuccessBadge || '✨ ¡Pedido recibido con mucho cariño! ✨'}
                  </span>
                  <p className="font-serif-display text-xl font-bold text-[#4E3427] mt-0.5">
                    {(
                      settingsDraft.orderSuccessTitle ||
                      '¡Gracias por elegir flores eternas, {nombre}! 🌷💕'
                    ).replace(/\{nombre\}/gi, 'Valeria')}
                  </p>
                  <p className="text-xs text-[#6D4F3E] mt-0.5">
                    {settingsDraft.orderSuccessMessage}
                  </p>
                </div>
              </div>

              {/* Ready-to-copy WhatsApp Business Welcome Message with Catalog Links */}
              <div className="rounded-2xl bg-[#F2FBF4] border border-[#CBEAD2] p-4 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1D7A41]">
                      📲 Plantilla lista para tu Mensaje de Bienvenida en WhatsApp Business
                    </h4>
                    <p className="text-xs text-[#4C6D55]">
                      Pégala en WhatsApp Business → Herramientas → Mensaje de bienvenida para enviar a tus clientes directo al catálogo y a Arma tu Ramo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyLink(
                        buildWhatsAppBusinessWelcomeTemplate(
                          storeUrl,
                          settingsDraft.storeName
                        ),
                        'wa-welcome'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#1EB858] text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    {copiedUrl === 'wa-welcome' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedUrl === 'wa-welcome' ? '¡Plantilla copiada!' : 'Copiar plantilla'}
                  </button>
                </div>
                <pre className="text-xs bg-white/90 border border-[#D8EEDF] rounded-xl p-3 text-[#3E5544] whitespace-pre-wrap font-sans leading-relaxed">
                  {buildWhatsAppBusinessWelcomeTemplate(storeUrl, settingsDraft.storeName)}
                </pre>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#EFE2D5] space-y-4">
              <h3 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                Identidad, Moneda y Envíos
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Nombre de la tienda
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.storeName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, storeName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Moneda (ej: S/, $, MX$, COP, €)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.currencySymbol}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, currencySymbol: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Barra superior de anuncios
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.announcement}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, announcement: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Título principal de portada
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.heroTitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Costo de envío estándar
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={settingsDraft.deliveryFee}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, deliveryFee: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Envío gratis a partir de (0 = desactivar)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={settingsDraft.freeDeliveryThreshold}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        freeDeliveryThreshold: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.instagramHandle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, instagramHandle: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#6E4F3D] block mb-1">
                    Clave de acceso del Administrador
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.adminPassword}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, adminPassword: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D3C2] text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#5C3D2E] hover:bg-[#432B20] text-white font-bold text-sm shadow-md cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Guardar Toda la Configuración
                </button>
              </div>
            </div>
          </form>
        )}

        {/* TAB: BACKUP */}
        {activeTab === 'backup' && (
          <div className="bg-white rounded-3xl p-6 border border-[#EFE2D5] space-y-5">
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#4E3427]">
                Respaldo de Catálogo y Datos
              </h2>
              <p className="text-sm text-[#7A5B4B] mt-1">
                Descarga una copia de seguridad completa de tus productos, precios y pedidos en JSON, o restaura un respaldo anterior.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleExportJson}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#5C3D2E] text-white text-sm font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Exportar respaldo (.JSON)
              </button>

              <label className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#F7ECE0] hover:bg-[#EFE0D0] text-[#5C3D2E] text-sm font-bold cursor-pointer">
                <Upload className="w-4 h-4" />
                Importar respaldo (.JSON)
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>

              <button
                onClick={handleResetDemo}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#F3D1D1] text-[#C94C4C] hover:bg-[#FDECEC] text-sm font-bold cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Restaurar catálogo inicial
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
