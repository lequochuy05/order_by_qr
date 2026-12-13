import { CheckCircle2, Loader2, Lock, Plus, Trash2 } from 'lucide-react';
import { formatCurrency, formatNumber } from '@shared/lib';

const MATCH_BADGE_MAP = {
  MATCHED: {
    vi: 'Đã khớp',
    en: 'Matched',
    cls: 'border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/30 text-[var(--qros-forest)] dark:text-[var(--qros-lime)]',
  },
  UNIT_MISMATCH: {
    vi: 'Khác đơn vị',
    en: 'Unit differs',
    cls: 'border-amber-400/50 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  },
  UNMATCHED: {
    vi: 'Chưa khớp',
    en: 'Unmatched',
    cls: 'border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]',
  },
};

const InvoiceOcrReviewList = ({
  isEn,
  isManager,
  busy,
  rows,
  inventoryItems,
  inventoryItemsLoading,
  selectedCount,
  estimatedTotal,
  onAddRow,
  onRemoveRow,
  onUpdateRow,
  onSelectCatalogItem,
  onToggleAllUnitCosts,
}) => (
  <>
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-[var(--qros-ink)]">
            {isEn
              ? '2. Review Matched Inventory Lines'
              : '2. Đối chiếu dòng nguyên liệu trước khi nhập'}
          </h3>
          <p className="text-xs font-medium text-[var(--qros-muted)]">
            {isEn
              ? 'Nothing is added to stock until you click Confirm Stock-In.'
              : 'Hệ thống chỉ cộng tồn kho sau khi bạn kiểm tra và bấm Xác nhận nhập kho.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isManager && rows.some((row) => row.unitCost !== '') && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3.5 py-1.5 text-xs font-bold text-[var(--qros-ink)]">
              <input
                type="checkbox"
                checked={
                  rows.filter((row) => row.unitCost !== '').length > 0 &&
                  rows.filter((row) => row.unitCost !== '').every((row) => row.updateUnitCost)
                }
                onChange={(e) => onToggleAllUnitCosts(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[var(--qros-forest)]"
              />
              <span>{isEn ? 'Update all unit costs' : 'Cập nhật tất cả giá vốn'}</span>
            </label>
          )}

          <button
            type="button"
            onClick={onAddRow}
            disabled={busy}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--qros-forest)] px-4 text-xs font-extrabold text-[var(--qros-lime)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={14} />
            {isEn ? 'Add Line' : 'Thêm dòng'}
          </button>
        </div>
      </div>

      {!isManager && (
        <div className="flex items-center gap-2 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-3.5 py-2 text-xs font-semibold text-[var(--qros-muted)]">
          <Lock size={14} className="shrink-0 text-[var(--qros-orange)]" />
          <span>
            {isEn
              ? 'Chef role can batch stock-in quantities. Only Managers can update ingredient unit costs.'
              : 'Vai trò Bếp được xác nhận nhập số lượng vào kho. Chỉ Quản lý mới được phép cập nhật giá vốn nguyên liệu.'}
          </span>
        </div>
      )}

      {inventoryItemsLoading && (
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--qros-muted)]">
          <Loader2 size={14} className="animate-spin text-[var(--qros-orange)]" />
          <span>{isEn ? 'Loading inventory catalog...' : 'Đang tải danh mục nguyên liệu...'}</span>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="rounded-[20px] border-2 border-dashed border-[var(--qros-line)] bg-[var(--qros-cream)]/40 py-8 text-center text-xs font-semibold text-[var(--qros-muted)]">
          {isEn
            ? 'Scan an invoice image above or click "Add Line" to enter stock-in items manually.'
            : 'Chụp/tải ảnh hóa đơn ở trên để AI trích xuất, hoặc bấm "Thêm dòng" để nhập thủ công.'}
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => {
            const badge = MATCH_BADGE_MAP[row.matchStatus] || MATCH_BADGE_MAP.UNMATCHED;
            return (
              <div
                key={row._key}
                className={`rounded-[20px] border p-3.5 transition ${
                  row.selected
                    ? 'border-[var(--qros-line)] bg-[var(--qros-cream)]/45'
                    : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/20 opacity-65'
                }`}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <input
                      type="checkbox"
                      aria-label={isEn ? 'Select line' : 'Chọn dòng nhập'}
                      checked={Boolean(row.selected)}
                      onChange={(e) => onUpdateRow(row._key, { selected: e.target.checked })}
                      className="h-4 w-4 rounded accent-[var(--qros-forest)]"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-extrabold text-[var(--qros-ink)]">
                          {row.rawName || (isEn ? 'Manual item' : 'Dòng nhập thủ công')}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${badge.cls}`}
                        >
                          {isEn ? badge.en : badge.vi}
                        </span>
                      </div>
                      {(row.invoiceQuantity || row.invoiceUnit || row.invoiceUnitPrice) && (
                        <p className="text-[11px] font-medium text-[var(--qros-muted)]">
                          {isEn ? 'Receipt:' : 'Hóa đơn:'}{' '}
                          {row.invoiceQuantity !== '' && row.invoiceQuantity != null
                            ? formatNumber(row.invoiceQuantity)
                            : '?'}{' '}
                          {row.invoiceUnit}
                          {row.invoiceUnitPrice !== '' && Number(row.invoiceUnitPrice) > 0
                            ? ` · ${formatCurrency(row.invoiceUnitPrice)}`
                            : ''}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveRow(row._key)}
                    title={isEn ? 'Remove line' : 'Xóa dòng'}
                    aria-label={isEn ? 'Remove line' : 'Xóa dòng'}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)] hover:text-white"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {row.conversionNote && (
                  <p className="mb-2.5 rounded-[12px] border border-amber-400/40 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                    {row.conversionNote}
                  </p>
                )}

                <div
                  className={`grid grid-cols-1 gap-3 ${
                    isManager ? 'md:grid-cols-12' : 'md:grid-cols-8'
                  }`}
                >
                  <div className="md:col-span-4">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-extrabold text-[var(--qros-muted)]">
                        {isEn ? 'Inventory Item' : 'Nguyên liệu kho'}
                      </span>
                      <select
                        value={row.inventoryItemId}
                        onChange={(e) => onSelectCatalogItem(row._key, e.target.value)}
                        className="h-10 w-full rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 text-xs font-bold text-[var(--qros-ink)] outline-none focus:border-[var(--qros-forest)]"
                      >
                        <option value="">
                          {isEn ? '-- Select ingredient --' : '-- Chọn nguyên liệu --'}
                        </option>
                        {inventoryItems.map((item) => (
                          <option key={item.id} value={String(item.id)}>
                            {item.name} ({item.unit})
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-extrabold text-[var(--qros-muted)]">
                        {isEn ? 'Stock Quantity' : 'Số lượng nhập'} {row.unit ? `(${row.unit})` : ''}
                      </span>
                      <input
                        type="number"
                        min="0.001"
                        step="0.001"
                        value={row.quantity}
                        onChange={(e) => onUpdateRow(row._key, { quantity: e.target.value })}
                        className="h-10 w-full rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 font-mono text-xs font-bold text-[var(--qros-ink)] outline-none focus:border-[var(--qros-forest)]"
                      />
                    </label>
                  </div>

                  {isManager && (
                    <div className="md:col-span-4">
                      <label className="block">
                        <span className="mb-1 flex items-center justify-between text-[11px] font-extrabold text-[var(--qros-muted)]">
                          <span>
                            {isEn ? 'Unit Cost' : 'Đơn giá'} ({row.unit || 'đv'})
                          </span>
                          <span className="font-semibold">
                            {isEn ? 'Cur:' : 'Hiện tại:'} {formatCurrency(row.currentUnitCost || 0)}
                          </span>
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="100"
                          value={row.unitCost}
                          onChange={(e) => onUpdateRow(row._key, { unitCost: e.target.value })}
                          placeholder="0"
                          className="h-10 w-full rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 font-mono text-xs font-bold text-[var(--qros-ink)] outline-none focus:border-[var(--qros-forest)]"
                        />
                      </label>
                      <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-[var(--qros-ink)]">
                        <input
                          type="checkbox"
                          checked={Boolean(row.updateUnitCost)}
                          disabled={row.unitCost === ''}
                          onChange={(e) =>
                            onUpdateRow(row._key, { updateUnitCost: e.target.checked })
                          }
                          className="h-3.5 w-3.5 rounded accent-[var(--qros-forest)]"
                        />
                        <span>{isEn ? 'Update item unit cost' : 'Cập nhật giá vốn'}</span>
                      </label>
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-extrabold text-[var(--qros-muted)]">
                        {isEn ? 'Line Note' : 'Ghi chú dòng'}
                      </span>
                      <input
                        type="text"
                        maxLength={300}
                        value={row.note}
                        onChange={(e) => onUpdateRow(row._key, { note: e.target.value })}
                        placeholder="..."
                        className="h-10 w-full rounded-[12px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 text-xs font-semibold text-[var(--qros-ink)] outline-none focus:border-[var(--qros-forest)]"
                      />
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>

    {rows.length > 0 && (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[18px] border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/20 px-4 py-3 text-xs font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 size={15} />
          {isEn
            ? `${selectedCount} item(s) selected for batch stock-in`
            : `Đã chọn ${selectedCount} dòng nguyên liệu để nhập kho`}
        </span>
        {estimatedTotal > 0 && (
          <span className="font-mono">
            {isEn ? 'Estimated value:' : 'Giá trị ước tính:'} {formatCurrency(estimatedTotal)}
          </span>
        )}
      </div>
    )}
  </>
);

export default InvoiceOcrReviewList;
