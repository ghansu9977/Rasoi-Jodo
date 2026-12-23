import React, { useState } from 'react';
import { formatPackSize } from '../data/catalog';

export default function CartDrawer({
  isOpen,
  onClose,
  onBrowseProducts,
  onViewMyOrders,
  cartItems,
  onUpdateQty,
  onAddCustomItem,
  onPlaceOrder,
  selectedZone,
  customLocation,
  currentUser,
  gstin,
  onGstinChange,
  grandTotal,
}) {
  const [kitchenName, setKitchenName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(null);
  const [showCustomAdd, setShowCustomAdd] = useState(false);
  const [customItemName, setCustomItemName] = useState('');
  const [customItemWeight, setCustomItemWeight] = useState('5');
  const [customItemUnit, setCustomItemUnit] = useState('kg');

  React.useEffect(() => {
    if (currentUser) {
      if (!kitchenName) setKitchenName(currentUser.name || '');
      if (!phone) setPhone(currentUser.phone || '');
    }
  }, [currentUser]);

  React.useEffect(() => {
    if (!isOpen) {
      setOrderPlaced(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const totalWeightKg = cartItems.reduce(
    (sum, item) => sum + item.packSize * item.qty,
    0
  );

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (!kitchenName.trim()) {
      setFormError('Please enter your Kitchen / Restaurant / Shop name.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      setFormError('Please enter a valid 10-digit phone number.');
      return;
    }
    setFormError('');

    const createdOrder = onPlaceOrder({
      kitchenName: kitchenName.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
      gstin: gstin.trim(),
    });

    setOrderPlaced(createdOrder);
    setNotes('');
  };

  const cartInner = (
    <>
      {/* Header */}
      <div className="px-gutter-md py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
        <div>
          <h2 className="font-headline text-title-lg text-light-primary dark:text-dark-primary">
            Your Morning Order
          </h2>
          <p className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {customLocation ? customLocation.label : selectedZone.label} · {selectedZone.slot}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOrderPlaced(null);
            onClose();
          }}
          aria-label="Close cart drawer"
          className="p-1.5 rounded-lg hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-gutter-md space-y-gutter-md">
        {orderPlaced ? (
          <div className="p-gutter-lg rounded-md bg-light-secondary-container/40 dark:bg-dark-secondary-container/30 border border-light-secondary dark:border-dark-secondary text-center space-y-3 my-4">
            <span className="material-symbols-outlined text-[44px] text-success dark:text-dark-secondary">
              check_circle
            </span>
            <h3 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
              Order Sent to Mandi Dispatch!
            </h3>
            <p className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
              Order ID: <strong>{orderPlaced.id}</strong>
            </p>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              For <strong>{orderPlaced.kitchenName}</strong> ({orderPlaced.totalWeightKg} kg total) ·{' '}
              {orderPlaced.slot}.
            </p>
            <div className="text-label-sm font-label text-light-secondary dark:text-dark-secondary pt-2 border-t border-light-outline-variant/50">
              Your order is now visible in My Orders &amp; Admin Dispatch.
            </div>
            <div className="flex flex-col sm:flex-row gap-2 mt-3">
              {onViewMyOrders && (
                <button
                  type="button"
                  onClick={() => {
                    setOrderPlaced(null);
                    onViewMyOrders();
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-sunrise-orange text-white font-label text-label-md font-bold"
                >
                  View My Orders
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOrderPlaced(null);
                  onClose();
                }}
                className="flex-1 py-2.5 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md font-bold"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <span className="material-symbols-outlined text-[48px] text-light-outline dark:text-dark-outline">
              shopping_basket
            </span>
            <p className="font-title text-title-md">Your cart is empty</p>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs mx-auto">
              Select pack sizes and add vegetables to schedule your 5:30 AM delivery.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onBrowseProducts) onBrowseProducts();
              }}
              className="mt-2 px-5 py-2.5 rounded-lg bg-light-primary dark:bg-dark-primary text-white font-label text-label-md font-semibold shadow-xs"
            >
              Browse Vegetables
            </button>
          </div>
        ) : (
          <>
            {cartItems.map(({ cartKey, product, packSize, qty, lineTotal }) => (
              <div
                key={cartKey}
                className="p-3 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-12 h-12 rounded-md object-contain bg-white p-1 border border-light-outline-variant/50 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md leading-snug">
                      {product.name}{' '}
                      <span className="text-body-md font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        ({product.nameHi})
                      </span>
                    </h3>
                    <div className="text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      Pack: {formatPackSize(packSize, product.unit)} · Weight:{' '}
                      <strong>{formatPackSize(packSize * qty, product.unit)}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="font-mono text-mono-sm font-semibold tabular-nums">
                    {lineTotal !== null
                      ? `₹${lineTotal.toLocaleString('en-IN')}`
                      : 'Mandi Rate'}
                  </span>
                  <div className="inline-flex items-center rounded border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(cartKey, qty - 1)}
                      className="px-2.5 py-1 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-bold"
                    >
                      −
                    </button>
                    <span className="px-2.5 py-1 font-mono text-mono-sm tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(cartKey, qty + 1)}
                      className="px-2.5 py-1 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Buyer / Kitchen Details Form */}
            {onAddCustomItem && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowCustomAdd((v) => !v)}
                  className="text-label-md font-label font-semibold text-sunrise-orange hover:underline inline-flex items-center gap-1"
                >
                  <span>{showCustomAdd ? '− Hide Custom Item' : '+ Add Other / Unlisted Item'}</span>
                </button>

                {showCustomAdd && (
                  <div className="mt-2 p-2.5 rounded-lg bg-[#FBF3E1]/80 dark:bg-dark-surface-container border border-sunrise-orange/40 space-y-2">
                    <input
                      type="text"
                      value={customItemName}
                      onChange={(e) => setCustomItemName(e.target.value)}
                      placeholder="Item name (e.g. Paneer, Soya, Imli)"
                      className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-high text-body-md"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0.25"
                        step="0.25"
                        value={customItemWeight}
                        onChange={(e) => setCustomItemWeight(e.target.value)}
                        className="w-20 px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-high font-mono text-mono-sm"
                      />
                      <select
                        value={customItemUnit}
                        onChange={(e) => setCustomItemUnit(e.target.value)}
                        className="px-2 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-high font-label text-label-sm"
                      >
                        <option value="kg">kg</option>
                        <option value="pcs">pcs</option>
                        <option value="bunch">bunch</option>
                        <option value="pkt">pkt</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (!customItemName.trim()) return;
                          onAddCustomItem({
                            name: customItemName.trim(),
                            weight: Math.max(0.25, Number(customItemWeight) || 1),
                            unit: customItemUnit,
                          });
                          setCustomItemName('');
                          setCustomItemWeight('5');
                          setShowCustomAdd(false);
                        }}
                        className="ml-auto px-3 py-1.5 rounded bg-sunrise-orange text-white font-label text-label-sm font-bold"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <form id="checkout-form" onSubmit={handleConfirmOrder} className="pt-2 space-y-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <div>
                <label
                  htmlFor="kitchen-name"
                  className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1"
                >
                  Kitchen / Restaurant / Buyer Name *
                </label>
                <input
                  id="kitchen-name"
                  type="text"
                  value={kitchenName}
                  onChange={(e) => setKitchenName(e.target.value)}
                  placeholder="e.g. Spice Garden Cloud Kitchen"
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="buyer-phone"
                    className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1"
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="buyer-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-3 py-2 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cart-gstin"
                    className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1"
                  >
                    GSTIN (Optional)
                  </label>
                  <input
                    id="cart-gstin"
                    type="text"
                    maxLength={15}
                    value={gstin}
                    onChange={(e) => onGstinChange(e.target.value.toUpperCase())}
                    placeholder="29AABCR..."
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-3 py-2 font-mono text-mono-sm uppercase text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="buyer-notes"
                  className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1"
                >
                  Delivery Note (Optional)
                </label>
                <input
                  id="buyer-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Medium size potatoes, leave at back gate"
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-3 py-2 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                />
              </div>

              {formError && (
                <p className="text-label-md font-label text-light-error dark:text-dark-error">
                  {formError}
                </p>
              )}
            </form>
          </>
        )}
      </div>

      {/* Footer Totals */}
      {cartItems.length > 0 && !orderPlaced && (
        <div className="p-3.5 sm:p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container space-y-2 shrink-0">
          <div className="flex justify-between text-body-md">
            <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Weight
            </span>
            <span className="font-mono font-semibold tabular-nums">
              {Number(totalWeightKg.toFixed(2))} kg
            </span>
          </div>
          <div className="flex justify-between font-display text-title-lg text-light-primary dark:text-dark-primary">
            <span>Order Total</span>
            <span className="tabular-nums">
              {grandTotal > 0 ? `₹${grandTotal.toLocaleString('en-IN')}` : 'Mandi Live Rate'}
            </span>
          </div>

          <button
            type="submit"
            form="checkout-form"
            className="w-full mt-2 py-3 rounded-lg bg-sunrise-orange text-white font-label text-label-lg hover:brightness-95 transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
              <path d="M15 18H9" />
              <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
              <circle cx="17" cy="18" r="2" />
              <circle cx="7" cy="18" r="2" />
            </svg>
            <span>Place Morning Order</span>
          </button>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Mobile: Inline Page inside Main flow so Top Header + Bottom Bar stay visible */}
      <div className="sm:hidden max-w-[960px] mx-auto px-3 py-3">
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm overflow-hidden flex flex-col">
          {cartInner}
        </div>
      </div>

      {/* Desktop: Slide-over Drawer */}
      <div className="hidden sm:flex fixed inset-0 z-50 justify-end">
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          onClick={() => {
            setOrderPlaced(null);
            onClose();
          }}
          aria-hidden="true"
        />
        <aside
          aria-label="Morning Order Cart"
          className="relative z-10 w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface h-[100dvh] max-h-[100dvh] flex flex-col shadow-2xl border-l border-light-outline-variant dark:border-dark-outline-variant"
        >
          {cartInner}
        </aside>
      </div>
    </>
  );
}
