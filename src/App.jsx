import React, { useEffect, useMemo, useState } from 'react';
import TopBarAndHeader from './components/TopBarAndHeader';
import HeroAndTicker from './components/HeroAndTicker';
import CatalogSection from './components/CatalogSection';
import ProductDetailPage from './components/ProductDetailPage';
import AdminPanel from './components/AdminPanel';
import AdminLogin from './components/AdminLogin';
import CartDrawer from './components/CartDrawer';
import { DELIVERY_ZONES, PRODUCTS, matchesProductSearch } from './data/catalog';

const ORDERS_STORAGE_KEY = 'rasoi_jodo_orders_v1';
const ADMIN_SESSION_KEY = 'rasoi_jodo_admin_session';

function checkIsAdminUrl() {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || window.location.hash === '#/admin';
}

const INITIAL_SAMPLE_ORDERS = [
  {
    id: 'RJ-482190',
    kitchenName: 'Spice Garden Cloud Kitchen',
    phone: '9876543210',
    location: 'Indiranagar, Bengaluru',
    slot: 'Tomorrow 5:30 AM – 7:00 AM',
    status: 'Pending',
    notes: 'Medium-large potatoes preferred',
    gstin: '29AABCS1234F1Z5',
    createdAtLabel: 'Today, 4:10 PM',
    totalWeightKg: 35,
    items: [
      { productId: 1, name: 'Potato', nameHi: 'आलू', unit: 'kg', packSize: 10, qty: 2, packed: false, ratePerKg: 28 },
      { productId: 2, name: 'Red Onion', nameHi: 'प्याज', unit: 'kg', packSize: 5, qty: 3, packed: false, ratePerKg: 32 },
    ],
  },
  {
    id: 'RJ-482194',
    kitchenName: 'Tandoor House & Caterers',
    phone: '9988776655',
    location: 'Koramangala, Bengaluru',
    slot: 'Tomorrow 5:45 AM – 7:15 AM',
    status: 'Pending',
    notes: '',
    gstin: '',
    createdAtLabel: 'Today, 4:22 PM',
    totalWeightKg: 36,
    items: [
      { productId: 1, name: 'Potato', nameHi: 'आलू', unit: 'kg', packSize: 25, qty: 1, packed: true, ratePerKg: 28 },
      { productId: 3, name: 'Tomato', nameHi: 'टमाटर', unit: 'kg', packSize: 5, qty: 2, packed: false, ratePerKg: 24 },
      { productId: 4, name: 'Green Chilli', nameHi: 'हरी मिर्च', unit: 'kg', packSize: 1, qty: 1, packed: false, ratePerKg: 60 },
    ],
  },
];

export default function App() {
  const [selectedZone, setSelectedZone] = useState(DELIVERY_ZONES[0]);
  const [customLocation, setCustomLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [darkMode, setDarkMode] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminUrl);
  const [isAdminAuth, setIsAdminAuth] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [gstin, setGstin] = useState('');

  useEffect(() => {
    const onPopState = () => setIsAdminRoute(checkIsAdminUrl());
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const navigateToStore = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    setSelectedProduct(null);
  };

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '#/admin');
    setIsAdminRoute(true);
    setSelectedProduct(null);
  };

  const handleAdminLoginSuccess = () => {
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setIsAdminAuth(true);
  };

  const handleAdminLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    setIsAdminAuth(false);
  };

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_SAMPLE_ORDERS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  const [cart, setCart] = useState({});

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const detectCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16`
          );
          if (!res.ok) throw new Error('Geocode failed');
          const data = await res.json();
          const addr = data.address || {};
          const area =
            addr.suburb ||
            addr.neighbourhood ||
            addr.road ||
            addr.city_district ||
            addr.town ||
            addr.city ||
            'Current Location';
          const city = addr.city || addr.state_district || addr.state || '';
          const label = city && area !== city ? `${area}, ${city}` : area;
          setCustomLocation({ lat, lng, label });
        } catch {
          setCustomLocation({
            lat,
            lng,
            label: `${lat.toFixed(3)}° N, ${lng.toFixed(3)}° E`,
          });
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    detectCurrentLocation();
  }, []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
      return matchesProductSearch(product, searchQuery);
    });
  }, [searchQuery, selectedCategory]);

  const updateQty = (cartKey, nextQty) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (nextQty <= 0) {
        delete updated[cartKey];
      } else {
        updated[cartKey] = nextQty;
      }
      return updated;
    });
  };

  const cartSummary = useMemo(() => {
    const items = [];
    let count = 0;
    let grandTotal = 0;

    for (const [cartKey, qty] of Object.entries(cart)) {
      const [idStr, packStr] = cartKey.split('__');
      const productId = Number(idStr);
      const packSize = Number(packStr);
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product || qty <= 0) continue;

      const hasPrice = typeof product.sellingPrice === 'number' && product.sellingPrice > 0;
      const lineTotal = hasPrice ? Math.round(product.sellingPrice * packSize * qty) : null;

      count += qty;
      if (lineTotal !== null) {
        grandTotal += lineTotal;
      }

      items.push({
        cartKey,
        product,
        packSize,
        qty,
        lineTotal,
      });
    }

    return {
      items,
      count,
      grandTotal,
    };
  }, [cart]);

  const handlePlaceOrder = ({ kitchenName, phone, notes, gstin: orderGstin }) => {
    const totalWeightKg = Number(
      cartSummary.items.reduce((sum, item) => sum + item.packSize * item.qty, 0).toFixed(2)
    );
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const newOrder = {
      id: `RJ-${Math.floor(100000 + Math.random() * 900000)}`,
      kitchenName,
      phone,
      location: customLocation ? customLocation.label : selectedZone.label,
      slot: selectedZone.slot,
      status: 'Pending',
      notes,
      gstin: orderGstin,
      createdAtLabel: `Today, ${timeLabel}`,
      totalWeightKg,
      items: cartSummary.items.map(({ product, packSize, qty }) => ({
        productId: product.id,
        name: product.name,
        nameHi: product.nameHi,
        unit: product.unit,
        packSize,
        qty,
        packed: false,
        ratePerKg: typeof product.sellingPrice === 'number' && product.sellingPrice > 0 ? product.sellingPrice : 0,
      })),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart({});
    return newOrder;
  };

  const handleUpdateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
  };

  const handleUpdateOrder = (orderId, updater) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? (typeof updater === 'function' ? updater(o) : { ...o, ...updater }) : o))
    );
  };

  const handleDeleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const handleCreateOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface pb-20 sm:pb-0">
      <TopBarAndHeader
        selectedZone={selectedZone}
        customLocation={customLocation}
        locating={locating}
        onDetectLocation={detectCurrentLocation}
        onSelectZone={(zone) => {
          setCustomLocation(null);
          setSelectedZone(zone);
        }}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (selectedProduct) setSelectedProduct(null);
          if (isAdminRoute) navigateToStore();
        }}
        onGoHome={navigateToStore}
        onOpenAdmin={navigateToAdmin}
        cartCount={cartSummary.count}
        cartTotal={cartSummary.grandTotal}
        onOpenCart={() => setIsCartOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />

      <main className="flex-1">
        {isAdminRoute ? (
          isAdminAuth ? (
            <AdminPanel
              orders={orders}
              onUpdateStatus={handleUpdateOrderStatus}
              onUpdateOrder={handleUpdateOrder}
              onCreateOrder={handleCreateOrder}
              onDeleteOrder={handleDeleteOrder}
              onBackToStore={navigateToStore}
              onLogout={handleAdminLogout}
            />
          ) : (
            <AdminLogin
              onSuccess={handleAdminLoginSuccess}
              onBackToStore={navigateToStore}
            />
          )
        ) : selectedProduct ? (
          <ProductDetailPage
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
            onSelectProduct={setSelectedProduct}
            cart={cart}
            onUpdateQty={updateQty}
            onOpenCart={() => setIsCartOpen(true)}
            selectedZone={selectedZone}
          />
        ) : (
          <>
            <HeroAndTicker selectedZone={selectedZone} />

            <CatalogSection
              products={filteredProducts}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              cart={cart}
              onUpdateQty={updateQty}
              onSelectProduct={setSelectedProduct}
            />
          </>
        )}
      </main>

      <footer className="bg-light-surface-container-highest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <div>
            <span className="font-display font-bold text-light-primary dark:text-dark-primary">
              Rasoi Jodo
            </span>{' '}
            — Mandi Se Seedha Aapki Rasoi Tak.
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md font-label text-label-md">
            <span>5:30 AM Delivery</span>
            <span>·</span>
            <span>Mandi Direct Rates</span>
            <span>·</span>
            <span>GST Billing</span>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartSummary.items}
        onUpdateQty={updateQty}
        onPlaceOrder={handlePlaceOrder}
        selectedZone={selectedZone}
        customLocation={customLocation}
        gstin={gstin}
        onGstinChange={setGstin}
        grandTotal={cartSummary.grandTotal}
      />

      {/* Mobile Sticky Bottom Cart Bar */}
      {cartSummary.count > 0 && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-light-primary dark:bg-dark-primary-container text-light-on-primary px-4 py-3 border-t border-light-on-primary/15 shadow-lg flex items-center justify-between gap-3">
          <div>
            <div className="font-label text-label-sm opacity-85">
              {cartSummary.count} {cartSummary.count === 1 ? 'pack' : 'packs'} in cart
            </div>
            <div className="font-display text-title-md tabular-nums">
              {cartSummary.grandTotal > 0
                ? `₹${cartSummary.grandTotal.toLocaleString('en-IN')}`
                : 'Mandi Live Rate'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="px-4 py-2 rounded bg-sunrise-orange text-white font-label text-label-md flex items-center gap-1.5 shadow-sm shrink-0"
          >
            <span>View Cart</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
