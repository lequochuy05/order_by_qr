import { createElement } from 'react';
import { Boxes, PackagePlus, Pencil, SlidersHorizontal } from 'lucide-react';

import { formatCurrency, formatNumber, toNumber } from '@shared/lib';
import StockBadge from './StockBadge.jsx';

const ActionButton = ({ icon, label, onClick, tone }) => {
  const classes =
    tone === 'indigo'
      ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] hover:brightness-110 shadow-xs'
      : 'border border-[var(--qros-line)] bg-[var(--qros-cream)]/75 text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)]';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-extrabold transition-all active:scale-95 ${classes}`}
    >
      {createElement(icon, { size: 15 })} {label}
    </button>
  );
};

const InventoryCard = ({ item, onEdit, onStockIn, onAdjust, isManager = true }) => {
  const ratio =
    item.lowStockThreshold > 0
      ? Math.min(
          100,
          Math.round((toNumber(item.quantityOnHand) / toNumber(item.lowStockThreshold)) * 100),
        )
      : 100;

  return (
    <article
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-[24px] border p-5 transition-all duration-300 hover:-translate-y-1 ${
        item.outOfStock
          ? 'border-[var(--qros-orange)]/45 bg-[var(--qros-orange)]/[0.04] shadow-xs hover:border-[var(--qros-orange)]/70 hover:shadow-md'
          : 'border-[var(--qros-line)] bg-[var(--qros-white)] shadow-[0_6px_18px_rgba(23,72,42,0.06)] hover:border-[var(--qros-forest)]/45 hover:shadow-[0_14px_28px_rgba(23,72,42,0.12)]'
      }`}
    >
      <div className="relative z-10 mb-4 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs transition-transform duration-300 group-hover:scale-110">
            <Boxes size={22} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate [font-family:var(--qros-font-head)] text-xl uppercase tracking-[0.02em] text-[var(--qros-ink)] transition-colors group-hover:text-[var(--qros-forest-ink)] dark:group-hover:text-[var(--qros-lime)]">
              {item.name}
            </h3>
            <p className="text-xs font-bold text-[var(--qros-muted)]">{item.unit}</p>
          </div>
        </div>
        <StockBadge item={item} />
      </div>

      <div className="relative z-10 mb-4">
        <p className="qros-admin-lbl">Tồn hiện tại</p>
        <div className="mt-1 flex items-end gap-2">
          <span
            className={`[font-family:var(--qros-font-head)] text-3xl tracking-wide ${
              item.outOfStock ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-ink)]'
            }`}
          >
            {formatNumber(item.quantityOnHand)}
          </span>
          <span className="pb-1 text-xs font-bold text-[var(--qros-muted)]">{item.unit}</span>
        </div>
      </div>

      <div className="relative z-10 mb-5 flex-grow space-y-2.5 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-3.5">
        {toNumber(item.unitCost) > 0 && (
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--qros-muted)]">Đơn giá nhập</span>
            <span className="font-mono font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              {formatCurrency(item.unitCost)} / {item.unit}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[var(--qros-muted)]">Ngưỡng cảnh báo</span>
          <span className="font-mono font-bold text-[var(--qros-ink)]">
            {formatNumber(item.lowStockThreshold)} {item.unit}
          </span>
        </div>
        <div className="h-2 rounded-full bg-[var(--qros-line)]">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              item.outOfStock
                ? 'bg-[var(--qros-orange)]'
                : item.lowStock
                  ? 'bg-amber-500'
                  : 'bg-[var(--qros-forest)]'
            }`}
            style={{ width: `${item.outOfStock ? 6 : Math.max(8, ratio)}%` }}
          />
        </div>
      </div>

      <div className="relative z-10 mt-auto flex gap-2">
        <ActionButton
          icon={PackagePlus}
          label="Nhập"
          onClick={() => onStockIn(item)}
          tone="indigo"
        />
        <ActionButton
          icon={SlidersHorizontal}
          label="Kiểm kê"
          onClick={() => onAdjust(item)}
          tone="slate"
        />
        {isManager && (
          <button
            type="button"
            title="Sửa"
            onClick={() => onEdit(item)}
            className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-forest)] transition-all hover:border-[var(--qros-forest)] hover:bg-[var(--qros-forest)] hover:text-[var(--qros-lime)] active:scale-95 dark:text-[var(--qros-lime)]"
          >
            <Pencil size={16} />
          </button>
        )}
      </div>
    </article>
  );
};

export default InventoryCard;
