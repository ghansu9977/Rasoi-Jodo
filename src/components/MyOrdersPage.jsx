import React, { useState } from 'react';
import { formatPackSize } from '../data/catalog';
import { playOrderChime, requestNotificationPermission } from '../utils/notify';
import { registerFcmToken } from '../utils/fcm';
import InvoiceModal from './InvoiceModal';

function computeItemAmount(item) {
  const rate = Number(item.ratePerKg) || 0;
  const weight = (Number(item.packSize) || 0) * (Number(item.qty) || 0);
  return Math.round(rate * weight);
}

const STATUS_BADGE = {
  Pending: 'bg-sunrise-orange/15 text-warning dark:text-dark-tertiary border-sunrise-orange/40',
  Packed: 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container border-light-secondary/30',
  Dispatched: 'bg-light-primary/10 text-light-primary dark:bg-dark-primary/20 dark:text-dark-primary border-light-primary/30',
  Delivered: 'bg-light-surface-container-highest text-light-on-surface-variant dark:bg-dark-surface-container-highest dark:text-dark-on-surface-variant border-light-outline-variant',
};

export default function MyOrdersPage({
  currentUser,
  orders,
  onOpenAuth,
  onLogoutUser,
  onRefreshOrders,
  onBackToStore,
}) {
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [notifPerm, setNotifPerm] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );

  const handleEnableUserAlerts = async () => {
    playOrderChime();
    const res = await requestNotificationPermission();
    setNotifPerm(res);
    if (res === 'granted' && currentUser) {
      await registerFcmToken({
        role: 'customer',
        userId: currentUser.id,
        phone: currentUser.phone,
      });
    }
  };

  return (
    <div className="max-w-[960px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-gutter-lg space-y-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <span className="font-label text-label-sm uppercase tracking-wider text-sunrise-orange">
            My Kitchen Account
          </span>
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-md text-light-primary dark:text-dark-primary">
            My Orders {currentUser ? `· ${currentUser.name}` : ''}
          </h1>
          {currentUser && (
            <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Mobile: {currentUser.phone} · Showing only your orders
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser && (
            <button
              type="button"
              onClick={handleEnableUserAlerts}
              title="Enable order status push notifications"
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg border font-label text-label-md transition-colors ${
                notifPerm === 'granted'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {notifPerm === 'granted' ? 'notifications_active' : 'notifications'}
              </span>
              <span className="hidden sm:inline">
                {notifPerm === 'granted' ? 'Alerts On' : 'Enable Alerts'}
              </span>
            </button>
          )}
          {currentUser && onRefreshOrders && (
            <button
              type="button"
              onClick={onRefreshOrders}
              title="Refresh order status"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:bg-light-surface-container-high"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              <span className="hidden sm:inline">Refresh</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-primary text-white font-label text-label-md hover:opacity-95"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>Browse Products</span>
          </button>
          {currentUser && (
            <button
              type="button"
              onClick={onLogoutUser}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-error dark:text-dark-error"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>

      {!currentUser ? (
        <div className="p-8 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center space-y-3">
          <span className="material-symbols-outlined text-[42px] text-sunrise-orange">
            account_circle
          </span>
          <h2 className="font-title text-title-lg">Sign in to view your orders</h2>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md mx-auto">
            Apne mobile number se Sign Up ya Login karein — aapko sirf aapke apne orders aur invoices dikhenge.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-5 py-2.5 rounded-lg bg-sunrise-orange text-white font-label text-label-lg font-bold shadow-sm"
          >
            Sign Up / Login
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="p-8 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center space-y-3">
          <span className="material-symbols-outlined text-[42px] text-light-outline">
            receipt_long
          </span>
          <h2 className="font-title text-title-lg">No orders placed yet</h2>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Storefront se sabziyan add karke apna pehla morning order place karein.
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="px-5 py-2.5 rounded-lg bg-light-primary text-white font-label text-label-md font-bold"
          >
            Explore Vegetables
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const totalAmount = order.items.reduce((sum, it) => sum + computeItemAmount(it), 0);
            const packedCount = order.items.filter((it) => it.packed).length;
            return (
              <article
                key={order.id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 space-y-3 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-label-md font-bold text-light-primary dark:text-dark-primary">
                        {order.id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full border font-label text-label-sm font-semibold ${
                          STATUS_BADGE[order.status] || STATUS_BADGE.Pending
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {order.createdAtLabel} · {order.location} · {order.slot}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(order)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-primary text-white font-label text-label-md hover:opacity-95"
                  >
                    <span className="material-symbols-outlined text-[17px]">receipt_long</span>
                    <span>Invoice</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {order.items.map((item, idx) => {
                    const wt = Number((item.packSize * item.qty).toFixed(2));
                    const amt = computeItemAmount(item);
                    return (
                      <div
                        key={`${order.id}-${idx}`}
                        className="flex items-center justify-between gap-2 text-body-md py-1.5 px-2.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high"
                      >
                        <div className="min-w-0">
                          <span className="font-medium">{item.name}</span>{' '}
                          <span className="text-label-sm opacity-75">({item.nameHi})</span>
                          <div className="font-mono text-label-sm opacity-80">
                            {item.qty} × {formatPackSize(item.packSize, item.unit)} ={' '}
                            <strong>{formatPackSize(wt, item.unit)}</strong>
                            {item.packed && (
                              <span className="ml-2 text-success font-sans font-semibold">
                                ✓ Packed
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right font-mono text-mono-sm font-semibold shrink-0">
                          {amt > 0 ? `₹${amt.toLocaleString('en-IN')}` : 'Live Rate'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-2 text-label-md font-label">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Packed: {packedCount}/{order.items.length} · Weight: {order.totalWeightKg} kg
                  </span>
                  <span className="font-display text-title-md font-bold text-light-primary dark:text-dark-primary">
                    {totalAmount > 0 ? `Total: ₹${totalAmount.toLocaleString('en-IN')}` : 'Mandi Live Rate'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
}
