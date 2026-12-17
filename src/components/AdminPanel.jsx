import React, { useMemo, useState } from 'react';
import { PRODUCTS, formatPackSize, matchesProductSearch } from '../data/catalog';
import InvoiceModal from './InvoiceModal';

function computeItemAmount(item) {
  const rate = Number(item.ratePerKg) || 0;
  const weight = (Number(item.packSize) || 0) * (Number(item.qty) || 0);
  return Math.round(rate * weight);
}

const STATUS_OPTIONS = ['Pending', 'Packed', 'Dispatched', 'Delivered'];

const STATUS_BADGE = {
  Pending: 'bg-sunrise-orange/15 text-warning dark:text-dark-tertiary border-sunrise-orange/40',
  Packed: 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container border-light-secondary/30',
  Dispatched: 'bg-light-primary/10 text-light-primary dark:bg-dark-primary/20 dark:text-dark-primary border-light-primary/30',
  Delivered: 'bg-light-surface-container-highest text-light-on-surface-variant dark:bg-dark-surface-container-highest dark:text-dark-on-surface-variant border-light-outline-variant',
};

export default function AdminPanel({
  orders,
  onUpdateStatus,
  onUpdateOrder,
  onCreateOrder,
  onDeleteOrder,
  onRefreshOrders,
  onBackToStore,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'mandi'
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [invoiceOrderId, setInvoiceOrderId] = useState(null);
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);

  const invoiceOrder = useMemo(
    () => orders.find((o) => o.id === invoiceOrderId) || null,
    [orders, invoiceOrderId]
  );

  const handleToggleItemPacked = (orderId, itemIndex) => {
    if (!onUpdateOrder) return;
    onUpdateOrder(orderId, (order) => {
      const nextItems = order.items.map((it, idx) =>
        idx === itemIndex ? { ...it, packed: !it.packed } : it
      );
      return { ...order, items: nextItems };
    });
  };

  const handleToggleAllPacked = (orderId, markDone) => {
    if (!onUpdateOrder) return;
    onUpdateOrder(orderId, (order) => ({
      ...order,
      items: order.items.map((it) => ({ ...it, packed: markDone })),
    }));
  };

  const handleUpdateItemRate = (orderId, itemIndex, rawValue) => {
    if (!onUpdateOrder) return;
    const numericRate = rawValue === '' ? '' : Math.max(0, Number(rawValue) || 0);
    onUpdateOrder(orderId, (order) => {
      const nextItems = order.items.map((it, idx) =>
        idx === itemIndex ? { ...it, ratePerKg: numericRate } : it
      );
      return { ...order, items: nextItems };
    });
  };

  const stats = useMemo(() => {
    const pendingCount = orders.filter((o) => o.status === 'Pending').length;
    const totalWeight = orders.reduce((sum, o) => sum + (o.totalWeightKg || 0), 0);
    const activeItemsSet = new Set();
    orders
      .filter((o) => o.status === 'Pending' || o.status === 'Packed')
      .forEach((o) => o.items.forEach((it) => activeItemsSet.add(it.productId)));

    return {
      totalOrders: orders.length,
      pendingCount,
      totalWeight: Number(totalWeight.toFixed(2)),
      activeProducts: activeItemsSet.size,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.kitchenName.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  // Consolidated Mandi Procurement Sheet across Pending & Packed orders
  const mandiSheet = useMemo(() => {
    const map = new Map();
    orders
      .filter((o) => o.status === 'Pending' || o.status === 'Packed')
      .forEach((order) => {
        order.items.forEach((item) => {
          const existing = map.get(item.productId) || {
            productId: item.productId,
            name: item.name,
            nameHi: item.nameHi,
            unit: item.unit,
            totalWeightKg: 0,
            totalPacks: 0,
            buyers: [],
          };
          const itemWeight = item.packSize * item.qty;
          existing.totalWeightKg += itemWeight;
          existing.totalPacks += item.qty;
          existing.buyers.push({
            kitchenName: order.kitchenName,
            weightKg: itemWeight,
            packLabel: `${item.qty} × ${formatPackSize(item.packSize, item.unit)}`,
          });
          map.set(item.productId, existing);
        });
      });

    return Array.from(map.values()).sort((a, b) => b.totalWeightKg - a.totalWeightKg);
  }, [orders]);

  const handleCopyMandiList = async () => {
    if (mandiSheet.length === 0) return;
    const lines = [
      '🥬 *Rasoi Jodo — Mandi Procurement List*',
      `Total Items: ${mandiSheet.length}`,
      '----------------------------',
      ...mandiSheet.map(
        (row, idx) =>
          `${idx + 1}. ${row.name} (${row.nameHi}): *${Number(row.totalWeightKg.toFixed(2))} kg*`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-gutter-lg space-y-gutter-lg">
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <span className="font-label text-label-md uppercase tracking-wider text-sunrise-orange">
            Admin &amp; Mandi Dispatch Panel
          </span>
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-md text-light-primary dark:text-dark-primary mt-0.5">
            Kitchen Orders &amp; Procurement
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onRefreshOrders && (
            <button
              type="button"
              onClick={onRefreshOrders}
              title="Refresh orders from server"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-md hover:bg-light-surface-container-high"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                refresh
              </span>
              <span>Sync</span>
            </button>
          )}
          {onCreateOrder && (
            <button
              type="button"
              onClick={() => setShowNewOrderModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-sunrise-orange text-white font-label text-label-md hover:brightness-95 shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_shopping_cart
              </span>
              <span>New Vendor Order</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              storefront
            </span>
            <span>Back to Storefront</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-md text-light-error dark:text-dark-error hover:bg-light-error-container/40"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-gutter-md">
        <div className="p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Vendor Orders
          </div>
          <div className="font-display text-headline-md text-light-primary dark:text-dark-primary tabular-nums mt-1">
            {stats.totalOrders}
          </div>
        </div>
        <div className="p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Pending Orders
          </div>
          <div className="font-display text-headline-md text-sunrise-orange tabular-nums mt-1">
            {stats.pendingCount}
          </div>
        </div>
        <div className="p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Weight Ordered
          </div>
          <div className="font-display text-headline-md text-success dark:text-dark-secondary tabular-nums mt-1">
            {stats.totalWeight} kg
          </div>
        </div>
        <div className="p-4 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Items to Buy (Mandi)
          </div>
          <div className="font-display text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
            {stats.activeProducts}
          </div>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-md p-1 bg-light-surface-container-high dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded font-label text-label-md transition-colors flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              receipt_long
            </span>
            <span>Vendor Orders ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mandi')}
            className={`px-4 py-2 rounded font-label text-label-md transition-colors flex items-center gap-1.5 ${
              activeTab === 'mandi'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              scale
            </span>
            <span>Mandi Buying Sheet ({mandiSheet.length})</span>
          </button>
        </div>

        {activeTab === 'mandi' && mandiSheet.length > 0 && (
          <button
            type="button"
            onClick={handleCopyMandiList}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-sunrise-orange text-white font-label text-label-md hover:brightness-95 shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? 'Copied for WhatsApp!' : 'Copy Mandi List'}</span>
          </button>
        )}
      </div>

      {/* TAB 1: VENDOR ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {['All', ...STATUS_OPTIONS].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`shrink-0 px-3 py-1.5 rounded-full font-label text-label-sm border transition-colors ${
                    statusFilter === status
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search kitchen, phone, or Order ID..."
              className="w-full sm:w-72 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-gutter-xl text-center rounded-md border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
              <p className="font-title text-title-md">No orders found</p>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Orders placed from the storefront will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col justify-between space-y-3 shadow-sm"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-title text-title-md text-light-primary dark:text-dark-primary">
                          {order.kitchenName}
                        </h2>
                        <span className="font-mono text-mono-sm text-light-outline dark:text-dark-outline">
                          #{order.id}
                        </span>
                      </div>
                      <div className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <a href={`tel:${order.phone}`} className="underline hover:text-sunrise-orange">
                          📞 {order.phone}
                        </a>
                        <span>📍 {order.location}</span>
                        <span>🕒 {order.slot}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Order status for ${order.kitchenName}`}
                        value={order.status}
                        onChange={(e) => onUpdateStatus(order.id, e.target.value)}
                        className={`px-2.5 py-1 rounded border font-label text-label-sm font-semibold cursor-pointer focus:outline-none ${
                          STATUS_BADGE[order.status] || STATUS_BADGE.Pending
                        }`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => onDeleteOrder(order.id)}
                        title="Remove order"
                        aria-label="Remove order"
                        className="p-1 rounded text-light-outline hover:text-light-error transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>

                  {/* Requested Items List (Checkable + Live Rate & Amount) */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
                      <div className="flex items-center gap-2">
                        <span>
                          Items ({order.items.filter((it) => it.packed).length}/{order.items.length} done)
                        </span>
                        {order.items.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleAllPacked(
                                order.id,
                                !order.items.every((it) => it.packed)
                              )
                            }
                            className="px-2 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-highest text-light-primary dark:text-dark-primary hover:opacity-85 transition-opacity"
                          >
                            {order.items.every((it) => it.packed) ? 'Reset' : 'Mark All Done'}
                          </button>
                        )}
                      </div>
                      <span>Rate (₹/kg) &amp; Amount</span>
                    </div>

                    {order.items.map((item, idx) => {
                      const itemWeight = Number((item.packSize * item.qty).toFixed(2));
                      const itemAmount = computeItemAmount(item);
                      const isDone = Boolean(item.packed);

                      return (
                        <div
                          key={`${order.id}-${item.productId}-${idx}`}
                          className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-body-md py-2 px-2.5 rounded border transition-colors ${
                            isDone
                              ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                              : 'bg-light-surface-container-low dark:bg-dark-surface-container-high border-transparent'
                          }`}
                        >
                          <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => handleToggleItemPacked(order.id, idx)}
                              className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary cursor-pointer"
                            />
                            <div className="min-w-0">
                              <div className={isDone ? 'line-through text-emerald-900 dark:text-emerald-200' : ''}>
                                <span className="font-medium">{item.name}</span>{' '}
                                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-label-sm">
                                  ({item.nameHi})
                                </span>
                              </div>
                              <div className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                                {item.qty} × {formatPackSize(item.packSize, item.unit)} ={' '}
                                <strong>{formatPackSize(itemWeight, item.unit)}</strong>
                              </div>
                            </div>
                          </label>

                          <div className="flex items-center gap-2 shrink-0 ml-auto">
                            <div className="flex items-center gap-1">
                              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                ₹
                              </span>
                              <input
                                type="number"
                                min="0"
                                step="1"
                                aria-label={`Rate per ${item.unit} for ${item.name}`}
                                placeholder="Rate"
                                value={item.ratePerKg ?? ''}
                                onChange={(e) =>
                                  handleUpdateItemRate(order.id, idx, e.target.value)
                                }
                                className="w-16 px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-mono-sm text-right focus:outline-none focus:ring-1 focus:ring-light-primary"
                              />
                            </div>
                            <div className="w-20 text-right font-mono text-mono-sm font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                              ₹{itemAmount.toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Notes, Live Total & Invoice Footer */}
                  {(() => {
                    const orderTotal = order.items.reduce(
                      (sum, it) => sum + computeItemAmount(it),
                      0
                    );
                    const doneTotal = order.items
                      .filter((it) => it.packed)
                      .reduce((sum, it) => sum + computeItemAmount(it), 0);

                    return (
                      <div className="pt-2.5 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-label-md font-label">
                          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {order.notes
                              ? `Note: "${order.notes}"`
                              : `Ordered ${order.createdAtLabel}`}
                          </span>
                          <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Wt: {order.totalWeightKg} kg · Done: ₹{doneTotal.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1.5">
                              Total Amount:
                            </span>
                            <span className="font-display text-title-lg font-bold text-light-primary dark:text-dark-primary tabular-nums">
                              ₹{orderTotal.toLocaleString('en-IN')}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setInvoiceOrderId(order.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 shadow-xs"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              receipt_long
                            </span>
                            <span>Invoice (Share / Download)</span>
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CONSOLIDATED MANDI PROCUREMENT SHEET */}
      {activeTab === 'mandi' && (
        <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden shadow-sm">
          {mandiSheet.length === 0 ? (
            <div className="p-gutter-xl text-center">
              <p className="font-title text-title-md">No pending mandi items</p>
              <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                All active orders are already dispatched or delivered.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-high border-b border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md">
                    <th className="py-3 px-4">Item (Sabzi)</th>
                    <th className="py-3 px-4">Total Weight Needed</th>
                    <th className="py-3 px-4">Total Packs</th>
                    <th className="py-3 px-4">Kitchen Breakdown</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50 text-body-md">
                  {mandiSheet.map((row) => (
                    <tr key={row.productId} className="hover:bg-light-surface-container-low/60">
                      <td className="py-3 px-4">
                        <div className="font-semibold">{row.name}</div>
                        <div className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {row.nameHi}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-light-primary dark:text-dark-primary tabular-nums">
                        {Number(row.totalWeightKg.toFixed(2))} {row.unit}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums">{row.totalPacks}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {row.buyers.map((b, i) => (
                            <span
                              key={`${row.productId}-${i}`}
                              className="px-2 py-0.5 rounded bg-light-surface-container-high dark:bg-dark-surface-container-highest text-label-sm font-label"
                            >
                              {b.kitchenName}: <strong>{Number(b.weightKg.toFixed(2))} {row.unit}</strong>
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrderId(null)} />

      {showNewOrderModal && (
        <NewVendorOrderModal
          onClose={() => setShowNewOrderModal(false)}
          onCreate={(created) => {
            onCreateOrder?.(created);
            setShowNewOrderModal(false);
          }}
        />
      )}
    </div>
  );
}

function NewVendorOrderModal({ onClose, onCreate }) {
  const [kitchenName, setKitchenName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Choithram Mandi / Local');
  const [notes, setNotes] = useState('');
  const [itemSearch, setItemSearch] = useState('');
  const [draftItems, setDraftItems] = useState([]);
  const [error, setError] = useState('');

  const matchingProducts = useMemo(() => {
    const q = itemSearch.trim();
    if (!q) return PRODUCTS.slice(0, 8);
    return PRODUCTS.filter((p) => matchesProductSearch(p, q)).slice(0, 10);
  }, [itemSearch]);

  const handleAddProduct = (product) => {
    const defaultPack = product.packSizes?.[0] || 1;
    setDraftItems((prev) => {
      const existingIdx = prev.findIndex(
        (it) => it.productId === product.id && it.packSize === defaultPack
      );
      if (existingIdx >= 0) {
        return prev.map((it, idx) =>
          idx === existingIdx ? { ...it, qty: it.qty + 1 } : it
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          nameHi: product.nameHi,
          unit: product.unit,
          packSizes: product.packSizes?.length ? product.packSizes : [1, 5, 10, 25],
          packSize: defaultPack,
          qty: 1,
          packed: false,
          ratePerKg:
            typeof product.sellingPrice === 'number' && product.sellingPrice > 0
              ? product.sellingPrice
              : 0,
        },
      ];
    });
  };

  const updateDraftItem = (idx, patch) => {
    setDraftItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, ...patch } : it))
    );
  };

  const removeDraftItem = (idx) => {
    setDraftItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const totalWeightKg = Number(
    draftItems.reduce((sum, it) => sum + (Number(it.packSize) || 0) * (Number(it.qty) || 0), 0).toFixed(2)
  );
  const totalAmount = draftItems.reduce((sum, it) => sum + computeItemAmount(it), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!kitchenName.trim()) {
      setError('Please enter Vendor / Kitchen name.');
      return;
    }
    if (draftItems.length === 0) {
      setError('Please add at least one item.');
      return;
    }
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
    onCreate({
      id: `RJ-${Math.floor(100000 + Math.random() * 900000)}`,
      kitchenName: kitchenName.trim(),
      phone: phone.trim() || '—',
      location: location.trim() || 'Mandi Pickup',
      slot: 'Morning Dispatch',
      status: 'Pending',
      notes: notes.trim(),
      gstin: '',
      createdAtLabel: `Today, ${timeLabel}`,
      totalWeightKg,
      items: draftItems.map(({ packSizes: _ps, ...rest }) => rest),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-sm sm:p-gutter-md bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="New Vendor Order"
    >
      <div className="w-full max-w-[740px] max-h-[92vh] flex flex-col bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-xl shadow-2xl overflow-hidden">
        <div className="px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
            <h2 className="font-title text-title-md">New Vendor Order</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-gutter-md space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-label text-label-sm mb-1">
                Vendor / Kitchen Name *
              </label>
              <input
                type="text"
                value={kitchenName}
                onChange={(e) => setKitchenName(e.target.value)}
                placeholder="e.g. Sharma Bhojnalaya"
                className="w-full px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md"
              />
            </div>
          </div>

          <div>
            <label className="block font-label text-label-sm mb-1">
              Add Items (English / Hinglish search: aloo, pyaz, hari mirchi...)
            </label>
            <input
              type="search"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Search sabzi to add..."
              className="w-full px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {matchingProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleAddProduct(p)}
                  className="px-2.5 py-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high hover:border-light-primary text-label-sm font-label flex items-center gap-1"
                >
                  <span>+ {p.name}</span>
                  <span className="opacity-70">({p.nameHi})</span>
                </button>
              ))}
            </div>
          </div>

          {draftItems.length > 0 && (
            <div className="space-y-2 border-t border-light-outline-variant dark:border-dark-outline-variant pt-3">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Selected Items ({draftItems.length})
              </div>
              {draftItems.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 p-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high"
                >
                  <div className="min-w-[140px] flex-1">
                    <div className="font-medium text-body-md">{item.name}</div>
                    <div className="text-label-sm opacity-75">{item.nameHi}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={item.packSize}
                      onChange={(e) => updateDraftItem(idx, { packSize: Number(e.target.value) })}
                      className="px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-label-sm"
                    >
                      {item.packSizes.map((ps) => (
                        <option key={ps} value={ps}>
                          {formatPackSize(ps, item.unit)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={item.qty}
                      onChange={(e) =>
                        updateDraftItem(idx, { qty: Math.max(1, Number(e.target.value) || 1) })
                      }
                      aria-label="Qty"
                      className="w-14 px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-mono-sm text-right"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="₹/kg"
                      value={item.ratePerKg || ''}
                      onChange={(e) =>
                        updateDraftItem(idx, {
                          ratePerKg: e.target.value === '' ? '' : Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      aria-label="Rate per kg"
                      className="w-16 px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-mono text-mono-sm text-right"
                    />
                    <span className="w-16 text-right font-mono text-mono-sm font-semibold">
                      ₹{computeItemAmount(item).toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeDraftItem(idx)}
                      className="p-1 text-light-error hover:opacity-80"
                      aria-label="Remove item"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="block font-label text-label-sm mb-1">Note (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any vendor instruction..."
              className="w-full px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-body-md"
            />
          </div>

          {error && <p className="text-label-md text-light-error font-label">{error}</p>}

          <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-label-md">
              Weight: <strong>{totalWeightKg} kg</strong> · Total:{' '}
              <strong className="text-light-primary dark:text-dark-primary">
                ₹{totalAmount.toLocaleString('en-IN')}
              </strong>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95"
              >
                Save Vendor Order
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
