import React, { useEffect, useRef, useState } from 'react';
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
  onLogoutUser,
  cartCount,
  cartTotal,
  onOpenCart,
  darkMode,
  onToggleDarkMode,
}) {
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 18 * 60);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600 + 18 * 60));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [profileOpen]);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const locationSelector = (
    <div className="flex items-center gap-1 min-w-0">
      <span className="material-symbols-outlined text-[14px] md:text-[17px] text-sunrise-orange shrink-0" aria-hidden="true">
        location_on
      </span>
      <div className="min-w-0 flex-1">
        <span className="hidden md:block font-label text-[10px] uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant leading-none">
          Delivering to
        </span>
        {customLocation ? (
          <button
            type="button"
            onClick={() => onSelectZone(DELIVERY_ZONES[0])}
            title={`${customLocation.label} (Tap to switch zone)`}
            className="max-w-[130px] sm:max-w-[180px] truncate font-label text-[11px] md:text-label-md font-semibold md:font-bold text-light-on-surface-variant md:text-light-on-surface dark:text-dark-on-surface text-left block"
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
            className="max-w-[135px] sm:max-w-[185px] truncate bg-transparent font-label text-[11px] md:text-label-md font-semibold md:font-bold text-light-on-surface-variant md:text-light-on-surface dark:text-dark-on-surface focus:outline-none cursor-pointer"
          >
            {DELIVERY_ZONES.map((zone) => (
              <option
                key={zone.id}
                value={zone.id}
                className="bg-white dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
              >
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
        className="p-0.5 md:p-1 rounded-full hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-light-primary dark:text-dark-primary transition-colors disabled:opacity-50 shrink-0"
      >
        <span className="material-symbols-outlined text-[14px] md:text-[16px]" aria-hidden="true">
          my_location
        </span>
      </button>
    </div>
  );

  const profileMenu = profileOpen && currentUser && (
    <div className="absolute right-0 top-full mt-2 w-60 rounded-xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl py-2 z-50">
      <div className="px-3.5 py-2 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60">
        <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
          {currentUser.name}
        </div>
        <div className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {currentUser.phone}
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          setProfileOpen(false);
          onOpenMyOrders();
        }}
        className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-body-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
      >
        <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary">
          receipt_long
        </span>
        <span>My Orders</span>
      </button>
      <button
        type="button"
        onClick={() => {
          setProfileOpen(false);
          onOpenCart();
        }}
        className="w-full px-3.5 py-2 text-left flex items-center justify-between text-body-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
      >
        <span className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-sunrise-orange">
            shopping_basket
          </span>
          <span>My Cart</span>
        </span>
        {cartCount > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-sunrise-orange text-white text-label-sm font-bold">
            {cartCount}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => {
          setProfileOpen(false);
          onLogoutUser?.();
        }}
        className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-body-md text-light-error dark:text-dark-error border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 mt-1 pt-2 hover:bg-light-error-container/30"
      >
        <span className="material-symbols-outlined text-[18px]">logout</span>
        <span>Logout</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Slim Top Operational Strip */}
      <div className="bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-surface">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-1 flex items-center justify-between gap-2 text-[11px] sm:text-label-sm">
          <div className="flex items-center gap-1.5 truncate">
            <span className="material-symbols-outlined text-[14px] text-sunrise-orange shrink-0" aria-hidden="true">
              local_shipping
            </span>
            <span className="truncate font-label">
              {selectedZone.hub} · {selectedZone.slot}
            </span>
          </div>
          <div className="flex items-center shrink-0">
            <span className="font-label tabular-nums flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sunrise-orange animate-pulse shrink-0" />
              <span>Cut-off: {hours}:{mins}:{secs}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Primary Sticky Header (Compact 2-row on mobile, 1-row on desktop) */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-2 md:py-3 space-y-2 md:space-y-0 md:flex md:items-center md:justify-between md:gap-3 lg:gap-4">
          {/* Row 1 (Mobile) / Left Group (Desktop) */}
          <div className="flex items-center justify-between gap-2 md:justify-start md:gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (onGoHome) onGoHome();
                }}
                className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
              >
                <img
                  src="/rasoi-jodo-logo.jpg"
                  alt="Rasoi Jodo"
                  className="w-9 h-9 md:w-10 md:h-10 rounded-lg object-cover border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-xs"
                />
              </a>

              <div className="min-w-0">
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (onGoHome) onGoHome();
                  }}
                  className="font-display text-[16px] md:text-title-lg text-light-primary dark:text-dark-primary leading-tight block"
                >
                  Rasoi Jodo
                </a>
                {/* Mobile: Location neatly tucked directly under Brand Name */}
                <div className="md:hidden -mt-0.5">{locationSelector}</div>
                <div className="hidden xl:block font-label text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Mandi Se Seedha Aapki Rasoi Tak.
                </div>
              </div>
            </div>

            {/* Desktop Location Pill */}
            <div className="hidden md:block pl-3 border-l border-light-outline-variant/70 dark:border-dark-outline-variant max-w-[185px] lg:max-w-[215px]">
              {locationSelector}
            </div>

            {/* Mobile Top-Right Actions (Profile + Dark Mode) */}
            <div ref={profileRef} className="relative flex md:hidden items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => (currentUser ? setProfileOpen((o) => !o) : onOpenAuth())}
                aria-label={currentUser ? `Profile: ${currentUser.name}` : 'Sign In'}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-[12px] max-w-[115px]"
              >
                <span className="material-symbols-outlined text-[16px] text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true">
                  account_circle
                </span>
                <span className="truncate font-semibold">
                  {currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}
                </span>
                {currentUser && (
                  <span className="material-symbols-outlined text-[14px] opacity-70 shrink-0" aria-hidden="true">
                    expand_more
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={onToggleDarkMode}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle dark mode"
                className="p-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {darkMode ? 'light_mode' : 'dark_mode'}
                </span>
              </button>
              {profileMenu}
            </div>
          </div>

          {/* Search Bar (Mobile Row 2 / Desktop Center) */}
          <div className="w-full md:flex-1 md:min-w-[180px] md:max-w-md relative">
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
              className="w-full pl-9 pr-4 py-1.5 md:py-2 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => (currentUser ? setProfileOpen((o) => !o) : onOpenAuth())}
                title={currentUser ? `Profile: ${currentUser.name}` : 'Sign In / Sign Up'}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-light-surface-container-high transition-colors max-w-[140px]"
              >
                <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true">
                  account_circle
                </span>
                <span className="truncate font-semibold">
                  {currentUser ? currentUser.name : 'Sign In'}
                </span>
                {currentUser && (
                  <span className="material-symbols-outlined text-[15px] opacity-70 shrink-0" aria-hidden="true">
                    expand_more
                  </span>
                )}
              </button>
              {profileMenu}
            </div>

            <button
              type="button"
              onClick={onOpenMyOrders}
              className="flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-light-surface-container-high transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                receipt_long
              </span>
              <span className="hidden lg:inline">My Orders</span>
            </button>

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

            <button
              type="button"
              onClick={onOpenCart}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sunrise-orange text-white font-label text-label-md hover:brightness-95 active:scale-[0.99] transition-all shadow-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                shopping_basket
              </span>
              <span>Cart</span>
              <span className="px-2 py-0.5 rounded-full bg-light-primary text-white text-label-sm tabular-nums">
                {cartCount}
                {cartTotal > 0 && (
                  <span className="hidden xl:inline"> · ₹{cartTotal.toLocaleString('en-IN')}</span>
                )}
              </span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
