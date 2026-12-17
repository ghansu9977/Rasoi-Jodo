import React, { useEffect, useState } from 'react';
import { DELIVERY_ZONES } from '../data/catalog';

export default function TopBarAndHeader({
  selectedZone,
  customLocation,
  locating,
  onDetectLocation,
  onSelectZone,
  searchQuery,
  onSearchChange,
  onGoHome,
  onOpenMyOrders,
  currentUser,
  onOpenAuth,
  cartCount,
  cartTotal,
  onOpenCart,
  darkMode,
  onToggleDarkMode,
}) {
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 18 * 60);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600 + 18 * 60));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <>
      {/* Slim Top Operational Strip */}
      <div className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-surface">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-1.5 flex items-center justify-between gap-2 text-label-sm">
          <div className="flex items-center gap-1.5 truncate">
            <span className="material-symbols-outlined text-[15px] text-sunrise-orange shrink-0" aria-hidden="true">
              local_shipping
            </span>
            <span className="truncate font-label">
              {selectedZone.hub} · {selectedZone.slot}
            </span>
          </div>
          <div className="flex items-center shrink-0">
            <span className="font-label tabular-nums flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sunrise-orange animate-pulse shrink-0" />
              <span>Cut-off: {hours}:{mins}:{secs}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Primary Sticky Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
          {/* Brand + Blinkit-style Delivery Location */}
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (onGoHome) onGoHome();
              }}
              className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
            >
              <img
                src="/rasoi-jodo-logo.jpg"
                alt="Rasoi Jodo"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg object-cover border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-xs"
              />
              <div className="hidden xs:block sm:block">
                <div className="font-display text-title-md sm:text-title-lg text-light-primary dark:text-dark-primary leading-tight">
                  Rasoi Jodo
                </div>
                <div className="hidden md:block font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Mandi Se Seedha Aapki Rasoi Tak.
                </div>
              </div>
            </a>

            {/* Location Picker Pill */}
            <div className="flex items-center gap-1 pl-2 sm:pl-3 border-l border-light-outline-variant/70 dark:border-dark-outline-variant min-w-0">
              <span className="material-symbols-outlined text-[18px] text-sunrise-orange shrink-0" aria-hidden="true">
                location_on
              </span>
              <div className="min-w-0">
                <div className="font-label text-[10px] uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant leading-none">
                  Delivering to
                </div>
                {customLocation ? (
                  <button
                    type="button"
                    onClick={() => onSelectZone(DELIVERY_ZONES[0])}
                    title={`${customLocation.label} (Tap to switch zone)`}
                    className="max-w-[135px] sm:max-w-[200px] truncate font-label text-[12px] sm:text-label-md font-bold text-light-on-surface dark:text-dark-on-surface text-left"
                  >
                    {customLocation.label}
                  </button>
                ) : (
                  <select
                    aria-label="Select delivery zone"
                    value={selectedZone.id}
                    onChange={(e) => {
                      const found = DELIVERY_ZONES.find((z) => z.id === e.target.value);
                      if (found) onSelectZone(found);
                    }}
                    className="max-w-[140px] sm:max-w-[200px] truncate bg-transparent font-label text-[12px] sm:text-label-md font-bold text-light-on-surface dark:text-dark-on-surface focus:outline-none cursor-pointer"
                  >
                    {DELIVERY_ZONES.map((zone) => (
                      <option key={zone.id} value={zone.id} className="bg-white dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface">
                        {zone.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={locating}
                title="Detect current location"
                aria-label="Detect current location"
                className="p-1.5 rounded-full hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-light-primary dark:text-dark-primary transition-colors disabled:opacity-50 shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  my_location
                </span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="order-3 md:order-2 w-full md:w-auto md:flex-1 max-w-md relative">
            <span
              className="material-symbols-outlined text-[18px] text-light-outline dark:text-dark-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              id="header-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search aloo, pyaz, hari mirchi, tomato..."
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          {/* Actions */}
          <div className="order-2 md:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* User Account / Sign In */}
            <button
              type="button"
              onClick={currentUser ? onOpenMyOrders : onOpenAuth}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm sm:text-label-md hover:bg-light-surface-container-high transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                account_circle
              </span>
              <span className="max-w-[85px] truncate">
                {currentUser ? currentUser.name : 'Sign In'}
              </span>
            </button>

            {/* My Orders (Desktop) */}
            <button
              type="button"
              onClick={onOpenMyOrders}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-light-surface-container-high transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                receipt_long
              </span>
              <span>My Orders</span>
            </button>

            {/* Dark Mode */}
            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark mode"
              className="p-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[19px]">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {/* Cart / Indent (Desktop) */}
            <button
              type="button"
              onClick={onOpenCart}
              className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-lg bg-sunrise-orange text-white font-label text-label-md sm:text-label-lg hover:brightness-95 active:scale-[0.99] transition-all shadow-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                shopping_basket
              </span>
              <span>Cart</span>
              <span className="px-2 py-0.5 rounded-full bg-light-primary text-white text-label-sm tabular-nums">
                {cartCount}
                {cartTotal > 0 && (
                  <span className="hidden lg:inline"> · ₹{cartTotal.toLocaleString('en-IN')}</span>
                )}
              </span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
