import { PAYMENT_METHODS } from '@shared/lib/paymentConstants.js';
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
  formatOrderCode,
  formatOrderSource,
  formatPaymentMethod,
  formatPercent,
  formatPhone,
} from '@shared/lib';
import {
  getBillableOrderItems,
  getOrderDiscountAmount,
  getOrderFinalAmount,
  getOrderServiceChargeAmount,
  getOrderServiceChargePercent,
  getOrderSubtotalAmount,
  getOrderTaxAmount,
  getOrderTaxPercent,
} from './orderMoney.js';

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => HTML_ESCAPE_MAP[character]);

/**
 * Tạo chuỗi HTML hóa đơn chuyên nghiệp
 * @param {Object} data - { order, table, paidBy, paidAt }
 */
export const generateInvoice = ({ order, table, paidBy, paidAt, settings = {} }) => {
  if (!order) return '';

  // Restaurant settings passed in by caller (pure entity helper)
  const storeName = settings.restaurantName || 'Nhà hàng';
  const storeAddress = settings.restaurantAddress || '';
  const storePhone = settings.restaurantPhone || '';
  const wifiSsid = settings.wifiName || settings.wifiSsid || '';
  const wifiPassword = settings.wifiPassword || '';
  const billTitle = settings.billTitle || 'HÓA ĐƠN THANH TOÁN';
  const billFooterMessage = settings.billFooterMessage || 'CẢM ƠN QUÝ KHÁCH & HẸN GẶP LẠI!';
  const paperWidth = settings.billPaperSize === '58' ? '58mm' : '80mm';

  const items = getBillableOrderItems(order);
  const subtotalAmount = getOrderSubtotalAmount(order);
  const discountAmount = getOrderDiscountAmount(order);
  const serviceChargePercent = getOrderServiceChargePercent(order);
  const serviceChargeAmount = getOrderServiceChargeAmount(order);
  const taxPercent = getOrderTaxPercent(order);
  const taxAmount = getOrderTaxAmount(order);
  const finalAmount = getOrderFinalAmount(order);

  // 1. Phân loại Combo và Món lẻ
  const comboMap = {};
  const normalItems = [];

  items.forEach((it) => {
    if (it.combo) {
      const key = it.combo.id;
      if (!comboMap[key]) {
        comboMap[key] = {
          name: it.itemNameSnapshot || it.combo?.name || 'Combo',
          qty: 0,
          price: it.unitPrice || it.combo.price || 0,
          originalPrice: it.combo.price || 0,
          lineTotal: 0,
        };
      }
      comboMap[key].qty += it.quantity || 1;
      comboMap[key].lineTotal += Number(
        it.lineTotal ?? (it.unitPrice || it.combo.price || 0) * (it.quantity || 1),
      );
    } else {
      normalItems.push(it);
    }
  });

  // 2. Render dòng Combo
  const rowsCombo = Object.values(comboMap)
    .map((c) => {
      return `
      <tr>
        <td style="padding: 10px 0;">
          <div style="font-weight: bold; color: #000;">[COMBO] ${escapeHtml(c.name)}</div>
        </td>
        <td style="text-align: center; padding: 10px 0;">${escapeHtml(formatNumber(c.qty))}</td>
        <td style="text-align: right; padding: 10px 0;">${escapeHtml(formatCurrency(c.price))}</td>
        <td style="text-align: right; padding: 10px 0; font-weight: bold;">${escapeHtml(formatCurrency(c.lineTotal))}</td>
      </tr>
    `;
    })
    .join('');

  // 3. Render dòng Món lẻ (Kèm Options)
  const rowsNormal = normalItems
    .map((it) => {
      const name = it.itemNameSnapshot || it.menuItem?.name || 'Món không tên';
      const price = it.unitPrice || 0;
      const qty = it.quantity || 0;
      const lineTotal = it.lineTotal ?? price * qty;

      // Xử lý Options (Topping/Lựa chọn)
      const optionsHtml = (it.options || it.orderItemOptions || [])
        .map((opt) => {
          const extra =
            opt.extraPrice > 0 ? ` (+${escapeHtml(formatCurrency(opt.extraPrice))})` : '';
          return `<div style="font-size: 11px; color: #4b5563; margin-left: 8px;">• ${escapeHtml(opt.optionName)}: ${escapeHtml(opt.optionValueName)}${extra}</div>`;
        })
        .join('');

      /* Standalone printable HTML keeps inline hexes aligned to QROS canonical tokens (--qros-danger-ink) */
      const noteHtml = it.notes
        ? `<div style="font-size: 11px; color: #9A2E0D; font-style: italic; margin-left: 8px;">* Ghi chú: ${escapeHtml(it.notes)}</div>`
        : '';

      return `
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px dashed #eee;">
          <div style="font-weight: 600; color: #1f2937;">${escapeHtml(name)}</div>
          ${optionsHtml}
          ${noteHtml}
        </td>
        <td style="text-align: center; padding: 10px 0; border-bottom: 1px dashed #eee;">${escapeHtml(formatNumber(qty))}</td>
        <td style="text-align: right; padding: 10px 0; border-bottom: 1px dashed #eee;">${escapeHtml(formatCurrency(price))}</td>
        <td style="text-align: right; padding: 10px 0; border-bottom: 1px dashed #eee; font-weight: bold;">${escapeHtml(formatCurrency(lineTotal))}</td>
      </tr>
    `;
    })
    .join('');

  const timeStr = formatDateTime(paidAt || new Date());
  const rawTableLabel =
    table?.displayName ||
    table?.tableNumber ||
    table?.tableCode ||
    order?.tableDisplayName ||
    order?.tableNumber ||
    order?.table?.displayName ||
    order?.table?.tableNumber ||
    order?.table?.tableCode ||
    '';
  const isTakeaway =
    String(order.orderType || '').toUpperCase() === 'TAKEAWAY' || !String(rawTableLabel).trim();
  const sourceRowHtml = isTakeaway
    ? `<div class="info">Loại đơn: <span class="bold">${escapeHtml(formatOrderSource({ orderType: 'TAKEAWAY' }))}</span></div>`
    : `<div class="info">Bàn: <span class="bold">${escapeHtml(formatOrderSource({ tableDisplayName: rawTableLabel }, { includePrefix: false }))}</span></div>`;
  const paymentMethodLabel = formatPaymentMethod(order.paymentMethod || PAYMENT_METHODS.CASH);

  // Wifi footer section (only if wifi configured)
  const wifiHtml =
    settings.showWifiOnBill !== false && wifiSsid
      ? `<div style="font-size: 11px; margin-top: 5px;">Wifi: ${escapeHtml(wifiSsid)}${wifiPassword ? ` / Pass: ${escapeHtml(wifiPassword)}` : ''}</div>`
      : '';

  // 4. Template HTML hoàn chỉnh
  return `
  <!DOCTYPE html>
  <html lang="vi">
  <head>
    <meta charset="UTF-8">
    <style>
      @page { size: ${paperWidth} auto; margin: 0; }
      body { 
        font-family: 'Courier New', Courier, monospace; 
        width: ${paperWidth}; margin: 0 auto; padding: 5mm;
        color: #000; background: #fff; line-height: 1.4; font-size: 13px;
      }
      .container { width: 100%; }
      .header { text-align: center; margin-bottom: 10px; }
      .store-name { font-size: 20px; font-weight: bold; text-transform: uppercase; margin-bottom: 2px; }
      .info { font-size: 12px; margin-bottom: 2px; }
      .divider { border-top: 1px dashed #000; margin: 8px 0; }
      .bold { font-weight: bold; }
      table { width: 100%; border-collapse: collapse; }
      th { text-align: left; font-size: 11px; border-bottom: 1px solid #000; padding: 5px 0; }
      .footer { text-align: center; margin-top: 15px; font-size: 12px; }
      .qr-placeholder { margin-top: 10px; border: 1px solid #eee; width: 80px; height: 80px; margin: 10px auto; }
      @media print {
        .no-print { display: none; }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <div class="store-name">${escapeHtml(storeName)}</div>
        ${storeAddress ? `<div class="info">Đ/C: ${escapeHtml(storeAddress)}</div>` : ''}
        ${storePhone ? `<div class="info">SĐT: ${escapeHtml(formatPhone(storePhone))}</div>` : ''}
        <div style="font-size: 16px; font-weight: bold; margin-top: 10px;">${escapeHtml(billTitle)}</div>
      </div>

      <div class="info">Mã đơn: <span class="bold">${escapeHtml(formatOrderCode(order, { fallback: '' }))}</span></div>
      ${sourceRowHtml}
      <div class="info">Thời gian: ${escapeHtml(timeStr)}</div>
      <div class="info">Thu ngân: ${escapeHtml(paidBy || 'Hệ thống')}</div>
      <div class="info">Hình thức thanh toán: <span class="bold">${escapeHtml(paymentMethodLabel)}</span></div>

      <div class="divider"></div>

      <table>
        <thead>
          <tr>
            <th style="width: 45%;">Tên món</th>
            <th style="width: 10%; text-align: center;">Số lượng</th>
            <th style="width: 20%; text-align: right;">Đơn giá</th>
            <th style="width: 25%; text-align: right;">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          ${rowsCombo}
          ${rowsNormal}
        </tbody>
      </table>

      <div class="divider"></div>

      <table>
        <tr>
          <td style="padding: 3px 0;">Tổng cộng món:</td>
          <td style="text-align: right;">${escapeHtml(formatCurrency(subtotalAmount))}</td>
        </tr>
        ${
          discountAmount > 0
            ? `
        <tr>
          <td style="padding: 3px 0;">${
            order.voucherCode
              ? `Giảm giá (Khuyến mãi / ${escapeHtml(order.voucherCode)}):`
              : 'Khuyến mãi tự động:'
          }</td>
          <td style="text-align: right;">-${escapeHtml(formatCurrency(discountAmount))}</td>
        </tr>
        `
            : ''
        }
        ${
          serviceChargeAmount > 0
            ? `
        <tr>
          <td style="padding: 3px 0;">Phí dịch vụ${serviceChargePercent > 0 ? ` (${escapeHtml(formatPercent(serviceChargePercent))})` : ''}:</td>
          <td style="text-align: right;">${escapeHtml(formatCurrency(serviceChargeAmount))}</td>
        </tr>
        `
            : ''
        }
        ${
          taxAmount > 0
            ? `
        <tr>
          <td style="padding: 3px 0;">Thuế VAT${taxPercent > 0 ? ` (${escapeHtml(formatPercent(taxPercent))})` : ''}:</td>
          <td style="text-align: right;">${escapeHtml(formatCurrency(taxAmount))}</td>
        </tr>
        `
            : ''
        }
        <tr style="font-size: 16px; font-weight: bold;">
          <td style="padding: 10px 0;">TỔNG THANH TOÁN:</td>
          <td style="text-align: right; padding: 10px 0;">${escapeHtml(formatCurrency(finalAmount))}</td>
        </tr>
      </table>

      <div class="divider"></div>
      
      <div class="footer">
        <div style="font-weight: bold;">${escapeHtml(billFooterMessage)}</div>
        ${wifiHtml}
      </div>
    </div>

    <div class="no-print" style="position: fixed; bottom: 20px; left: 0; right: 0; text-align: center;">
        <!-- Print CTA aligned to QROS canonical --qros-orange; listener attached programmatically -->
        <button id="qros-print-invoice-btn" type="button" style="background: #C4471A; color: white; border: none; padding: 12px 24px; border-radius: 50px; font-weight: bold; cursor: pointer; box-shadow: 0 4px 12px rgba(196, 71, 26, 0.3);">
          🖨️ IN HÓA ĐƠN
        </button>
    </div>
  </body>
  </html>
  `;
};

/**
 * Thực hiện in hóa đơn qua iframe ẩn (không bị chặn popup)
 */
export const printInvoice = (data) => {
  const html = generateInvoice(data);
  if (!html || typeof document === 'undefined') return;

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  iframe.onload = () => {
    try {
      const printWindow = iframe.contentWindow;
      if (printWindow) {
        const printBtn = iframe.contentDocument?.getElementById('qros-print-invoice-btn');
        if (printBtn) {
          printBtn.addEventListener('click', () => printWindow.print());
        }
        printWindow.focus();
        printWindow.print();
      }
    } finally {
      cleanup();
    }
  };

  document.body.appendChild(iframe);
  const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (frameDoc) {
    frameDoc.open();
    frameDoc.write(html);
    frameDoc.close();
  } else {
    cleanup();
  }
};
