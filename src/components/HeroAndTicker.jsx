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

export default function HeroAndTicker({ selectedZone, products = [] }) {
  const tickerSource = useMemo(() => {
    const sourceList = products.length > 0 ? products : PRODUCTS;
    const bySlug = new Map(sourceList.map((p) => [p.slug, p]));
    const formatTickerRate = (slug, fallback) => {
      const p = bySlug.get(slug);
      if (!p) return fallback;
      const min = Number(p.minPrice) || Number(p.sellingPrice) || 0;
      const max = Number(p.maxPrice) || Number(p.sellingPrice) || 0;
      if (max > min && min > 0) return `₹${min}–₹${max}/kg`;
      if (max > 0) return `₹${max}/kg`;
      return fallback;
    };
    return MANDI_TICKER.map((entry) => {
      const slugMap = {
        'Potato (आलू)': 'potato',
        'Red Onion (प्याज)': 'red-onion',
        'Tomato (टमाटर)': 'tomato',
        'Green Chilli (हरी मिर्च)': 'green-chilli',
        'Coriander (हरा धनिया)': 'coriander',
        'Button Mushroom (बटन मशरूम)': 'button-mushroom',
        'Garlic (लहसुन)': 'garlic',
      };
      const slug = slugMap[entry.item];
      return slug ? { ...entry, price: formatTickerRate(slug, entry.price) } : entry;
    });
  }, [products]);

  const tickerItems = [...tickerSource, ...tickerSource];
  const todayLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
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
            <span>TODAY&apos;S RATES ({todayLabel})</span>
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
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-3 sm:py-5">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B361E] via-[#0E3F24] to-[#155732] text-white shadow-lg px-4 py-4 sm:px-8 sm:py-6 lg:px-10 lg:py-7"
          >
            {/* Subtle decorative concentric rings on right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 sm:-right-8 top-1/2 -translate-y-1/2 w-52 h-52 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-full bg-white/[0.04]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 sm:right-4 top-1/2 -translate-y-1/2 w-40 h-40 sm:w-64 sm:h-64 lg:w-72 lg:h-72 rounded-full bg-white/[0.04]"
            />

            {/* Desktop Prev / Next Arrows */}
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 text-white items-center justify-center transition-colors backdrop-blur-xs"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
              className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 text-white items-center justify-center transition-colors backdrop-blur-xs"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>

            <div className="relative z-10 flex items-center justify-between gap-3 sm:gap-8 lg:px-4">
              {/* Left Copy & CTA */}
              <div className="min-w-0 flex-1 max-w-xl">
                <div className="inline-flex items-center gap-1.5 font-label text-[10px] sm:text-label-sm tracking-wider uppercase text-white/90 mb-1.5 sm:mb-2">
                  <span className="w-2 h-2 rounded-full bg-[#FBB040] shrink-0" />
                  <span>{slide.eyebrow}</span>
                </div>

                <h1 className="font-display text-[21px] leading-[1.12] sm:text-[34px] lg:text-[42px] font-bold tracking-tight">
                  <span className="block text-white">{slide.titleLine1}</span>
                  <span className="block text-[#F6C15A]">{slide.titleLine2}</span>
                </h1>

                <p className="mt-1.5 sm:mt-2.5 text-[11px] sm:text-body-md lg:text-body-lg text-white/85 max-w-md leading-snug">
                  {slide.subtitle}
                </p>

                <div className="mt-3 sm:mt-5 flex flex-wrap items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-lg bg-[#FBB040] hover:bg-[#f5a623] text-[#1F1B11] font-label text-[12px] sm:text-label-lg font-bold shadow-sm active:scale-[0.98] transition-all"
                  >
                    <span>{slide.cta}</span>
                    <span aria-hidden="true">→</span>
                  </button>

                  {/* Integrated Trust Badges on Desktop */}
                  <div className="hidden md:flex items-center gap-2 text-[11px] font-label text-white/90">
                    <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                      {selectedZone.slot}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                      {selectedZone.hub}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
                      GST Invoice
                    </span>
                  </div>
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

              {/* Right Circular Studio Vegetable Showcase (seamless mix-blend-multiply on pure white) */}
              <div className="shrink-0 relative flex items-center justify-center">
                <div className="w-28 h-28 sm:w-48 sm:h-48 lg:w-60 lg:h-60 rounded-full bg-white shadow-xl p-2 sm:p-4 flex items-center justify-center relative overflow-hidden">
                  {slideProducts[0]?.image && (
                    <img
                      src={slideProducts[0].image}
                      alt={slideProducts[0].name}
                      className="w-[58%] h-[58%] object-contain mix-blend-multiply absolute top-2 sm:top-3 right-2 sm:right-4"
                    />
                  )}
                  {slideProducts[1]?.image && (
                    <img
                      src={slideProducts[1].image}
                      alt={slideProducts[1].name}
                      className="w-[48%] h-[48%] object-contain mix-blend-multiply absolute bottom-2 sm:bottom-3 left-2 sm:left-4"
                    />
                  )}
                  {slideProducts[2]?.image && (
                    <img
                      src={slideProducts[2].image}
                      alt={slideProducts[2].name}
                      className="w-[42%] h-[42%] object-contain mix-blend-multiply absolute bottom-2 sm:bottom-4 right-2 sm:right-4"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Slim Zone Strip on Mobile Only (already integrated inside card on desktop) */}
          <div className="md:hidden mt-2 flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/60 text-[10px] font-label">
              <span className="material-symbols-outlined text-[13px] text-sunrise-orange" aria-hidden="true">
                local_shipping
              </span>
              {selectedZone.slot}
            </span>
            <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/60 text-[10px] font-label">
              <span className="material-symbols-outlined text-[13px] text-success" aria-hidden="true">
                verified
              </span>
              {selectedZone.hub}
            </span>
            <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/60 text-[10px] font-label">
              <span className="material-symbols-outlined text-[13px] text-light-primary" aria-hidden="true">
                receipt_long
              </span>
              GST Invoice
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
