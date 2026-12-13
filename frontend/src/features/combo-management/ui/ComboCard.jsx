import { useMemo, useState } from 'react';
import { Copy, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, formatNumber } from '@shared/lib';

const parseServingInfo = (combo) => {
  const text = `${combo?.name || ''} ${combo?.description || ''}`;
  const match = text.match(/(\d+)\s*người/i);
  if (match) {
    const count = Number(match[1]);
    return { count, label: `${count}` };
  }
  const lower = text.toLowerCase();
  if (lower.includes('cặp đôi') || lower.includes('hai người')) return { count: 2, label: '2' };
  if (lower.includes('gia đình') || lower.includes('cả nhà')) return { count: 4, label: '4' };
  if (lower.includes('đại tiệc') || lower.includes('nhậu') || lower.includes('nhóm bạn')) {
    return { count: 6, label: '6' };
  }
  const totalQty = (combo?.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const estimated = totalQty >= 7 ? 6 : totalQty >= 4 ? 4 : 2;
  return { count: estimated, label: `${estimated}` };
};

const stripServingFromTitle = (name = '') =>
  String(name)
    .replace(/\s*\(\s*\d+\s*người\s*\)\s*/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

const getServingBadgeTone = (count, isActive) => {
  if (!isActive) return 'bg-[var(--qros-surface-muted)] text-[var(--qros-muted)]';
  if (count <= 2) return 'bg-[var(--qros-lime)] text-[var(--qros-forest)]';
  if (count <= 4) return 'bg-[var(--qros-forest)] text-[var(--qros-lime)]';
  return 'bg-[var(--qros-orange)] text-[var(--qros-on-dark)]';
};

const ComboCard = ({
  combo,
  menuItemsMap,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
  onGoToInventory,
  isEditing = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = combo.active !== false;
  const serving = useMemo(() => parseServingInfo(combo), [combo]);
  const cleanTitle = useMemo(() => stripServingFromTitle(combo.name), [combo.name]);

  const enrichedItems = useMemo(
    () =>
      (combo.items || []).map((item) => {
        const menuId = item.menuItemId ?? item.menuItem?.id;
        const catalogItem = menuItemsMap.get(Number(menuId)) || item.menuItem || null;
        const name = item.menuItemName || catalogItem?.name || `Món #${menuId}`;
        const unitPrice = Number(item.unitPrice ?? catalogItem?.price ?? 0);
        const isItemOutOfStock =
          catalogItem != null
            ? catalogItem.available === false || catalogItem.active === false
            : item.available === false;
        return {
          key: item.id || `${menuId}-${name}`,
          name,
          quantity: Number(item.quantity) || 1,
          unitPrice,
          isOutOfStock: isItemOutOfStock,
        };
      }),
    [combo.items, menuItemsMap],
  );

  const missingItemNames = enrichedItems.filter((i) => i.isOutOfStock).map((i) => i.name);
  const isOutOfStock = combo.available === false || missingItemNames.length > 0;

  const retailTotal = useMemo(() => {
    const computed = enrichedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    return computed > 0 ? computed : Number(combo.originalPrice || 0);
  }, [enrichedItems, combo.originalPrice]);

  const comboPrice = Number(combo.price || 0);
  const savings = retailTotal > comboPrice ? retailTotal - comboPrice : 0;
  const savingsPercent =
    retailTotal > 0 && savings > 0 ? Math.round((savings / retailTotal) * 100) : 0;

  const statusMeta = !isActive
    ? { label: 'TẠM NGƯNG', className: 'bg-[var(--qros-surface-muted)] text-[var(--qros-muted)]' }
    : isOutOfStock
      ? { label: 'HẾT HÀNG', className: 'bg-[var(--qros-orange)] text-white' }
      : { label: 'ĐANG BÁN', className: 'bg-[var(--qros-lime)] text-[var(--qros-forest)]' };

  const sizeToneClass = getServingBadgeTone(serving.count, isActive);

  return (
    <article
      className={`rounded-[22px] border bg-[var(--qros-white)] p-3.5 shadow-[0_4px_14px_rgba(23,72,42,0.05)] transition hover:shadow-[0_10px_24px_rgba(23,72,42,0.09)] sm:p-4 ${
        !isActive
          ? 'border-[var(--qros-line)] opacity-90'
          : isOutOfStock
            ? 'border-[var(--qros-orange)]/35'
            : 'border-[var(--qros-line)] hover:border-[var(--qros-forest)]/40'
      }`}
    >
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left + Middle */}
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          {/* Serving count badge */}
          <div
            className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-[16px] shadow-xs sm:h-20 sm:w-20 sm:rounded-[18px] ${sizeToneClass}`}
          >
            <span className="[font-family:var(--qros-font-head)] text-2xl leading-none sm:text-3xl">
              {serving.label}
            </span>
            <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider sm:text-[10px]">
              NGƯỜI
            </span>
          </div>

          {/* Info & dish chips */}
          <div className="min-w-0 flex-1 space-y-1.5">
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] ${statusMeta.className}`}
            >
              {statusMeta.label}
            </span>

            <h3 className="[font-family:var(--qros-font-head)] text-xl font-normal uppercase leading-tight tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)] sm:text-2xl">
              {cleanTitle}
            </h3>

            {combo.description?.trim() && (
              <p className="hidden text-xs font-medium text-[var(--qros-muted)] sm:block">
                {combo.description.trim()}
              </p>
            )}

            {enrichedItems.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {enrichedItems.map((item) => (
                  <span
                    key={item.key}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      item.isOutOfStock
                        ? 'border-[var(--qros-orange)] bg-[var(--qros-soldout-bg)] text-[var(--qros-ink)]'
                        : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/65 text-[var(--qros-ink)]'
                    }`}
                  >
                    <span>{item.name}</span>
                    <span className="text-[var(--qros-muted)]">×{formatNumber(item.quantity)}</span>
                    {item.isOutOfStock && (
                      <span className="font-extrabold text-[var(--qros-orange)]">hết</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Price block + Switch + Edit + Menu */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--qros-line)]/60 pt-2.5 lg:shrink-0 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
          <div className="text-left lg:text-right">
            {retailTotal > comboPrice && (
              <p className="text-[11px] font-semibold text-[var(--qros-muted)] line-through">
                Mua lẻ {formatCurrency(retailTotal)}
              </p>
            )}
            <p className="font-mono text-lg font-extrabold leading-tight text-[var(--qros-ink)] sm:text-xl">
              {formatCurrency(comboPrice)}
            </p>
            {savings > 0 && (
              <span className="mt-1 inline-flex rounded-full bg-[var(--qros-lime)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--qros-forest)]">
                Tiết kiệm {formatNumber(savings)} · {savingsPercent}%
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Active / Paused Switch */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                onClick={() => onToggleActive?.(combo.id, combo.version)}
                aria-label={`${cleanTitle}: ${isActive ? 'Đang bán' : 'Tạm ngưng'}`}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                  isActive
                    ? 'bg-[var(--qros-forest)]'
                    : 'bg-[var(--qros-cream)] ring-1 ring-[var(--qros-line)]'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 rounded-full shadow-xs transition-transform ${
                    isActive ? 'translate-x-5 bg-[var(--qros-lime)]' : 'translate-x-0 bg-white'
                  }`}
                />
              </button>
              <span
                className={`text-xs font-extrabold whitespace-nowrap ${
                  isActive ? 'text-[var(--qros-ink)]' : 'text-[var(--qros-orange)]'
                }`}
              >
                {isActive ? 'Đang bán' : 'Tạm ngưng'}
              </span>
            </div>

            <button
              type="button"
              disabled={isEditing}
              onClick={() => onEdit?.(combo.id)}
              className="inline-flex h-9 items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)] disabled:opacity-50"
            >
              Sửa
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={`Tùy chọn cho ${cleanTitle}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
              >
                <MoreVertical size={15} />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-10 z-40 w-40 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 shadow-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit?.(combo.id);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] hover:bg-[var(--qros-cream)]"
                    >
                      <Pencil size={13} />
                      <span>Chỉnh sửa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDuplicate?.(combo.id);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] hover:bg-[var(--qros-cream)]"
                    >
                      <Copy size={13} />
                      <span>Nhân bản</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete?.(combo);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-orange)] hover:bg-[var(--qros-soldout-bg)]"
                    >
                      <Trash2 size={13} />
                      <span>Xóa combo</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Out-of-stock reason bar */}
      {isOutOfStock && (
        <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-[var(--qros-soldout-bg)] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-semibold text-[var(--qros-ink)]">
            {missingItemNames.length > 0 ? (
              <>
                Tự khóa vì thiếu{' '}
                <span className="font-extrabold text-[var(--qros-orange)]">
                  {missingItemNames.join(', ')}
                </span>
              </>
            ) : (
              'Combo đang tạm khóa vì có món thành phần hết hàng'
            )}
          </p>
          <button
            type="button"
            onClick={() => onGoToInventory?.()}
            className="inline-flex h-9 w-full items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-ink)] shadow-xs transition hover:bg-[var(--qros-cream)] sm:w-auto"
          >
            Nhập kho
          </button>
        </div>
      )}
    </article>
  );
};

export default ComboCard;
