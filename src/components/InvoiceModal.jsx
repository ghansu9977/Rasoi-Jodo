import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatPackSize } from '../data/catalog';

function computeItemAmount(item) {
  const rate = Number(item.ratePerKg) || 0;
  const weight = (Number(item.packSize) || 0) * (Number(item.qty) || 0);
  return Math.round(rate * weight);
}

function formatINR(num) {
  return `₹${Number(num || 0).toLocaleString('en-IN')}`;
}

function formatRs(num) {
  return `Rs. ${Number(num || 0).toLocaleString('en-IN')}`;
}

function numberToIndianWords(amount) {
  const num = Math.round(Number(amount) || 0);
  if (num === 0) return 'Zero Rupees Only';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seven', 'Eighty', 'Ninety'];
  // fix 70 typo
  tens[7] = 'Seventy';

  const twoDigits = (n) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`);
  const threeDigits = (n) => {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return `${h ? ones[h] + ' Hundred' : ''}${h && rem ? ' ' : ''}${rem ? twoDigits(rem) : ''}`;
  };

  let n = num;
  const parts = [];
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (n) parts.push(threeDigits(n));
  return `Rupees ${parts.join(' ')} Only`;
}

async function loadLogoDataUrl() {
  try {
    const res = await fetch('/rasoi-jodo-logo.jpg');
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function buildPdfDocument(order, totalAmount, packedAmount, packedCount) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const logoDataUrl = await loadLogoDataUrl();

  // Header Banner + Gold Accent Stripe
  doc.setFillColor(14, 63, 36); // #0E3F24
  doc.rect(0, 0, pageWidth, 92, 'F');
  doc.setFillColor(246, 193, 90); // #F6C15A gold accent stripe
  doc.rect(0, 92, pageWidth, 4, 'F');

  let textStartX = 36;
  if (logoDataUrl) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(36, 18, 56, 56, 8, 8, 'F');
    doc.addImage(logoDataUrl, 'JPEG', 39, 21, 50, 50);
    textStartX = 104;
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('RASOI JODO', textStartX, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(235, 240, 235);
  doc.text('Mandi Se Seedha Aapki Rasoi Tak. | B2B Wholesale Supply', textStartX, 55);
  doc.text('Dispatch Hub: Choithram Sabzi Mandi, Indore (M.P.)', textStartX, 69);

  doc.setTextColor(246, 193, 90); // #F6C15A
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('TAX / MANDI INVOICE', pageWidth - 36, 36, { align: 'right' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Invoice No: INV-${order.id}`, pageWidth - 36, 53, { align: 'right' });
  doc.text(`Date: ${order.createdAtLabel}`, pageWidth - 36, 68, { align: 'right' });

  // Billed To & Delivery Info Box
  doc.setFillColor(251, 243, 225); // #FBF3E1
  doc.roundedRect(36, 110, pageWidth - 72, 76, 6, 6, 'F');

  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('BILLED TO (KITCHEN / VENDOR)', 48, 127);
  doc.text('DELIVERY DETAILS', pageWidth - 48, 127, { align: 'right' });

  doc.setTextColor(31, 27, 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(String(order.kitchenName || 'Vendor'), 48, 144);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Phone: ${order.phone || '-'}`, 48, 159);
  if (order.gstin) {
    doc.text(`GSTIN: ${order.gstin}`, 48, 173);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(String(order.location || 'Indore, MP'), pageWidth - 48, 144, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Slot: ${order.slot || 'Morning Delivery'}`, pageWidth - 48, 159, { align: 'right' });
  doc.setTextColor(14, 63, 36);
  doc.setFont('helvetica', 'bold');
  doc.text(`Order ID: ${order.id}  |  Status: ${order.status}`, pageWidth - 48, 173, { align: 'right' });

  // Itemized Table
  const tableRows = order.items.map((item, idx) => {
    const wt = Number((item.packSize * item.qty).toFixed(2));
    const rate = Number(item.ratePerKg) || 0;
    const amt = computeItemAmount(item);
    return [
      String(idx + 1),
      String(item.name || ''),
      `${formatPackSize(item.packSize, item.unit)} x ${item.qty}`,
      `${wt} ${item.unit}`,
      `Rs. ${rate}`,
      item.packed ? 'Done' : 'Pending',
      formatRs(amt),
    ];
  });

  autoTable(doc, {
    startY: 200,
    margin: { left: 36, right: 36 },
    head: [['#', 'Item', 'Pack x Qty', 'Weight', 'Rate/kg', 'Status', 'Amount']],
    body: tableRows,
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 6,
      textColor: [31, 27, 17],
    },
    headStyles: {
      fillColor: [14, 63, 36],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [250, 248, 243],
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 26 },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'center' },
      6: { halign: 'right', fontStyle: 'bold' },
    },
  });

  const finalY = (doc.lastAutoTable?.finalY || 240) + 18;
  const pendingAmount = Math.max(0, totalAmount - packedAmount);
  const amountWords = numberToIndianWords(totalAmount);

  // Summary & Amount in Words
  doc.setTextColor(75, 85, 99);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Total Items: ${order.items.length}   |   Total Weight: ${order.totalWeightKg} kg`, 36, finalY + 12);
  doc.text(`Packed / Done: ${packedCount}/${order.items.length} (${formatRs(packedAmount)})   |   Pending: ${formatRs(pendingAmount)}`, 36, finalY + 27);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(14, 63, 36);
  doc.text(`In Words: ${amountWords}`, 36, finalY + 44, { maxWidth: pageWidth - 265 });

  if (order.notes) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(146, 64, 14);
    doc.text(`Note: ${order.notes}`, 36, finalY + 60, { maxWidth: pageWidth - 265 });
  }

  // Verified Dispatch Stamp Badge
  doc.setDrawColor(23, 109, 20);
  doc.setLineWidth(1.2);
  doc.roundedRect(36, finalY + 72, 138, 22, 4, 4, 'S');
  doc.setTextColor(23, 109, 20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('RASOI JODO · MANDI VERIFIED', 105, finalY + 86, { align: 'center' });

  // Grand Total Card
  doc.setFillColor(14, 63, 36);
  doc.roundedRect(pageWidth - 216, finalY, 180, 62, 6, 6, 'F');
  doc.setTextColor(246, 193, 90);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('GRAND TOTAL (INR)', pageWidth - 50, finalY + 19, { align: 'right' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text(formatRs(totalAmount), pageWidth - 50, finalY + 44, { align: 'right' });

  doc.setTextColor(210, 225, 210);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Pay via UPI / Cash / Kitchen Credit', pageWidth - 50, finalY + 56, { align: 'right' });

  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setDrawColor(220, 220, 215);
  doc.line(36, pageHeight - 46, pageWidth - 36, pageHeight - 46);
  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    'Thank you for ordering with Rasoi Jodo · Choithram Sabzi Mandi Direct, Indore · https://rasoijodo.vercel.app',
    pageWidth / 2,
    pageHeight - 28,
    { align: 'center' }
  );

  return doc;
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

  const handleDownloadPdf = async () => {
    const doc = await buildPdfDocument(order, totalAmount, packedAmount, packedItems.length);
    doc.save(`RasoiJodo-Invoice-${order.id}.pdf`);
  };

  const handleSharePdf = async () => {
    const doc = await buildPdfDocument(order, totalAmount, packedAmount, packedItems.length);
    const pdfBlob = doc.output('blob');
    const fileName = `RasoiJodo-Invoice-${order.id}.pdf`;
    const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
    const text = buildInvoiceText(order, totalAmount, packedAmount, packedItems.length);

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
          await navigator.share({
            title: `Rasoi Jodo Invoice ${order.id}`,
            text: `Rasoi Jodo Invoice (${order.id}) - ${formatINR(totalAmount)}`,
            files: [pdfFile],
          });
          return;
        }
        await navigator.share({
          title: `Rasoi Jodo Invoice ${order.id}`,
          text,
        });
        return;
      } catch {
        // user cancelled or share unsupported
      }
    }
    doc.save(fileName);
    handleWhatsAppShare();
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
          <div className="rounded-xl bg-gradient-to-r from-[#0B361E] via-[#0E3F24] to-[#155732] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-4 border-[#F6C15A]">
            <div className="flex items-center gap-3">
              <img
                src="/rasoi-jodo-logo.jpg"
                alt="Rasoi Jodo"
                className="w-14 h-14 rounded-xl object-contain bg-white p-1 shadow-sm shrink-0"
              />
              <div>
                <div className="font-display text-title-lg font-bold text-white">
                  Rasoi Jodo
                </div>
                <div className="font-body text-label-sm text-white/80">
                  Mandi Se Seedha Aapki Rasoi Tak. · Choithram Mandi, Indore
                </div>
              </div>
            </div>
            <div className="sm:text-right">
              <div className="font-label text-[11px] uppercase tracking-wider text-[#F6C15A] font-bold">
                Tax / Mandi Invoice
              </div>
              <div className="font-mono text-mono-sm font-semibold text-white">
                INV-{order.id}
              </div>
              <div className="font-mono text-label-sm text-white/80">
                Order: {order.id} · {order.createdAtLabel}
              </div>
              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[#F6C15A] font-label text-label-sm font-semibold">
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

          {/* Totals & Unique Verified Stamp */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md pt-gutter-sm">
            <div className="space-y-1.5 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <div>
                Total Weight:{' '}
                <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {order.totalWeightKg} kg
                </span>
                <span className="mx-2 opacity-40">·</span>
                Items Done:{' '}
                <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {packedItems.length} / {order.items.length}
                </span>{' '}
                ({formatINR(packedAmount)})
              </div>
              <div className="font-label text-label-sm font-semibold text-light-primary dark:text-dark-primary">
                In Words: {numberToIndianWords(totalAmount)}
              </div>
              {order.notes && (
                <div className="text-amber-800 dark:text-amber-200">Note: {order.notes}</div>
              )}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 font-label text-[11px] font-bold tracking-wide">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                <span>RASOI JODO · MANDI VERIFIED BILL</span>
              </div>
            </div>

            <div className="p-gutter-md rounded-xl bg-gradient-to-br from-[#0B361E] to-[#155732] text-white sm:min-w-[230px] sm:text-right shadow-sm">
              <div className="font-label text-label-sm uppercase text-[#F6C15A] font-bold">
                Grand Total (INR)
              </div>
              <div className="font-display text-headline-md font-bold tabular-nums mt-0.5">
                {formatINR(totalAmount)}
              </div>
              <div className="text-[11px] text-white/75 mt-0.5">
                Pay via UPI / Cash / Kitchen Credit
              </div>
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-gutter-md py-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container-high border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSharePdf}
              className="px-3 py-2 rounded-lg bg-[#176D14] text-white font-label text-label-md inline-flex items-center gap-1.5 hover:opacity-90 shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              <span>Share PDF</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="px-3 py-2 rounded-lg border border-[#176D14]/40 text-[#176D14] dark:text-dark-secondary font-label text-label-md inline-flex items-center gap-1.5 hover:bg-[#176D14]/10"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              className="px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[18px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-3.5 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1.5 hover:opacity-90 shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
