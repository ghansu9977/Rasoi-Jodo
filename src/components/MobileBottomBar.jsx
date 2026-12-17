import React from 'react';

export default function MobileBottomBar({
  activeView = 'home', // 'home' | 'orders' | 'admin'
  isCartOpen = false,
  cartCount,
  myOrdersCount = 0,
  onGoHome,
  onFocusSearch,
  onOpenMyOrders,
  onOpenCart,
}) {
  const isHomeActive = !isCartOpen && activeView === 'home';
  const isOrdersActive = !isCartOpen && activeView === 'orders';

  return (
    <nav
      aria-label="Mobile Navigation"
      className="sm:hidden fixed bottom-0 inset-x-0 z-50 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant shadow-[0_-4px_16px_rgba(0,0,0,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-16">
        {/* Home */}
        <button
          type="button"
          onClick={() => {
            onGoHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`relative flex flex-col items-center justify-center gap-0.5 text-label-sm font-label transition-colors ${
            isHomeActive
              ? 'text-light-primary dark:text-dark-primary font-bold'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {isHomeActive && (
            <span className="absolute top-0 w-8 h-0.5 rounded-full bg-sunrise-orange" />
          )}
          <span
            className={`material-symbols-outlined text-[22px] ${
              isHomeActive ? 'text-sunrise-orange' : ''
            }`}
            aria-hidden="true"
          >
            home
          </span>
          <span>Home</span>
        </button>

        {/* Search */}
        <button
          type="button"
          onClick={onFocusSearch}
          className="flex flex-col items-center justify-center gap-0.5 text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant active:text-light-primary dark:active:text-dark-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            search
          </span>
          <span>Search</span>
        </button>

        {/* My Orders */}
        <button
          type="button"
          onClick={onOpenMyOrders}
          className={`relative flex flex-col items-center justify-center gap-0.5 text-label-sm font-label transition-colors ${
            isOrdersActive
              ? 'text-light-primary dark:text-dark-primary font-bold'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {isOrdersActive && (
            <span className="absolute top-0 w-8 h-0.5 rounded-full bg-sunrise-orange" />
          )}
          <span className="relative inline-flex">
            <span
              className={`material-symbols-outlined text-[22px] ${
                isOrdersActive ? 'text-sunrise-orange' : ''
              }`}
              aria-hidden="true"
            >
              receipt_long
            </span>
            {myOrdersCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-light-primary dark:bg-dark-primary text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {myOrdersCount}
              </span>
            )}
          </span>
          <span>My Orders</span>
        </button>

        {/* Cart / Indent */}
        <button
          type="button"
          onClick={onOpenCart}
          className={`relative flex flex-col items-center justify-center gap-0.5 text-label-sm font-label transition-colors ${
            isCartOpen
              ? 'text-light-primary dark:text-dark-primary font-bold'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant active:text-light-primary dark:active:text-dark-primary'
          }`}
        >
          {isCartOpen && (
            <span className="absolute top-0 w-8 h-0.5 rounded-full bg-sunrise-orange" />
          )}
          <span className="relative inline-flex">
            <span
              className={`material-symbols-outlined text-[22px] ${
                isCartOpen || cartCount > 0 ? 'text-sunrise-orange' : ''
              }`}
              aria-hidden="true"
            >
              shopping_basket
            </span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-4 px-1 rounded-full bg-sunrise-orange text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs">
                {cartCount}
              </span>
            )}
          </span>
          <span className={cartCount > 0 ? 'text-sunrise-orange font-bold' : ''}>
            {cartCount > 0 ? `Cart (${cartCount})` : 'Cart'}
          </span>
        </button>
      </div>
    </nav>
  );
}
