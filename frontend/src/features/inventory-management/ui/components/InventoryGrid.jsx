import { Boxes, Pencil } from 'lucide-react';
import { formatNumber, toNumber } from '@shared/lib';

const computeFillPercent = (item) => {
  const qty = toNumber(item.quantityOnHand);
  const threshold = toNumber(item.lowStockThreshold);
  if (qty <= 0) return 0;
  if (threshold <= 0) return 100;
  return Math.min(100, Math.max(6, Math.round((qty / (threshold * 4)) * 100)));
};

const getBarToneClass = (item) => {
  if (item.active === false) return 'bg-[var(--qros-muted)]/45';
  if (item.outOfStock) return 'bg-[var(--qros-orange)]';
  if (item.lowStock) return 'bg-[var(--qros-lime)]';
  return 'bg-[var(--qros-forest)]';
};

const getRowBgClass = (item) => {
  if (item.active === false) return 'bg-[var(--qros-cream)]/45 opacity-75';
  if (item.outOfStock) return 'bg-[var(--qros-soldout-bg)]/65';
  if (item.lowStock) return 'bg-[var(--qros-warning-bg)]/75';
  return 'bg-[var(--qros-white)]';
};

const InventoryGrid = ({
  items,
  totalElements = 0,
  onEdit,
  onStockIn,
  onAdjust,
  isManager = true,
}) => {
  if (items.length === 0) {
    return (
      <div className="qros-admin-tray flex flex-col items-center justify-center border-dashed py-16 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          <Boxes size={28} />
        </div>
        <p className="text-base font-extrabold text-[var(--qros-ink)]">
          Không tìm thấy nguyên liệu phù hợp hoặc chưa có dữ liệu.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)] shadow-[0_4px_14px_rgba(23,72,42,0.04)] sm:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--qros-line)] bg-[var(--qros-cream)]/55 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                <th className="px-5 py-3">Nguyên liệu</th>
                <th className="px-3 py-3 text-right">Tồn hiện tại</th>
                <th className="px-3 py-3 text-right">Ngưỡng</th>
                <th className="w-44 px-4 py-3">Mức tồn</th>
                <th className="px-3 py-3 text-right">Đơn giá nhập</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--qros-line)]/70">
              {items.map((item) => {
                const fillPct = computeFillPercent(item);
                const barClass = getBarToneClass(item);
                const rowClass = getRowBgClass(item);
                const unitCost = toNumber(item.unitCost);

                return (
                  <tr key={item.id} className={`transition hover:bg-[var(--qros-cream)]/40 ${rowClass}`}>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="[font-family:var(--qros-font-head)] text-base font-normal uppercase tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                          {item.name}
                        </span>
                        {item.active === false ? (
                          <span className="rounded-full bg-[var(--qros-line)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
                            Tạm ngưng
                          </span>
                        ) : item.outOfStock ? (
                          <span className="rounded-full bg-[var(--qros-orange)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                            Hết hàng
                          </span>
                        ) : item.lowStock ? (
                          <span className="rounded-full bg-[var(--qros-lime)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-forest)]">
                            Sắp hết
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      <span
                        className={`font-mono text-sm font-black ${
                          item.outOfStock ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-ink)]'
                        }`}
                      >
                        {formatNumber(item.quantityOnHand)}
                      </span>{' '}
                      <span className="text-xs font-semibold text-[var(--qros-muted)]">
                        {item.unit}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-right whitespace-nowrap text-xs font-semibold text-[var(--qros-muted)]">
                      {formatNumber(item.lowStockThreshold)} {item.unit}
                    </td>

                    <td className="px-4 py-3">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--qros-cream)]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barClass}`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-[var(--qros-muted)] whitespace-nowrap">
                      {unitCost > 0 ? formatNumber(unitCost) : '—'}
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onStockIn(item)}
                          className="inline-flex h-8 items-center rounded-full bg-[var(--qros-forest)] px-3.5 text-xs font-extrabold text-white transition hover:brightness-110 active:scale-95"
                        >
                          Nhập
                        </button>
                        {isManager && (
                          <>
                            <button
                              type="button"
                              onClick={() => onAdjust(item)}
                              className="inline-flex h-8 items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)] active:scale-95"
                            >
                              Kiểm kê
                            </button>
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              aria-label={`Chỉnh sửa ${item.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] transition hover:border-[var(--qros-forest)]/45 hover:text-[var(--qros-ink)]"
                            >
                              <Pencil size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="hidden px-1 text-xs font-medium text-[var(--qros-muted)] sm:block">
        Hiển thị {formatNumber(items.length)} trên {formatNumber(totalElements || items.length)}{' '}
        nguyên liệu · Thanh mức tồn: đầy là gấp 4 lần ngưỡng cảnh báo
      </p>

      {/* Mobile Compact List */}
      <div className="overflow-hidden rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)] divide-y divide-[var(--qros-line)]/70 shadow-xs sm:hidden">
        {items.map((item) => {
          const fillPct = computeFillPercent(item);
          const barClass = getBarToneClass(item);
          const rowClass = getRowBgClass(item);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onStockIn(item)}
              className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition active:bg-[var(--qros-cream)]/60 ${rowClass}`}
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="truncate [font-family:var(--qros-font-head)] text-base font-normal uppercase tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
                  {item.name}
                </h3>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--qros-cream)]">
                  <div
                    className={`h-full rounded-full ${barClass}`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p
                  className={`font-mono text-base font-black leading-tight ${
                    item.outOfStock ? 'text-[var(--qros-orange)]' : 'text-[var(--qros-ink)]'
                  }`}
                >
                  {formatNumber(item.quantityOnHand)}
                </p>
                <p className="text-[11px] font-semibold text-[var(--qros-muted)]">
                  {item.unit} · min {formatNumber(item.lowStockThreshold)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default InventoryGrid;
