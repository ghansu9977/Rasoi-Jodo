import React from 'react';
import { MANDI_TICKER } from '../data/catalog';

export default function HeroAndTicker({ selectedZone }) {
  const tickerItems = [...MANDI_TICKER, ...MANDI_TICKER];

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

      {/* Compact Storefront Hero */}
      <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-[1280px] mx-auto px-3 sm:px-gutter-md lg:px-page-margin py-3.5 sm:py-gutter-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-gutter-md">
          <div className="space-y-1 sm:space-y-2 max-w-2xl">
            <h1 className="font-display text-[22px] leading-tight sm:text-headline-lg text-light-primary dark:text-dark-primary">
              Mandi Se Seedha{' '}
              <span className="text-sunrise-orange">Aapki Rasoi Tak.</span>
            </h1>
            <p className="text-[12px] sm:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Fresh graded vegetables &amp; kitchen essentials at wholesale mandi
              rates — delivered by <strong>5:30 AM</strong>.
            </p>
          </div>

          {/* Key Guarantees */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar shrink-0 -mx-3 px-3 sm:mx-0 sm:px-0">
            <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-[11px] sm:text-label-md font-label">
              <span className="material-symbols-outlined text-[16px] sm:text-[18px] text-sunrise-orange" aria-hidden="true">
                local_shipping
              </span>
              <span>{selectedZone.slot}</span>
            </div>
            <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-[11px] sm:text-label-md font-label">
              <span className="material-symbols-outlined text-[16px] sm:text-[18px] text-success dark:text-dark-secondary" aria-hidden="true">
                verified
              </span>
              <span>{selectedZone.hub}</span>
            </div>
            <div className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-[11px] sm:text-label-md font-label">
              <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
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
