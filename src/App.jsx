import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { playOrderChime, sendBrowserNotification } from './utils/notify';
import { registerFcmToken, subscribeForegroundFcm } from './utils/fcm';

const ORDERS_STORAGE_KEY = 'rasoi_jodo_orders_v1';
const ADMIN_SESSION_KEY = 'rasoi_jodo_admin_session';
const USER_SESSION_KEY = 'rasoi_jodo_user_v1';
const LOCAL_USERS_KEY = 'rasoi_jodo_local_users_v1';
const CART_STORAGE_KEY = 'rasoi_jodo_cart_v1';
const CUSTOM_CART_STORAGE_KEY = 'rasoi_jodo_custom_cart_v1';
const RATES_STORAGE_KEY = 'rasoi_jodo_rates_v1';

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
  const [pendingCustomItem, setPendingCustomItem] = useState(null);
  const [toastAlert, setToastAlert] = useState(null);
  const hasSyncedAdminRef = useRef(false);

  const triggerLiveAlert = (title, message) => {
    setToastAlert({ id: Date.now(), title, message });
    playOrderChime();
    sendBrowserNotification(title, message);
    setTimeout(() => {
      setToastAlert((curr) => (curr?.title === title && curr?.message === message ? null : curr));
    }, 6000);
  };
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

  const [customCartItems, setCustomCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_CART_STORAGE_KEY, JSON.stringify(customCartItems));
    } catch {
      // Ignore storage errors
    }
  }, [customCartItems]);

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

  const [productRates, setProductRates] = useState(() => {
    try {
      const saved = localStorage.getItem(RATES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(productRates));
    } catch {
      // ignore
    }
  }, [productRates]);

  useEffect(() => {
    fetch('/api/rates')
      .then((res) =>
        res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null
      )
      .then((data) => {
        if (data?.rates && typeof data.rates === 'object' && Object.keys(data.rates).length > 0) {
          setProductRates((prev) => ({ ...prev, ...data.rates }));
        }
      })
      .catch(() => {});
  }, []);

  const normalizeRateEntry = (entry, fallbackSellingPrice) => {
    if (entry && typeof entry === 'object') {
      const min = Math.max(0, Number(entry.min) || 0);
      const max = Math.max(min, Number(entry.max) || min);
      if (max > 0) {
        return {
          minPrice: min || max,
          maxPrice: max,
          sellingPrice: Math.round(((min || max) + max) / 2),
        };
      }
    } else {
      const num = Math.max(0, Number(entry) || 0);
      if (num > 0) {
        return { minPrice: num, maxPrice: num, sellingPrice: num };
      }
    }
    const base = Number(fallbackSellingPrice) || 0;
    return base > 0
      ? { minPrice: base, maxPrice: base, sellingPrice: base }
      : { minPrice: null, maxPrice: null, sellingPrice: null };
  };

  const effectiveProducts = useMemo(() => {
    return PRODUCTS.map((p) => {
      const normalized = normalizeRateEntry(productRates[p.id], p.sellingPrice);
      return { ...p, ...normalized };
    });
  }, [productRates]);

  const filteredProducts = useMemo(() => {
    return effectiveProducts.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;
      return matchesProductSearch(product, searchQuery);
    });
  }, [effectiveProducts, searchQuery, selectedCategory]);

  const applyCartQty = (cartKey, nextQty) => {
    if (String(cartKey).startsWith('custom__')) {
      setCustomCartItems((prev) =>
        nextQty <= 0
          ? prev.filter((it) => it.cartKey !== cartKey)
          : prev.map((it) => (it.cartKey === cartKey ? { ...it, qty: nextQty } : it))
      );
      return;
    }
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

  const applyAddCustomItem = ({ name, weight, unit = 'kg' }) => {
    const cleanName = String(name || '').trim();
    const numericWeight = Math.max(0.25, Number(weight) || 1);
    if (!cleanName) return;
    setCustomCartItems((prev) => [
      ...prev,
      {
        cartKey: `custom__${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: cleanName,
        unit: unit || 'kg',
        packSize: numericWeight,
        qty: 1,
      },
    ]);
  };

  const handleAddCustomItem = (itemPayload) => {
    if (!currentUser) {
      setPendingCustomItem(itemPayload);
      setShowAuthModal(true);
      return;
    }
    applyAddCustomItem(itemPayload);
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
    if (pendingCustomItem) {
      applyAddCustomItem(pendingCustomItem);
      setPendingCustomItem(null);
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

  const syncRemoteOrders = async () => {
    try {
      const isAdminScope = isAdminRoute && isAdminAuth;
      const query = isAdminScope
        ? 'scope=admin'
        : currentUser
        ? `userId=${encodeURIComponent(currentUser.id)}&phone=${encodeURIComponent(currentUser.phone)}`
        : '';
      if (!query) return;
      const res = await fetch(`/api/orders?${query}`);
      if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return;
      const data = await res.json();
      if (Array.isArray(data.orders)) {
        setOrders((prev) => {
          const prevMap = new Map(prev.map((o) => [o.id, o]));

          if (isAdminScope) {
            if (hasSyncedAdminRef.current) {
              const newOrders = data.orders.filter((o) => !prevMap.has(o.id));
              if (newOrders.length > 0) {
                const latest = newOrders[0];
                triggerLiveAlert(
                  `New Order #${latest.id}`,
                  `${latest.kitchenName} (${latest.totalWeightKg} kg)`
                );
              }
            }
            hasSyncedAdminRef.current = true;
            return [...data.orders].sort(
              (a, b) => (b.createdAtTs || 0) - (a.createdAtTs || 0)
            );
          }

          data.orders.forEach((o) => {
            const old = prevMap.get(o.id);
            if (old && old.status !== o.status) {
              triggerLiveAlert(
                `Order #${o.id} ${o.status}`,
                `Your order is now marked as ${o.status}.`
              );
            }
            prevMap.set(o.id, o);
          });
          return Array.from(prevMap.values()).sort(
            (a, b) => (b.createdAtTs || 0) - (a.createdAtTs || 0)
          );
        });
      }
    } catch {
      // graceful fallback to localStorage
    }
  };

  // Foreground FCM message listener + auto token registration
  useEffect(() => {
    let unsub = () => {};
    subscribeForegroundFcm((payload) => {
      const notif = payload?.notification || payload?.data || {};
      if (notif.title || notif.body) {
        triggerLiveAlert(notif.title || 'Rasoi Jodo', notif.body || 'New update');
      }
    }).then((fn) => {
      if (typeof fn === 'function') unsub = fn;
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    if (isAdminRoute && isAdminAuth) {
      registerFcmToken({ role: 'admin' });
    } else if (currentUser) {
      registerFcmToken({
        role: 'customer',
        userId: currentUser.id,
        phone: currentUser.phone,
      });
    }
  }, [isAdminRoute, isAdminAuth, currentUser]);

  // Sync orders from MongoDB API on mount/auth change and periodically
  useEffect(() => {
    syncRemoteOrders();
    if (!(isAdminRoute && isAdminAuth) && !(isMyOrdersView && currentUser)) return;
    const interval = setInterval(syncRemoteOrders, 15000);
    return () => clearInterval(interval);
  }, [currentUser, isAdminRoute, isAdminAuth, isMyOrdersView]);

  const cartSummary = useMemo(() => {
    const items = [];
    let count = 0;
    let grandTotal = 0;

    for (const [cartKey, qty] of Object.entries(cart)) {
      const [idStr, packStr] = cartKey.split('__');
      const productId = Number(idStr);
      const packSize = Number(packStr);
      const product = effectiveProducts.find((p) => p.id === productId);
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

    for (const cItem of customCartItems) {
      if (cItem.qty <= 0) continue;
      count += cItem.qty;
      items.push({
        cartKey: cItem.cartKey,
        product: {
          id: cItem.cartKey,
          name: cItem.name,
          nameHi: 'Custom Request',
          unit: cItem.unit || 'kg',
          sellingPrice: null,
          isCustom: true,
        },
        packSize: cItem.packSize,
        qty: cItem.qty,
        lineTotal: null,
      });
    }

    return {
      items,
      count,
      grandTotal,
    };
  }, [cart, customCartItems, effectiveProducts]);

  const handlePlaceOrder = ({ kitchenName, phone, notes, gstin: orderGstin }) => {
    const totalWeightKg = Number(
      cartSummary.items.reduce((sum, item) => sum + item.packSize * item.qty, 0).toFixed(2)
    );
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
    const newOrder = {
      id: `RJ-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: currentUser?.id || null,
      kitchenName,
      phone: cleanPhone || phone,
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
    setCustomCartItems([]);
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: newOrder }),
    }).catch(() => {});
    fetch('/api/fcm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send',
        targetRole: 'admin',
        title: `New Order #${newOrder.id}`,
        body: `${newOrder.kitchenName} (${newOrder.totalWeightKg} kg) — ${newOrder.location}`,
        url: '/admin',
      }),
    }).catch(() => {});
    triggerLiveAlert('Order Placed!', `Order #${newOrder.id} sent to Mandi Dispatch.`);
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
    const targetOrder = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: orderId, updates: { status: nextStatus } }),
    }).catch(() => {});
    if (targetOrder && (targetOrder.userId || targetOrder.phone)) {
      fetch('/api/fcm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send',
          targetUserId: targetOrder.userId,
          targetPhone: targetOrder.phone,
          title: `Order #${orderId} ${nextStatus}`,
          body: `Your Rasoi Jodo order is now ${nextStatus}.`,
          url: '/',
        }),
      }).catch(() => {});
    }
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

  const handleClearAllOrders = async () => {
    setOrders([]);
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, '[]');
    } catch {
      // ignore
    }
    try {
      await fetch('/api/orders?all=true', { method: 'DELETE' });
      triggerLiveAlert('Orders Cleared', 'All orders cleared from database. Fresh start ready!');
    } catch {
      triggerLiveAlert('Local Cleared', 'Local orders cleared.');
    }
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

  const syncRatesToPendingOrders = (rateMap) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.status === 'Delivered' || order.status === 'Dispatched') return order;
        let changed = false;
        const nextItems = order.items.map((it) => {
          const entry = rateMap[it.productId];
          const midRate =
            entry && typeof entry === 'object'
              ? Math.round(((Number(entry.min) || 0) + (Number(entry.max) || Number(entry.min) || 0)) / 2)
              : Number(entry) || 0;
          if (midRate > 0 && (!it.ratePerKg || Number(it.ratePerKg) === 0)) {
            changed = true;
            return { ...it, ratePerKg: midRate };
          }
          return it;
        });
        if (!changed) return order;
        fetch('/api/orders', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: order.id, updates: { items: nextItems } }),
        }).catch(() => {});
        return { ...order, items: nextItems };
      })
    );
  };

  const handleUpdateProductRate = (productId, nextValue) => {
    let normalizedEntry;
    if (nextValue && typeof nextValue === 'object') {
      const min = nextValue.min === '' ? '' : Math.max(0, Number(nextValue.min) || 0);
      const max = nextValue.max === '' ? '' : Math.max(0, Number(nextValue.max) || 0);
      normalizedEntry = { min, max };
    } else {
      normalizedEntry = nextValue === '' ? 0 : Math.max(0, Number(nextValue) || 0);
    }

    setProductRates((prev) => {
      const next = { ...prev, [productId]: normalizedEntry };
      fetch('/api/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rates: next }),
      }).catch(() => {});
      syncRatesToPendingOrders({ [productId]: normalizedEntry });
      return next;
    });
  };

  const handleBulkUpdateProductRates = (updatesObj) => {
    if (!updatesObj || typeof updatesObj !== 'object') return;
    setProductRates((prev) => {
      const next = { ...prev, ...updatesObj };
      fetch('/api/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rates: next }),
      }).catch(() => {});
      syncRatesToPendingOrders(updatesObj);
      return next;
    });
  };

  const handleApplyMasterRatesToOrder = (orderId) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextItems = order.items.map((it) => {
          const entry = productRates[it.productId];
          const masterRate =
            entry && typeof entry === 'object'
              ? Math.round(((Number(entry.min) || 0) + (Number(entry.max) || Number(entry.min) || 0)) / 2)
              : Number(entry) || 0;
          return masterRate > 0 ? { ...it, ratePerKg: masterRate } : it;
        });
        fetch('/api/orders', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: order.id, updates: { items: nextItems } }),
        }).catch(() => {});
        return { ...order, items: nextItems };
      })
    );
  };

  return (
    <div
      className={`min-h-screen flex flex-col overflow-x-clip bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface ${
        isAdminRoute ? '' : 'pb-24 sm:pb-0'
      }`}
    >
      {!isAdminRoute && (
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
      )}

      <main className="flex-1">
        <div className={isCartOpen ? 'hidden sm:block' : ''}>
          {isAdminRoute ? (
          isAdminAuth ? (
            <AdminPanel
              orders={orders}
              productRates={productRates}
              onUpdateProductRate={handleUpdateProductRate}
              onBulkUpdateProductRates={handleBulkUpdateProductRates}
              onApplyMasterRatesToOrder={handleApplyMasterRatesToOrder}
              onUpdateStatus={handleUpdateOrderStatus}
              onUpdateOrder={handleUpdateOrder}
              onCreateOrder={handleCreateOrder}
              onDeleteOrder={handleDeleteOrder}
              onClearAllOrders={handleClearAllOrders}
              onRefreshOrders={syncRemoteOrders}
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
            onRefreshOrders={syncRemoteOrders}
            onBackToStore={navigateToStore}
          />
        ) : selectedProduct ? (
          <ProductDetailPage
            product={
              effectiveProducts.find((p) => p.id === selectedProduct.id) || selectedProduct
            }
            onBack={() => setSelectedProduct(null)}
            onSelectProduct={setSelectedProduct}
            cart={cart}
            onUpdateQty={updateQty}
            onOpenCart={() => setIsCartOpen(true)}
            selectedZone={selectedZone}
          />
        ) : (
          <>
            <HeroAndTicker selectedZone={selectedZone} products={effectiveProducts} />

            <CatalogSection
              products={filteredProducts}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
              cart={cart}
              onUpdateQty={updateQty}
              onAddCustomItem={handleAddCustomItem}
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
          onViewMyOrders={() => {
            setIsCartOpen(false);
            navigateToMyOrders();
          }}
          cartItems={cartSummary.items}
          onUpdateQty={updateQty}
          onAddCustomItem={handleAddCustomItem}
          onPlaceOrder={handlePlaceOrder}
          selectedZone={selectedZone}
          customLocation={customLocation}
          currentUser={currentUser}
          gstin={gstin}
          onGstinChange={setGstin}
          grandTotal={cartSummary.grandTotal}
        />
      </main>

      {!isAdminRoute && (
        <>
          <UserAuthModal
            isOpen={showAuthModal}
            onClose={() => {
              setShowAuthModal(false);
              setPendingCartAction(null);
              setPendingCustomItem(null);
            }}
            onAuthSuccess={handleUserAuth}
            defaultLocation={customLocation ? customLocation.label : selectedZone.label}
            promptMessage={
              pendingCartAction || pendingCustomItem
                ? 'Cart mein item add karne ke liye pehle Sign Up / Login karein'
                : ''
            }
          />

          {/* Mobile Bottom Navigation Bar */}
          <MobileBottomBar
            activeView={isMyOrdersView ? 'orders' : 'home'}
            isCartOpen={isCartOpen}
            cartCount={cartSummary.count}
            myOrdersCount={myOrders.length}
            onGoHome={() => {
              setIsCartOpen(false);
              navigateToStore();
            }}
            onFocusSearch={() => {
              setIsCartOpen(false);
              if (isMyOrdersView || selectedProduct) {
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
        </>
      )}
      {toastAlert && (
        <div
          role="status"
          className="fixed top-4 right-4 z-[60] max-w-sm rounded-xl bg-[#0E3F24] text-white border border-[#F6C15A]/60 shadow-2xl px-4 py-3 flex items-start gap-3 animate-bounce"
          style={{ animationIterationCount: 1, animationDuration: '0.4s' }}
        >
          <span className="material-symbols-outlined text-[22px] text-[#F6C15A] shrink-0 mt-0.5">
            notifications_active
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-title text-title-md leading-tight">{toastAlert.title}</div>
            <div className="text-label-sm text-white/85 mt-0.5">{toastAlert.message}</div>
          </div>
          <button
            type="button"
            onClick={() => setToastAlert(null)}
            aria-label="Dismiss notification"
            className="p-0.5 rounded hover:bg-white/15 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}
    </div>
  );
}
