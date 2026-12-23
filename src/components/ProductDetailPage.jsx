import React, { useEffect, useRef, useState } from 'react';
import { CATEGORY_META, PRODUCTS, formatPackSize } from '../data/catalog';

export default function ProductDetailPage({
  product,
  onBack,
  onSelectProduct,
  cart,
  onUpdateQty,
  onOpenCart,
  selectedZone,
}) {
  const [selectedPack, setSelectedPack] = useState(
    product.packSizes?.[0] ?? product.minimumOrderQty ?? 1
  );
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customWeight, setCustomWeight] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  // Flipkart-style hover zoom state
  const [isHovering, setIsHovering] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [mobileZoomed, setMobileZoomed] = useState(false);
  const imgBoxRef = useRef(null);

  useEffect(() => {
    setSelectedPack(product.packSizes?.[0] ?? product.minimumOrderQty ?? 1);
    setIsCustomMode(false);
    setCustomWeight('');
    setImgFailed(false);
    setIsHovering(false);
    setMobileZoomed(false);
    document.title = `${product.name} (${product.nameHi}) — Wholesale Rate | Rasoi Jodo Indore`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      document.title = 'Rasoi Jodo (Rasoijodo) — Wholesale Sabzi Mandi Indore | B2B Fresh Vegetables';
    };
  }, [product]);

  const parsedCustom = parseFloat(customWeight);
  const activePack =
    isCustomMode && Number.isFinite(parsedCustom) && parsedCustom > 0
      ? Number(parsedCustom.toFixed(2))
      : selectedPack;

  const meta = CATEGORY_META[product.category] || { icon: 'eco', accent: '#176D14' };
  const cartKey = `${product.id}__${activePack}`;
  const qty = cart[cartKey] || 0;
  const hasPrice = typeof product.sellingPrice === 'number' && product.sellingPrice > 0;
  const minUnit = Number(product.minPrice) || product.sellingPrice || 0;
  const maxUnit = Number(product.maxPrice) || product.sellingPrice || 0;
  const hasRange = hasPrice && maxUnit > minUnit;
  const packPrice = hasPrice ? Math.round(product.sellingPrice * activePack) : null;
  const minPackPrice = hasPrice ? Math.round(minUnit * activePack) : null;
  const maxPackPrice = hasPrice ? Math.round(maxUnit * activePack) : null;

  const relatedProducts = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const handleMouseMove = (e) => {
    if (!imgBoxRef.current) return;
    const rect = imgBoxRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomPos({ x, y });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-gutter-md sm:py-gutter-lg space-y-gutter-xl">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center gap-2 text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>All Products</span>
        </button>
        <span>/</span>
        <span className="capitalize">{product.category.replace(/-/g, ' ')}</span>
        <span>/</span>
        <span className="text-light-primary dark:text-dark-primary font-semibold truncate">
          {product.name}
        </span>
      </div>

      {/* Main 2-Column Product Layout */}
      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left: Image Showcase + Flipkart Hover Zoom */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div
            ref={imgBoxRef}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onMouseMove={handleMouseMove}
            onClick={() => {
              if (!imgFailed && product.image) {
                setMobileZoomed((z) => !z);
              }
            }}
            className="relative w-full h-[300px] sm:h-[400px] rounded-md bg-white border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex items-center justify-center cursor-crosshair select-none shadow-sm"
          >
            {!imgFailed && product.image ? (
              <>
                <img
                  src={product.image}
                  alt={product.imageAlt || product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className={`w-full h-full object-contain p-4 transition-transform duration-200 ease-out ${
                    mobileZoomed ? 'scale-150 lg:scale-100' : 'scale-100'
                  }`}
                  style={
                    mobileZoomed
                      ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                      : undefined
                  }
                />

                {/* Desktop Cursor Lens */}
                {isHovering && (
                  <div
                    className="hidden lg:block pointer-events-none absolute w-32 h-32 rounded border-2 border-sunrise-orange/80 bg-sunrise-orange/10 shadow-sm"
                    style={{
                      left: `calc(${zoomPos.x}% - 64px)`,
                      top: `calc(${zoomPos.y}% - 64px)`,
                    }}
                  />
                )}

                {/* Zoom Hint Badge */}
                <div className="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/65 text-white font-label text-label-sm flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {mobileZoomed ? 'zoom_out' : 'zoom_in'}
                  </span>
                  <span className="hidden lg:inline">Hover to zoom</span>
                  <span className="lg:hidden">{mobileZoomed ? 'Tap to zoom out' : 'Tap to zoom'}</span>
                </div>
              </>
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-white"
                style={{ backgroundColor: meta.accent }}
              >
                <span className="material-symbols-outlined text-[80px]" aria-hidden="true">
                  {meta.icon}
                </span>
              </div>
            )}
          </div>

          {/* Quick Action Buttons under Image */}
          <div className="flex items-center gap-3">
            {qty === 0 ? (
              <button
                type="button"
                onClick={() => onUpdateQty(cartKey, 1)}
                className="flex-1 py-3 px-4 rounded bg-sunrise-orange text-white font-label text-label-lg hover:brightness-95 transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  add_shopping_cart
                </span>
                <span>Add {formatPackSize(selectedPack, product.unit)} to Order</span>
              </button>
            ) : (
              <>
                <div className="flex-1 flex items-center justify-between rounded border border-light-primary dark:border-dark-primary bg-light-surface-container-lowest dark:bg-dark-surface-container overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(cartKey, qty - 1)}
                    className="px-5 py-3 bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary font-bold text-lg"
                  >
                    −
                  </button>
                  <span className="font-mono text-title-md tabular-nums">
                    {qty} × {formatPackSize(selectedPack, product.unit)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(cartKey, qty + 1)}
                    className="px-5 py-3 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-bold text-lg"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="py-3 px-5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 shrink-0"
                >
                  View Cart
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right: Product Details + Flipkart Zoomed Preview Overlay */}
        <div className="lg:col-span-7 relative">
          {/* Flipkart-style Magnified Zoom Window (Desktop Hover) */}
          {isHovering && !imgFailed && product.image && (
            <div
              className="hidden lg:block absolute inset-0 z-20 rounded-md bg-white border-2 border-light-outline-variant shadow-2xl overflow-hidden pointer-events-none"
              style={{
                backgroundImage: `url(${product.image})`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: '240%',
                backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
              }}
            >
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-light-primary/85 text-white font-label text-label-sm">
                2.4× Zoom Preview
              </div>
            </div>
          )}

          {/* Product Info Card */}
          <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg space-y-gutter-md">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full font-label text-label-sm bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container capitalize">
                  {product.category.replace(/-/g, ' ')}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm bg-light-surface-container-high dark:bg-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="material-symbols-outlined text-[14px] text-success dark:text-dark-secondary">
                    verified
                  </span>
                  Mandi Fresh Graded
                </span>
              </div>

              <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg text-light-primary dark:text-dark-primary">
                {product.name}
              </h1>
              <p className="text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                {product.nameHi}
              </p>
            </div>

            {/* Price Block */}
            <div className="py-3 border-y border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              {hasPrice ? (
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
                    {hasRange
                      ? `₹${minPackPrice.toLocaleString('en-IN')}–₹${maxPackPrice.toLocaleString('en-IN')}`
                      : `₹${packPrice.toLocaleString('en-IN')}`}
                  </span>
                  <span className="text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    / {formatPackSize(activePack, product.unit)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 font-label text-title-md text-light-secondary dark:text-dark-secondary">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    trending_up
                  </span>
                  <span>Mandi Live Rate (Today)</span>
                </div>
              )}
              <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                Minimum order: <strong>{formatPackSize(product.minimumOrderQty, product.unit)}</strong> ·
                Wholesale kitchen grade
              </p>
            </div>

            {/* Pack Size + Custom Weight Selector */}
            <div>
              <span className="block font-label text-label-lg text-light-on-surface dark:text-dark-on-surface mb-2">
                Choose Weight / Pack Size
              </span>
              <div className="flex flex-wrap gap-2">
                {(product.packSizes || []).map((size) => {
                  const isActive = !isCustomMode && selectedPack === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setIsCustomMode(false);
                        setSelectedPack(size);
                      }}
                      className={`px-4 py-2 rounded font-label text-label-md border transition-colors ${
                        isActive
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary shadow-xs'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high'
                      }`}
                    >
                      {formatPackSize(size, product.unit)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setIsCustomMode(true)}
                  className={`px-4 py-2 rounded font-label text-label-md border transition-colors ${
                    isCustomMode
                      ? 'bg-sunrise-orange/15 text-sunrise-orange border-sunrise-orange font-semibold'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border-dashed border-light-outline-variant dark:border-dark-outline-variant hover:border-sunrise-orange'
                  }`}
                >
                  Custom Weight
                </button>
              </div>

              {isCustomMode && (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="number"
                    min="0.25"
                    step="0.25"
                    value={customWeight}
                    onChange={(e) => setCustomWeight(e.target.value)}
                    placeholder="Enter weight (e.g. 22)"
                    aria-label={`Custom weight in ${product.unit}`}
                    className="w-44 px-3 py-2 rounded border border-sunrise-orange/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-high font-mono text-mono-sm focus:outline-none focus:ring-2 focus:ring-sunrise-orange"
                  />
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {product.unit}
                  </span>
                </div>
              )}
            </div>

            {/* Delivery & Quality Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[20px] text-sunrise-orange shrink-0">
                  local_shipping
                </span>
                <div className="text-body-md">
                  <div className="font-semibold">Morning Slot</div>
                  <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-label-md">
                    {selectedZone.slot}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container-high flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[20px] text-success dark:text-dark-secondary shrink-0">
                  warehouse
                </span>
                <div className="text-body-md">
                  <div className="font-semibold">Dispatch Hub</div>
                  <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-label-md">
                    {selectedZone.hub}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pt-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-headline text-title-lg sm:text-headline-md text-light-on-surface dark:text-dark-on-surface mb-gutter-md">
            More in {product.category.replace(/-/g, ' ')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
            {relatedProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                className="text-left p-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-2"
              >
                <img
                  src={item.image}
                  alt={item.imageAlt || item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-28 object-contain bg-white rounded p-1"
                />
                <div>
                  <div className="font-title text-title-md leading-snug truncate">
                    {item.name}
                  </div>
                  <div className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.nameHi}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
