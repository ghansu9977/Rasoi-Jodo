import React, { useState } from 'react';
import { CATEGORIES, CATEGORY_META, formatPackSize } from '../data/catalog';

function ProductCard({ product, cart, onUpdateQty, onSelectProduct }) {
  const [selectedPack, setSelectedPack] = useState(
    product.packSizes?.[0] ?? product.minimumOrderQty ?? 1
  );
  const [imgFailed, setImgFailed] = useState(false);

  const cartKey = `${product.id}__${selectedPack}`;
  const qty = cart[cartKey] || 0;
  const meta = CATEGORY_META[product.category] || { icon: 'eco', accent: '#176D14' };
  const hasPrice = typeof product.sellingPrice === 'number' && product.sellingPrice > 0;
  const packPrice = hasPrice ? Math.round(product.sellingPrice * selectedPack) : null;

  return (
    <article className="flex flex-col justify-between rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-2.5 sm:p-gutter-md hover:border-light-primary dark:hover:border-dark-primary transition-colors duration-state-change shadow-sm">
      <div>
        {/* Image / Fallback + Category (Click to view details) */}
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="w-full text-left flex flex-col sm:flex-row items-stretch sm:items-start gap-2 sm:gap-3 mb-2 sm:mb-3 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
        >
          {!imgFailed && product.image ? (
            <img
              src={product.image}
              alt={product.imageAlt || product.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full aspect-square sm:w-20 sm:h-20 rounded-md object-contain bg-white p-2 sm:p-1 border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shrink-0 group-hover:scale-[1.03] transition-transform"
            />
          ) : (
            <div
              className="w-full aspect-square sm:w-14 sm:h-14 rounded-md flex items-center justify-center text-white shrink-0 shadow-xs"
              style={{ backgroundColor: meta.accent }}
            >
              <span className="material-symbols-outlined text-[28px] sm:text-[24px]" aria-hidden="true">
                {meta.icon}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="font-title text-[14px] sm:text-title-md text-light-on-surface dark:text-dark-on-surface leading-snug line-clamp-2 group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-[12px] sm:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 truncate">
              {product.nameHi}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="inline-block px-1.5 sm:px-2 py-0.5 rounded-sm font-label text-[10px] sm:text-label-sm bg-light-surface-container-high dark:bg-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant capitalize truncate">
                {product.category.replace(/-/g, ' ')}
              </span>
              <span className="hidden sm:inline text-label-sm font-label text-sunrise-orange opacity-0 group-hover:opacity-100 transition-opacity">
                View details →
              </span>
            </div>
          </div>
        </button>

        {/* Pack Size Selector */}
        {product.packSizes && product.packSizes.length > 0 && (
          <div className="mt-1.5 sm:mt-2">
            <span className="hidden sm:block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5">
              Pack Size (Min {formatPackSize(product.minimumOrderQty, product.unit)}):
            </span>
            <div className="flex flex-wrap gap-1 sm:gap-1.5">
              {product.packSizes.map((size) => {
                const isActive = selectedPack === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedPack(size)}
                    className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-sm font-label text-[11px] sm:text-label-sm border transition-colors ${
                      isActive
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high'
                    }`}
                  >
                    {formatPackSize(size, product.unit)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pricing & Add Controls */}
      <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <div className="min-w-0">
          {hasPrice ? (
            <>
              <span className="font-display text-title-md sm:text-title-lg text-light-primary dark:text-dark-primary tabular-nums">
                ₹{packPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] sm:text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1">
                / {formatPackSize(selectedPack, product.unit)}
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1 font-label text-[11px] sm:text-label-md text-light-secondary dark:text-dark-secondary">
              <span className="material-symbols-outlined text-[14px] sm:text-[15px]" aria-hidden="true">
                trending_up
              </span>
              Mandi Live Rate
            </span>
          )}
        </div>

        {qty === 0 ? (
          <button
            type="button"
            onClick={() => onUpdateQty(cartKey, 1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              add
            </span>
            <span>Add</span>
          </button>
        ) : (
          <div className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-start rounded border border-light-primary dark:border-dark-primary overflow-hidden shrink-0">
            <button
              type="button"
              aria-label={`Decrease quantity for ${product.name}`}
              onClick={() => onUpdateQty(cartKey, qty - 1)}
              className="flex-1 sm:flex-initial px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary hover:bg-light-surface-container-high font-bold"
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
              className="flex-1 sm:flex-initial px-3 py-1.5 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 font-bold"
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default function CatalogSection({
  products,
  selectedCategory,
  onSelectCategory,
  cart,
  onUpdateQty,
  onSelectProduct,
}) {
  return (
    <section
      id="catalog"
      className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-gutter-lg sm:py-gutter-xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-md">
        <h2 className="font-headline text-title-lg sm:text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Fresh Vegetables &amp; Kitchen Catalog
        </h2>
        <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {products.length} {products.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-gutter-sm overflow-x-auto pb-3 mb-gutter-md -mx-gutter-md px-gutter-md sm:mx-0 sm:px-0">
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
        <div className="p-gutter-xl text-center rounded-md border border-dashed border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
          <span className="material-symbols-outlined text-[36px] text-light-outline dark:text-dark-outline mb-2">
            search_off
          </span>
          <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            No matching items found
          </p>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Try a different search term or category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-gutter-md">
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
