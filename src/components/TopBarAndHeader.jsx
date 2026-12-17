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
  onOpenAdmin,
  cartCount,
  cartTotal,
  onOpenCart,
  darkMode,
  onToggleDarkMode,
}) {
  // Live countdown starting from 04h 18m 00s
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
      {/* Top Operational Utility Bar */}
      <div className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-surface">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-1.5 sm:py-gutter-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-gutter-sm min-w-0">
            <span className="material-symbols-outlined text-[16px] text-sunrise-orange shrink-0" aria-hidden="true">
              location_on
            </span>
            <div className="flex flex-wrap items-center gap-1.5 font-label text-label-sm sm:text-label-md min-w-0">
              <span className="hidden xs:inline">Delivering to</span>
              {customLocation ? (
                <span
                  className="max-w-[190px] sm:max-w-[300px] truncate bg-light-primary-container dark:bg-dark-surface-container-highest text-light-on-primary border border-sunrise-orange/60 rounded-sm px-2 py-0.5 text-label-sm sm:text-label-md font-semibold"
                  title={customLocation.label}
                >
                  {customLocation.label}
                </span>
              ) : (
                <select
                  aria-label="Select delivery zone"
                  value={selectedZone.id}
                  onChange={(e) => {
                    const found = DELIVERY_ZONES.find((z) => z.id === e.target.value);
                    if (found) onSelectZone(found);
                  }}
                  className="max-w-[165px] sm:max-w-none truncate bg-light-primary-container dark:bg-dark-surface-container-highest text-light-on-primary border border-light-on-primary/20 rounded-sm px-2 py-0.5 text-label-sm sm:text-label-md font-semibold focus:outline-none focus:ring-1 focus:ring-sunrise-orange cursor-pointer"
                >
                  {DELIVERY_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.label}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={locating}
                title="Detect current location"
                aria-label="Detect current location"
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-light-primary-container/80 hover:bg-light-primary-container text-sunrise-orange text-label-sm font-semibold transition-colors disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  my_location
                </span>
                <span className="hidden sm:inline">{locating ? 'Locating...' : 'Current'}</span>
              </button>
              <span className="hidden md:inline opacity-90">
                · Next Slot: {selectedZone.slot}
              </span>
            </div>
          </div>

          <div className="flex items-center shrink-0">
            <span className="font-label text-label-sm sm:text-label-md tabular-nums flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sunrise-orange animate-pulse shrink-0" />
              <span>Order Cut-off: {hours}:{mins}:{secs}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Primary Sticky Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-2.5 sm:py-gutter-md flex flex-wrap items-center justify-between gap-2.5 sm:gap-gutter-md">
          {/* Brand Mark */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (onGoHome) onGoHome();
            }}
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <img
              src="/rasoi-jodo-logo.jpg"
              alt="Rasoi Jodo"
              className="w-11 h-11 rounded-md object-cover border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm"
            />
            <div>
              <div className="font-display text-title-lg text-light-primary dark:text-dark-primary leading-tight tracking-tight">
                Rasoi Jodo
              </div>
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Mandi Se Seedha Aapki Rasoi Tak.
              </div>
            </div>
          </a>

          {/* Search Bar */}
          <div className="order-3 sm:order-2 w-full sm:w-auto sm:flex-1 max-w-md relative">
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
              className="w-full pl-9 pr-4 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          {/* Actions */}
          <div className="order-2 sm:order-3 flex items-center gap-2 sm:gap-gutter-sm shrink-0">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                title="Vendor Orders, Packing & Invoice"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  receipt_long
                </span>
                <span>Vendor Orders</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle dark mode"
              className="p-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="hidden sm:flex items-center gap-gutter-sm px-gutter-md py-2 rounded bg-sunrise-orange text-white font-label text-label-lg hover:brightness-95 active:scale-[0.99] transition-all duration-state-change shadow-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[20px]" aria-hidden="true">
                shopping_basket
              </span>
              <span className="hidden sm:inline">Indent</span>
              <span className="px-2 py-0.5 rounded-full bg-light-primary text-white text-label-sm tabular-nums">
                {cartCount}
                {cartTotal > 0 && (
                  <span className="hidden sm:inline"> · ₹{cartTotal.toLocaleString('en-IN')}</span>
                )}
              </span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
