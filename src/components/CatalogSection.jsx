import React, { useEffect, useRef, useState } from 'react';
import { CATEGORIES, CATEGORY_META, formatPackSize } from '../data/catalog';

function ProductCard({ product, cart, onUpdateQty, onSelectProduct }) {
  const [selectedPack, setSelectedPack] = useState(
    product.packSizes?.[0] ?? product.minimumOrderQty ?? 1
  );
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customWeight, setCustomWeight] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [dropdownOpen]);

  const parsedCustom = parseFloat(customWeight);
  const activePack =
    isCustomMode && Number.isFinite(parsedCustom) && parsedCustom > 0
      ? Number(parsedCustom.toFixed(2))
      : selectedPack;

  const cartKey = `${product.id}__${activePack}`;
  const qty = cart[cartKey] || 0;
  const meta = CATEGORY_META[product.category] || { icon: 'eco', accent: '#176D14' };
  const hasPrice = typeof product.sellingPrice === 'number' && product.sellingPrice > 0;
  const minUnit = Number(product.minPrice) || product.sellingPrice || 0;
  const maxUnit = Number(product.maxPrice) || product.sellingPrice || 0;
  const hasRange = hasPrice && maxUnit > minUnit;
  const packPrice = hasPrice ? Math.round(product.sellingPrice * activePack) : null;
  const minPackPrice = hasPrice ? Math.round(minUnit * activePack) : null;
  const maxPackPrice = hasPrice ? Math.round(maxUnit * activePack) : null;
  const canAddCustom = !isCustomMode || (Number.isFinite(parsedCustom) && parsedCustom > 0);

  return (
    <article className="flex flex-col justify-between rounded-2xl sm:rounded-md bg-white dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant p-2 sm:p-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change shadow-[0_1px_4px_rgba(0,0,0,0.04)] sm:shadow-sm">
      <div>
        {/* Image Box + Title (Blinkit-style on mobile, horizontal on desktop) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2 sm:gap-3 mb-1.5 sm:mb-3">
          <div className="relative shrink-0 bg-[#F4F6F4] dark:bg-white/95 rounded-xl sm:rounded-md">
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="w-full block text-left group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-xl"
            >
              {!imgFailed && product.image ? (
                <img
                  src={product.image}
                  alt={product.imageAlt || product.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full aspect-square sm:w-20 sm:h-20 rounded-xl sm:rounded-md object-contain mix-blend-multiply p-3 sm:p-1 group-hover:scale-[1.03] transition-transform"
                />
              ) : (
                <div
                  className="w-full aspect-square sm:w-14 sm:h-14 rounded-xl sm:rounded-md flex items-center justify-center text-white shadow-xs"
                  style={{ backgroundColor: meta.accent }}
                >
                  <span className="material-symbols-outlined text-[30px] sm:text-[24px]" aria-hidden="true">
                    {meta.icon}
                  </span>
                </div>
              )}
            </button>

            {/* Mobile Blinkit-style Floating ADD / Stepper on Image Corner */}
            <div className="sm:hidden absolute bottom-1.5 right-1.5 z-10">
              {qty === 0 ? (
                <button
                  type="button"
                  disabled={!canAddCustom}
                  onClick={() => onUpdateQty(cartKey, 1)}
                  className="px-3.5 py-1 rounded-lg bg-white dark:bg-dark-surface-container text-light-primary dark:text-dark-primary border-[1.5px] border-light-primary dark:border-dark-primary font-label text-[12px] font-bold tracking-wide shadow-sm active:scale-95 transition-transform disabled:opacity-50"
                >
                  ADD
                </button>
              ) : (
                <div className="inline-flex items-center rounded-lg bg-light-primary dark:bg-dark-primary text-white shadow-sm overflow-hidden">
                  <button
                    type="button"
                    aria-label={`Decrease quantity for ${product.name}`}
                    onClick={() => onUpdateQty(cartKey, qty - 1)}
                    className="px-2 py-1 font-bold text-[13px] active:bg-black/15"
                  >
                    −
                  </button>
                  <span className="px-1.5 py-1 font-mono text-[12px] font-bold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity for ${product.name}`}
                    onClick={() => onUpdateQty(cartKey, qty + 1)}
                    className="px-2 py-1 font-bold text-[13px] active:bg-black/15"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="min-w-0 flex-1 text-left group cursor-pointer focus:outline-none px-0.5 sm:px-0"
          >
            <div className="hidden sm:flex items-center gap-1.5 mb-1">
              <span className="inline-block px-2 py-0.5 rounded-sm font-label text-label-sm bg-light-surface-container-high dark:bg-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant capitalize truncate">
                {product.category.replace(/-/g, ' ')}
              </span>
            </div>
            <h3 className="font-title text-[13px] sm:text-title-md font-semibold text-light-on-surface dark:text-dark-on-surface leading-tight line-clamp-2 sm:min-h-0 min-h-[32px] group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-[11px] sm:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 truncate">
              {product.nameHi}
            </p>
            <span className="hidden sm:inline-block mt-1 text-label-sm font-label text-sunrise-orange opacity-0 group-hover:opacity-100 transition-opacity">
              View details →
            </span>
          </button>
        </div>

        {/* Pack Size + Custom Weight Dropdown (Card-width custom menu) */}
        <div ref={dropdownRef} className="relative mt-1.5 sm:mt-2 px-0.5 sm:px-0">
          <span className="hidden sm:block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
            Weight / Pack (Min {formatPackSize(product.minimumOrderQty, product.unit)}):
          </span>
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            aria-label={`Select weight for ${product.name}`}
            onClick={() => setDropdownOpen((o) => !o)}
            className="w-full flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg sm:rounded border border-light-outline-variant/80 dark:border-dark-outline-variant bg-[#F7F8F7] dark:bg-dark-surface-container-high font-label text-[12px] sm:text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-light-primary transition-colors"
          >
            <span className="truncate font-semibold">
              {isCustomMode
                ? parsedCustom > 0
                  ? `${activePack} ${product.unit} (Custom)`
                  : `Custom (${product.unit})`
                : formatPackSize(selectedPack, product.unit)}
            </span>
            <span
              className={`material-symbols-outlined text-[16px] text-light-on-surface-variant transition-transform ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            >
              expand_more
            </span>
          </button>

          {dropdownOpen && (
            <div
              role="listbox"
              className="absolute left-0 right-0 top-full mt-1 z-30 rounded-lg bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-lg py-1 overflow-hidden"
            >
              {(product.packSizes || []).map((size) => {
                const isSelected = !isCustomMode && selectedPack === size;
                return (
                  <button
                    key={size}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setIsCustomMode(false);
                      setSelectedPack(size);
                      setDropdownOpen(false);
                    }}
                    className={`w-full px-2.5 py-1.5 text-left flex items-center justify-between text-[12px] sm:text-label-md font-label transition-colors ${
                      isSelected
                        ? 'bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary font-semibold'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-[#F7F8F7] dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span>{formatPackSize(size, product.unit)}</span>
                    {isSelected && (
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        check
                      </span>
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                role="option"
                aria-selected={isCustomMode}
                onClick={() => {
                  setIsCustomMode(true);
                  setDropdownOpen(false);
                }}
                className={`w-full px-2.5 py-1.5 text-left flex items-center justify-between text-[12px] sm:text-label-md font-label border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 transition-colors ${
                  isCustomMode
                    ? 'bg-sunrise-orange/15 text-sunrise-orange font-semibold'
                    : 'text-sunrise-orange hover:bg-sunrise-orange/10'
                }`}
              >
                <span>Custom ({product.unit})</span>
                {isCustomMode && (
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    check
                  </span>
                )}
              </button>
            </div>
          )}

          {isCustomMode && (
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={customWeight}
                onChange={(e) => setCustomWeight(e.target.value)}
                placeholder="e.g. 22"
                aria-label={`Custom weight in ${product.unit} for ${product.name}`}
                className="w-full px-2.5 py-1 rounded border border-sunrise-orange/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-high font-mono text-[12px] sm:text-mono-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-1 focus:ring-sunrise-orange"
              />
              <span className="font-label text-[11px] sm:text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                {product.unit}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Pricing & Desktop Add Controls */}
      <div className="mt-2 sm:mt-4 pt-1.5 sm:pt-3 px-0.5 sm:px-0 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2">
        <div className="min-w-0 w-full sm:w-auto">
          {hasPrice ? (
            <>
              <span className="font-display text-[13px] sm:text-title-lg font-bold text-light-primary dark:text-dark-primary tabular-nums">
                {hasRange
                  ? `₹${minPackPrice.toLocaleString('en-IN')}–₹${maxPackPrice.toLocaleString('en-IN')}`
                  : `₹${packPrice.toLocaleString('en-IN')}`}
              </span>
              <span className="text-[10px] sm:text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1">
                / {formatPackSize(activePack, product.unit)}
              </span>
            </>
          ) : (
            <div className="flex items-center justify-between gap-1.5">
              <span className="inline-flex items-center gap-1 font-label text-[11px] sm:text-label-md text-light-secondary dark:text-dark-secondary">
                <span className="material-symbols-outlined text-[13px] sm:text-[15px]" aria-hidden="true">
                  trending_up
                </span>
                <span>Mandi Live Rate</span>
              </span>
              <span className="sm:hidden font-mono text-[11px] font-semibold text-light-primary dark:text-dark-primary">
                {formatPackSize(activePack, product.unit)}
              </span>
            </div>
          )}
        </div>

        <div className="hidden sm:block shrink-0">
          {qty === 0 ? (
            <button
              type="button"
              disabled={!canAddCustom}
              onClick={() => onUpdateQty(cartKey, 1)}
              className="inline-flex items-center gap-1 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                add
              </span>
              <span>Add</span>
            </button>
          ) : (
            <div className="inline-flex items-center rounded border border-light-primary dark:border-dark-primary overflow-hidden">
              <button
                type="button"
                aria-label={`Decrease quantity for ${product.name}`}
                onClick={() => onUpdateQty(cartKey, qty - 1)}
                className="px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary hover:bg-light-surface-container-high font-bold"
              >
                −
              </button>
              <span className="px-3 py-1.5 font-mono text-mono-sm tabular-nums bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface">
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Increase quantity for ${product.name}`}
                onClick={() => onUpdateQty(cartKey, qty + 1)}
                className="px-3 py-1.5 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 font-bold"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function CatalogSection({
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery = '',
  cart,
  onUpdateQty,
  onAddCustomItem,
  onSelectProduct,
}) {
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customWeight, setCustomWeight] = useState('5');
  const [customUnit, setCustomUnit] = useState('kg');
  const [customAddedMsg, setCustomAddedMsg] = useState('');

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const finalName = (customName || searchQuery).trim();
    if (!finalName || !onAddCustomItem) return;
    onAddCustomItem({
      name: finalName,
      weight: Math.max(0.25, Number(customWeight) || 1),
      unit: customUnit,
    });
    setCustomName('');
    setCustomWeight('5');
    setCustomAddedMsg(`"${finalName}" added to your cart!`);
    setTimeout(() => setCustomAddedMsg(''), 3000);
  };

  return (
    <section
      id="catalog"
      className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-4 sm:py-gutter-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-gutter-md">
        <h2 className="font-headline text-title-md sm:text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Fresh Vegetables &amp; Catalog
        </h2>
        <div className="flex items-center gap-2">
          {onAddCustomItem && (
            <button
              type="button"
              onClick={() => {
                if (!customName && searchQuery.trim()) setCustomName(searchQuery.trim());
                setShowCustomForm((v) => !v);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sunrise-orange/15 text-sunrise-orange font-label text-[11px] sm:text-label-sm font-semibold hover:bg-sunrise-orange/25 transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                {showCustomForm ? 'close' : 'add_circle'}
              </span>
              <span>{showCustomForm ? 'Close' : 'Add Custom Item'}</span>
            </button>
          )}
          <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </span>
        </div>
      </div>

      {/* Optional Manual Custom Item Form */}
      {showCustomForm && onAddCustomItem && (
        <form
          onSubmit={handleCustomSubmit}
          className="mb-4 p-3.5 rounded-xl bg-[#FBF3E1]/80 dark:bg-dark-surface-container border border-sunrise-orange/40 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md font-semibold text-light-primary dark:text-dark-primary">
              List mein item nahi hai? Manually add karein:
            </span>
            {customAddedMsg && (
              <span className="font-label text-label-sm font-semibold text-success">
                {customAddedMsg}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Product name (e.g. Paneer, Soyabean, Imli)"
              className="sm:col-span-6 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-high text-body-md focus:outline-none focus:ring-2 focus:ring-sunrise-orange"
            />
            <input
              type="number"
              min="0.25"
              step="0.25"
              value={customWeight}
              onChange={(e) => setCustomWeight(e.target.value)}
              placeholder="Qty"
              aria-label="Custom item quantity"
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-high font-mono text-mono-sm focus:outline-none focus:ring-2 focus:ring-sunrise-orange"
            />
            <select
              value={customUnit}
              onChange={(e) => setCustomUnit(e.target.value)}
              aria-label="Unit"
              className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-high font-label text-label-md"
            >
              <option value="kg">kg</option>
              <option value="pcs">pcs</option>
              <option value="bunch">bunch</option>
              <option value="pkt">pkt</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-2 px-4 py-2 rounded-lg bg-sunrise-orange text-white font-label text-label-md font-bold hover:brightness-95 shadow-xs"
            >
              Add to Cart
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-3 sm:mb-gutter-md -mx-3 px-3 sm:mx-0 sm:px-0">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-label text-label-md border transition-all duration-state-change ${
                active
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary shadow-sm'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {cat.icon}
              </span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="p-6 sm:p-gutter-xl text-center rounded-xl border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container space-y-3">
          <span className="material-symbols-outlined text-[36px] text-light-outline dark:text-dark-outline">
            search_off
          </span>
          <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            No matching items found
          </p>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Agar ye product catalog mein nahi hai, to aap manually apne order mein add kar sakte hain.
          </p>
          {onAddCustomItem && (
            <button
              type="button"
              onClick={() => {
                if (searchQuery.trim()) setCustomName(searchQuery.trim());
                setShowCustomForm(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sunrise-orange text-white font-label text-label-md font-bold shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>
                {searchQuery.trim()
                  ? `Add "${searchQuery.trim()}" Manually`
                  : 'Add Custom Item Manually'}
              </span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              cart={cart}
              onUpdateQty={onUpdateQty}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}
