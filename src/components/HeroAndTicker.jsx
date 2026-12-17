import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MANDI_TICKER, PRODUCTS } from '../data/catalog';

const HERO_SLIDES = [
  {
    id: 'mandi-fresh',
    eyebrow: 'FRESH FROM THE MANDI',
    titleLine1: 'Mandi se seedha,',
    titleLine2: 'aapki rasoi tak.',
    subtitle: 'Fresh sabziyan, everyday wholesale orders for your kitchen.',
    cta: 'Explore vegetables',
    slugs: ['tomato', 'potato', 'coriander'],
  },
  {
    id: 'indore-dispatch',
    eyebrow: 'CHOITHRAM MANDI DIRECT',
    titleLine1: '5:30 AM Delivery,',
    titleLine2: 'Indore kitchens.',
    subtitle: 'Custom weight orders & wholesale mandi rates with instant GST invoice.',
    cta: 'Order morning stock',
    slugs: ['red-onion', 'green-chilli', 'lemon'],
  },
  {
    id: 'exotic-supply',
    eyebrow: 'CAFE & HOTEL ASSORTMENT',
    titleLine1: 'Exotic & leafy,',
    titleLine2: 'graded daily.',
    subtitle: 'Broccoli, bell peppers, mushrooms & fresh greens — handpicked for chefs.',
    cta: 'Browse full catalog',
    slugs: ['broccoli', 'red-bell-pepper', 'button-mushroom'],
  },
];

export default function HeroAndTicker({ selectedZone }) {
  const tickerItems = [...MANDI_TICKER, ...MANDI_TICKER];
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  const productBySlug = useMemo(() => {
    const map = new Map();
    PRODUCTS.forEach((p) => map.set(p.slug, p));
    return map;
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const diff = touchStartX.current - endX;
      if (Math.abs(diff) > 40) {
        setActiveSlide((prev) =>
          diff > 0
            ? (prev + 1) % HERO_SLIDES.length
            : (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
        );
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  const slide = HERO_SLIDES[activeSlide];
  const slideProducts = slide.slugs.map((slug) => productBySlug.get(slug)).filter(Boolean);

  return (
    <section>
      {/* Live Mandi Rate Ticker */}
      <div className="bg-light-surface-container-highest dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="flex items-center">
          <div className="shrink-0 z-10 bg-light-secondary dark:bg-dark-secondary-container text-light-on-secondary dark:text-dark-on-secondary-container px-3 sm:px-gutter-md py-1.5 font-label text-label-sm sm:text-label-md flex items-center gap-1.5 border-r border-light-outline-variant dark:border-dark-outline-variant">
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              monitoring
            </span>
            <span>TODAY&apos;S MANDI RATES</span>
          </div>
          <div className="overflow-hidden flex-1 py-1.5">
            <div className="animate-ticker gap-gutter-xl px-gutter-md">
              {tickerItems.map((entry, idx) => (
                <div
                  key={`${entry.item}-${idx}`}
                  className="flex items-center gap-2 whitespace-nowrap font-label text-label-sm sm:text-label-md"
                >
                  <span className="text-light-on-surface dark:text-dark-on-surface">
                    {entry.item}
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary font-semibold">
                    {entry.price}
                  </span>
                  <span
                    className={`text-label-sm tabular-nums font-semibold ${
                      entry.trend === 'down'
                        ? 'text-success dark:text-dark-secondary'
                        : entry.trend === 'up'
                        ? 'text-light-error dark:text-dark-error'
                        : 'text-light-outline dark:text-dark-outline'
                    }`}
                  >
                    {entry.change}
                  </span>
                  <span className="text-light-outline-variant dark:text-dark-outline-variant ml-2">
                    |
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Responsive Hero Carousel */}
      <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-3 sm:py-gutter-md">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative overflow-hidden rounded-2xl bg-[#0E3F24] text-white shadow-md px-4 py-4 sm:px-8 sm:py-7 lg:px-10 lg:py-8"
          >
            {/* Subtle decorative concentric ring on right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 sm:-right-6 top-1/2 -translate-y-1/2 w-48 h-48 sm:w-72 sm:h-72 lg:w-88 lg:h-88 rounded-full bg-white/[0.04]"
            />

            <div className="relative z-10 flex items-center justify-between gap-3 sm:gap-6">
              {/* Left Copy & CTA */}
              <div className="min-w-0 flex-1 max-w-xl">
                <div className="inline-flex items-center gap-1.5 font-label text-[10px] sm:text-label-sm tracking-wider uppercase text-white/90 mb-1.5 sm:mb-2">
                  <span className="w-2 h-2 rounded-full bg-[#FBB040] shrink-0" />
                  <span>{slide.eyebrow}</span>
                </div>

                <h1 className="font-display text-[21px] leading-[1.15] sm:text-[34px] lg:text-[42px] font-bold tracking-tight">
                  <span className="block text-white">{slide.titleLine1}</span>
                  <span className="block text-[#F6C15A]">{slide.titleLine2}</span>
                </h1>

                <p className="mt-1.5 sm:mt-2.5 text-[11px] sm:text-body-md lg:text-body-lg text-white/85 max-w-md leading-snug">
                  {slide.subtitle}
                </p>

                <div className="mt-3 sm:mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-[#FBB040] hover:bg-[#f5a623] text-[#1F1B11] font-label text-[12px] sm:text-label-lg font-bold shadow-sm active:scale-[0.98] transition-all"
                  >
                    <span>{slide.cta}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                {/* Carousel Dots */}
                <div className="mt-3.5 sm:mt-5 flex items-center gap-1.5">
                  {HERO_SLIDES.map((s, idx) => {
                    const isActive = idx === activeSlide;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`Go to slide ${idx + 1}`}
                        onClick={() => setActiveSlide(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          isActive ? 'w-6 bg-[#FBB040]' : 'w-2 bg-white/35 hover:bg-white/60'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Right Circular Cream Vegetable Showcase */}
              <div className="shrink-0 relative flex items-center justify-center">
                <div className="w-28 h-28 sm:w-48 sm:h-48 lg:w-60 lg:h-60 rounded-full bg-[#FAF6EC] shadow-inner p-2 sm:p-4 flex items-center justify-center relative overflow-hidden">
                  {slideProducts[0]?.image && (
                    <img
                      src={slideProducts[0].image}
                      alt={slideProducts[0].name}
                      className="w-[56%] h-[56%] object-contain absolute top-2 sm:top-3 right-2 sm:right-4 drop-shadow-sm"
                    />
                  )}
                  {slideProducts[1]?.image && (
                    <img
                      src={slideProducts[1].image}
                      alt={slideProducts[1].name}
                      className="w-[46%] h-[46%] object-contain absolute bottom-2 sm:bottom-3 left-2 sm:left-4 drop-shadow-sm"
                    />
                  )}
                  {slideProducts[2]?.image && (
                    <img
                      src={slideProducts[2].image}
                      alt={slideProducts[2].name}
                      className="w-[40%] h-[40%] object-contain absolute bottom-2 sm:bottom-4 right-2 sm:right-4 drop-shadow-sm"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Slim Zone & Dispatch Strip */}
          <div className="mt-2.5 flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar">
            <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant text-[11px] sm:text-label-sm font-label">
              <span className="material-symbols-outlined text-[15px] text-sunrise-orange" aria-hidden="true">
                local_shipping
              </span>
              <span>{selectedZone.slot}</span>
            </div>
            <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant text-[11px] sm:text-label-sm font-label">
              <span className="material-symbols-outlined text-[15px] text-success dark:text-dark-secondary" aria-hidden="true">
                verified
              </span>
              <span>{selectedZone.hub}</span>
            </div>
            <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant text-[11px] sm:text-label-sm font-label">
              <span className="material-symbols-outlined text-[15px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                receipt_long
              </span>
              <span>GST Invoice</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
