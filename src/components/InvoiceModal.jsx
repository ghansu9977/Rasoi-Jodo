import React, { useState } from 'react';
import { formatPackSize } from '../data/catalog';

function computeItemAmount(item) {
  const rate = Number(item.ratePerKg) || 0;
  const weight = (Number(item.packSize) || 0) * (Number(item.qty) || 0);
  return Math.round(rate * weight);
}

function formatINR(num) {
  return `₹${Number(num || 0).toLocaleString('en-IN')}`;
}

function buildInvoiceText(order, totalAmount, packedAmount, packedCount) {
  const lines = [
    `*RASOI JODO — B2B MANDI INVOICE*`,
    `Order ID: ${order.id}`,
    `Date: ${order.createdAtLabel}`,
    `Kitchen/Vendor: ${order.kitchenName}`,
    `Phone: ${order.phone}`,
    `Location: ${order.location}`,
    `Slot: ${order.slot}`,
  ];
  if (order.gstin) lines.push(`GSTIN: ${order.gstin}`);
  lines.push(`--------------------------------`);
  order.items.forEach((item, idx) => {
    const wt = Number((item.packSize * item.qty).toFixed(2));
    const rate = Number(item.ratePerKg) || 0;
    const amt = computeItemAmount(item);
    const mark = item.packed ? '✅' : '⏳';
    lines.push(
      `${idx + 1}. ${mark} ${item.name} (${wt} ${item.unit}) @ ₹${rate}/${item.unit} = ${formatINR(amt)}`
    );
  });
  lines.push(`--------------------------------`);
  lines.push(`Total Weight: ${order.totalWeightKg} kg`);
  lines.push(`Packed Items: ${packedCount}/${order.items.length} (${formatINR(packedAmount)})`);
  lines.push(`*Grand Total: ${formatINR(totalAmount)}*`);
  lines.push(`_Mandi Se Seedha Aapki Rasoi Tak._`);
  return lines.join('\n');
}

function buildDownloadHtml(order, totalAmount, packedAmount, packedCount) {
  const rowsHtml = order.items
    .map((item, idx) => {
      const wt = Number((item.packSize * item.qty).toFixed(2));
      const rate = Number(item.ratePerKg) || 0;
      const amt = computeItemAmount(item);
      return `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:center;">${idx + 1}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;">
            <strong>${item.name}</strong>
            <div style="font-size:12px;color:#6b7280;">${item.nameHi || ''}</div>
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">${formatPackSize(item.packSize, item.unit)} × ${item.qty}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">${wt} ${item.unit}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">₹${rate}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:center;">
            <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;background:${item.packed ? '#dcfce7' : '#fef3c7'};color:${item.packed ? '#166534' : '#92400e'};">
              ${item.packed ? 'Done' : 'Pending'}
            </span>
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">${formatINR(amt)}</td>
        </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Rasoi Jodo Invoice - ${order.id}</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;background:#fff8ef;color:#1f1b11;margin:0;padding:24px;">
  <div style="max-width:760px;margin:0 auto;background:#ffffff;border:1px solid #d1d5db;border-radius:12px;padding:28px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #00320e;padding-bottom:16px;margin-bottom:20px;">
      <div>
        <h1 style="margin:0;color:#00320e;font-size:24px;">Rasoi Jodo</h1>
        <p style="margin:4px 0 0;color:#41493f;font-size:12px;">Mandi Se Seedha Aapki Rasoi Tak. · B2B Wholesale Supply</p>
      </div>
      <div style="text-align:right;">
        <div style="font-size:18px;font-weight:700;color:#00320e;">INVOICE</div>
        <div style="font-family:monospace;font-size:13px;color:#374151;margin-top:4px;">${order.id}</div>
        <div style="font-size:12px;color:#6b7280;">${order.createdAtLabel}</div>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px;background:#fbf3e1;padding:14px 16px;border-radius:8px;margin-bottom:20px;">
      <div>
        <div style="font-size:11px;text-transform:uppercase;color:#6b7280;font-weight:700;">Billed To (Kitchen / Vendor)</div>
        <div style="font-size:16px;font-weight:700;margin-top:4px;">${order.kitchenName}</div>
        <div style="font-size:13px;color:#374151;margin-top:2px;">Phone: ${order.phone}</div>
        ${order.gstin ? `<div style="font-size:12px;font-family:monospace;color:#374151;margin-top:2px;">GSTIN: ${order.gstin}</div>` : ''}
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;text-transform:uppercase;color:#6b7280;font-weight:700;">Delivery Details</div>
        <div style="font-size:13px;font-weight:600;margin-top:4px;">${order.location}</div>
        <div style="font-size:12px;color:#374151;margin-top:2px;">${order.slot}</div>
        <div style="font-size:12px;color:#00320e;font-weight:700;margin-top:4px;">Status: ${order.status}</div>
      </div>
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead>
        <tr style="background:#00320e;color:#ffffff;">
          <th style="padding:10px 8px;text-align:center;">#</th>
          <th style="padding:10px 8px;text-align:left;">Item</th>
          <th style="padding:10px 8px;text-align:right;">Pack × Qty</th>
          <th style="padding:10px 8px;text-align:right;">Weight</th>
          <th style="padding:10px 8px;text-align:right;">Rate/kg</th>
          <th style="padding:10px 8px;text-align:center;">Packed</th>
          <th style="padding:10px 8px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:20px;padding-top:16px;border-top:2px solid #e5e7eb;">
      <div style="font-size:12px;color:#4b5563;">
        <div>Total Weight: <strong>${order.totalWeightKg} kg</strong></div>
        <div>Items Packed: <strong>${packedCount} / ${order.items.length}</strong> (${formatINR(packedAmount)})</div>
        ${order.notes ? `<div style="margin-top:6px;">Note: ${order.notes}</div>` : ''}
      </div>
      <div style="text-align:right;">
        <div style="font-size:12px;color:#6b7280;">Grand Total</div>
        <div style="font-size:24px;font-weight:700;color:#00320e;">${formatINR(totalAmount)}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export default function InvoiceModal({ order, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const totalAmount = order.items.reduce((sum, it) => sum + computeItemAmount(it), 0);
  const packedItems = order.items.filter((it) => it.packed);
  const packedAmount = packedItems.reduce((sum, it) => sum + computeItemAmount(it), 0);

  const handleCopyText = async () => {
    const text = buildInvoiceText(order, totalAmount, packedAmount, packedItems.length);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleWhatsAppShare = () => {
    const text = buildInvoiceText(order, totalAmount, packedAmount, packedItems.length);
    const cleanPhone = String(order.phone || '').replace(/\D/g, '');
    const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const url = waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    const text = buildInvoiceText(order, totalAmount, packedAmount, packedItems.length);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Rasoi Jodo Invoice ${order.id}`,
          text,
        });
      } catch {
        // user cancelled
      }
    } else {
      handleWhatsAppShare();
    }
  };

  const handleDownloadHtml = () => {
    const html = buildDownloadHtml(order, totalAmount, packedAmount, packedItems.length);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RasoiJodo-Invoice-${order.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    const html = buildDownloadHtml(order, totalAmount, packedAmount, packedItems.length);
    const win = window.open('', '_blank', 'width=840,height=900');
    if (!win) {
      window.print();
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 250);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-sm sm:p-gutter-md bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice for ${order.kitchenName}`}
    >
      <div className="w-full max-w-[780px] max-h-[92vh] flex flex-col bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-xl shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px]">receipt_long</span>
            <div>
              <h2 className="font-title text-title-md">B2B Mandi Invoice · {order.id}</h2>
              <p className="font-label text-label-sm opacity-80">{order.kitchenName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors"
            aria-label="Close invoice"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Scrollable Invoice Sheet */}
        <div className="flex-1 overflow-y-auto p-gutter-md sm:p-gutter-lg space-y-gutter-md">
          {/* Brand & Invoice Meta */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <img
                src="/rasoi-jodo-logo.jpg"
                alt="Rasoi Jodo"
                className="w-11 h-11 rounded object-cover border border-light-outline-variant dark:border-dark-outline-variant"
              />
              <div>
                <div className="font-display text-title-lg font-bold text-light-primary dark:text-dark-primary">
                  Rasoi Jodo
                </div>
                <div className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Mandi Se Seedha Aapki Rasoi Tak. · Wholesale Supply
                </div>
              </div>
            </div>
            <div className="sm:text-right">
              <div className="font-mono text-mono-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                {order.id}
              </div>
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {order.createdAtLabel}
              </div>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                {order.status}
              </span>
            </div>
          </div>

          {/* Vendor & Delivery Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <div className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Billed To (Kitchen / Vendor)
              </div>
              <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-1">
                {order.kitchenName}
              </div>
              <div className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Phone: {order.phone}
              </div>
              {order.gstin && (
                <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  GSTIN: {order.gstin}
                </div>
              )}
            </div>
            <div className="sm:text-right">
              <div className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Delivery Slot &amp; Area
              </div>
              <div className="font-body text-body-md font-medium text-light-on-surface dark:text-dark-on-surface mt-1">
                {order.location}
              </div>
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {order.slot}
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto border border-light-outline-variant dark:border-dark-outline-variant rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container dark:bg-dark-surface-container-highest text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3 text-right">Pack × Qty</th>
                  <th className="py-2.5 px-3 text-right">Weight</th>
                  <th className="py-2.5 px-3 text-right">Rate/kg</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant font-body text-body-md">
                {order.items.map((item, idx) => {
                  const wt = Number((item.packSize * item.qty).toFixed(2));
                  const rate = Number(item.ratePerKg) || 0;
                  const amt = computeItemAmount(item);
                  return (
                    <tr key={`${item.productId}-${item.packSize}-${idx}`}>
                      <td className="py-2.5 px-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-light-on-surface dark:text-dark-on-surface">
                          {item.name}
                        </div>
                        {item.nameHi && (
                          <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {item.nameHi}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {formatPackSize(item.packSize, item.unit)} × {item.qty}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-mono-sm whitespace-nowrap">
                        {wt} {item.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-mono-sm whitespace-nowrap">
                        ₹{rate}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full font-label text-label-sm ${
                            item.packed
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
                          }`}
                        >
                          {item.packed ? 'Done' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                        {formatINR(amt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md pt-gutter-sm">
            <div className="space-y-1 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <div>
                Total Weight:{' '}
                <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {order.totalWeightKg} kg
                </span>
              </div>
              <div>
                Items Done:{' '}
                <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {packedItems.length} / {order.items.length}
                </span>{' '}
                ({formatINR(packedAmount)})
              </div>
              {order.notes && (
                <div className="text-amber-800 dark:text-amber-200">Note: {order.notes}</div>
              )}
            </div>

            <div className="p-gutter-md rounded-lg bg-light-primary text-light-on-primary sm:min-w-[220px] sm:text-right">
              <div className="font-label text-label-sm uppercase opacity-80">Grand Total</div>
              <div className="font-display text-headline-md font-bold tabular-nums">
                {formatINR(totalAmount)}
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container-high border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="px-3 py-2 rounded bg-[#176D14] text-white font-label text-label-md inline-flex items-center gap-1.5 hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              WhatsApp Share
            </button>
            {typeof navigator !== 'undefined' && navigator.share && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]">ios_share</span>
                Share
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyText}
              className="px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[18px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="px-3 py-2 rounded border border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-primary/5"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Download
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1.5 hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              Print / PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
