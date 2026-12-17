import React, { useEffect, useMemo, useState } from 'react';
import TopBarAndHeader from './components/TopBarAndHeader';
import HeroAndTicker from './components/HeroAndTicker';
import CatalogSection from './components/CatalogSection';
import ProductDetailPage from './components/ProductDetailPage';
import AdminPanel from './components/AdminPanel';
import AdminLogin from './components/AdminLogin';
import CartDrawer from './components/CartDrawer';
import MobileBottomBar from './components/MobileBottomBar';
import UserAuthModal from './components/UserAuthModal';
import MyOrdersPage from './components/MyOrdersPage';
import { DELIVERY_ZONES, PRODUCTS, matchesProductSearch } from './data/catalog';

const ORDERS_STORAGE_KEY = 'rasoi_jodo_orders_v1';
const ADMIN_SESSION_KEY = 'rasoi_jodo_admin_session';
const USER_SESSION_KEY = 'rasoi_jodo_user_v1';
const LOCAL_USERS_KEY = 'rasoi_jodo_local_users_v1';
const CART_STORAGE_KEY = 'rasoi_jodo_cart_v1';

function checkIsAdminUrl() {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin' || window.location.hash === '#/admin';
}

const INITIAL_SAMPLE_ORDERS = [
  {
    id: 'RJ-482190',
    kitchenName: 'Spice Garden Cloud Kitchen',
    phone: '9876543210',
    location: 'Vijay Nagar, Indore',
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
    location: 'Palasia, Indore',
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
  const [isMyOrdersView, setIsMyOrdersView] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminUrl);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingCartAction, setPendingCartAction] = useState(null);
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
    setIsMyOrdersView(false);
    setSelectedProduct(null);
  };

  const navigateToMyOrders = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    setSelectedProduct(null);
    setIsMyOrdersView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '#/admin');
    setIsAdminRoute(true);
    setIsMyOrdersView(false);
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

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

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
            'Indore, Madhya Pradesh';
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

  const applyCartQty = (cartKey, nextQty) => {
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

  const updateQty = (cartKey, nextQty) => {
    if (nextQty > 0 && !currentUser) {
      setPendingCartAction({ cartKey, nextQty });
      setShowAuthModal(true);
      return;
    }
    applyCartQty(cartKey, nextQty);
  };

  const handleUserAuth = async ({ mode, name, phone, password, location }) => {
    let authedUser = null;
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, name, phone, password, location }),
      });
      if (res.ok) {
        const data = await res.json();
        authedUser = data.user;
      } else if (res.status !== 503 && res.status !== 404) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Authentication failed');
      }
    } catch (err) {
      if (err?.message && err.message !== 'Failed to fetch' && !err.message.includes('Unexpected')) {
        throw err;
      }
    }

    // Local fallback when MONGODB_URI is not configured or running Vite dev server without API
    if (!authedUser) {
      let localUsers = [];
      try {
        localUsers = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
      } catch {
        localUsers = [];
      }
      if (mode === 'signup') {
        const exists = localUsers.find((u) => u.phone === phone);
        if (exists) {
          throw new Error('This mobile number is already registered. Please login.');
        }
        authedUser = {
          id: `USR-${Date.now()}`,
          name,
          phone,
          location,
          password,
          role: 'customer',
        };
        localUsers.push(authedUser);
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(localUsers));
      } else {
        const found = localUsers.find((u) => u.phone === phone && u.password === password);
        if (!found) {
          throw new Error('Invalid mobile number or PIN/password.');
        }
        authedUser = found;
      }
    }

    const { password: _pw, ...safeUser } = authedUser;
    setCurrentUser(safeUser);
    try {
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(safeUser));
    } catch {
      // ignore storage errors
    }
    setShowAuthModal(false);

    if (pendingCartAction) {
      applyCartQty(pendingCartAction.cartKey, pendingCartAction.nextQty);
      setPendingCartAction(null);
    }
  };

  const handleLogoutUser = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(USER_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  // Sync orders from MongoDB API when available
  useEffect(() => {
    let active = true;
    const loadRemoteOrders = async () => {
      try {
        const query = isAdminRoute && isAdminAuth
          ? 'scope=admin'
          : currentUser
          ? `userId=${encodeURIComponent(currentUser.id)}&phone=${encodeURIComponent(currentUser.phone)}`
          : '';
        if (!query) return;
        const res = await fetch(`/api/orders?${query}`);
        if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return;
        const data = await res.json();
        if (active && Array.isArray(data.orders) && data.orders.length > 0) {
          setOrders((prev) => {
            const byId = new Map(prev.map((o) => [o.id, o]));
            data.orders.forEach((o) => byId.set(o.id, o));
            return Array.from(byId.values()).sort((a, b) => (b.createdAtTs || 0) - (a.createdAtTs || 0));
          });
        }
      } catch {
        // graceful fallback to localStorage
      }
    };
    loadRemoteOrders();
    return () => {
      active = false;
    };
  }, [currentUser, isAdminRoute, isAdminAuth]);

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
      userId: currentUser?.id || null,
      kitchenName,
      phone,
      location: customLocation ? customLocation.label : selectedZone.label,
      slot: selectedZone.slot,
      status: 'Pending',
      notes,
      gstin: orderGstin,
      createdAtLabel: `Today, ${timeLabel}`,
      createdAtTs: Date.now(),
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
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: newOrder }),
    }).catch(() => {});
    return newOrder;
  };

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter(
      (o) =>
        (o.userId && o.userId === currentUser.id) ||
        (o.phone && o.phone === currentUser.phone)
    );
  }, [orders, currentUser]);

  const handleUpdateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: orderId, updates: { status: nextStatus } }),
    }).catch(() => {});
  };

  const handleUpdateOrder = (orderId, updater) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updated = typeof updater === 'function' ? updater(o) : { ...o, ...updater };
        fetch('/api/orders', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: orderId, updates: { items: updated.items, status: updated.status } }),
        }).catch(() => {});
        return updated;
      })
    );
  };

  const handleDeleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    fetch(`/api/orders?id=${encodeURIComponent(orderId)}`, { method: 'DELETE' }).catch(() => {});
  };

  const handleCreateOrder = (newOrder) => {
    const withTs = { ...newOrder, createdAtTs: newOrder.createdAtTs || Date.now() };
    setOrders((prev) => [withTs, ...prev]);
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: withTs }),
    }).catch(() => {});
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface pb-24 sm:pb-0">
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
        hideMobileSearch={isMyOrdersView || isCartOpen}
        onGoHome={navigateToStore}
        onOpenMyOrders={navigateToMyOrders}
        currentUser={currentUser}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogoutUser={handleLogoutUser}
        cartCount={cartSummary.count}
        cartTotal={cartSummary.grandTotal}
        onOpenCart={() => setIsCartOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />

      <main className="flex-1">
        <div className={isCartOpen ? 'hidden sm:block' : ''}>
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
        ) : isMyOrdersView ? (
          <MyOrdersPage
            currentUser={currentUser}
            orders={myOrders}
            onOpenAuth={() => setShowAuthModal(true)}
            onLogoutUser={handleLogoutUser}
            onBackToStore={navigateToStore}
          />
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
        </div>

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          onBrowseProducts={() => {
            navigateToStore();
            setTimeout(() => {
              const el = document.getElementById('catalog');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 50);
          }}
          cartItems={cartSummary.items}
          onUpdateQty={updateQty}
          onPlaceOrder={handlePlaceOrder}
          selectedZone={selectedZone}
          customLocation={customLocation}
          currentUser={currentUser}
          gstin={gstin}
          onGstinChange={setGstin}
          grandTotal={cartSummary.grandTotal}
        />
      </main>

      <footer className={`bg-light-surface-container-highest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant ${isCartOpen ? 'hidden sm:block' : ''}`}>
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
            <span>·</span>
            <button
              type="button"
              onClick={navigateToAdmin}
              className="text-light-primary dark:text-dark-primary underline hover:opacity-80"
            >
              Admin Panel
            </button>
          </div>
        </div>
      </footer>

      <UserAuthModal
        isOpen={showAuthModal}
        onClose={() => {
          setShowAuthModal(false);
          setPendingCartAction(null);
        }}
        onAuthSuccess={handleUserAuth}
        defaultLocation={customLocation ? customLocation.label : selectedZone.label}
        promptMessage={
          pendingCartAction
            ? 'Cart mein item add karne ke liye pehle Sign Up / Login karein'
            : ''
        }
      />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomBar
        activeView={isAdminRoute ? 'admin' : isMyOrdersView ? 'orders' : 'home'}
        isCartOpen={isCartOpen}
        cartCount={cartSummary.count}
        myOrdersCount={myOrders.length}
        onGoHome={() => {
          setIsCartOpen(false);
          navigateToStore();
        }}
        onFocusSearch={() => {
          setIsCartOpen(false);
          if (isAdminRoute || isMyOrdersView || selectedProduct) {
            navigateToStore();
          }
          setTimeout(() => {
            const input = document.getElementById('header-search-input');
            if (input) {
              input.scrollIntoView({ behavior: 'smooth', block: 'center' });
              input.focus();
            }
          }, 50);
        }}
        onOpenMyOrders={() => {
          setIsCartOpen(false);
          navigateToMyOrders();
        }}
        onOpenCart={() => setIsCartOpen((open) => !open)}
      />
    </div>
  );
}
