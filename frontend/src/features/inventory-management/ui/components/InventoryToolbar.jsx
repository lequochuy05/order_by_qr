import { Camera, ChefHat, ClipboardList, Loader2, RefreshCw } from 'lucide-react';
import { ProBadge } from '@entities/subscription';
import { FilterDropdown } from '@shared/ui';

const InventoryToolbar = ({
  activeTab,
  onTabChange,
  selectedMenuItemId,
  onMenuItemChange,
  onMenuItemFocus,
  menuItems,
  menuItemsLoading,
  onOpenInvoiceOcr,
  invoiceOcrLocked = false,
  onOpenRecipe,
  onRefresh,
}) => (
  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
    {/* Segmented Tab Switch */}
    <div className="qros-admin-seg grid w-full grid-cols-2 !p-1 sm:inline-flex sm:w-auto">
      <button
        type="button"
        onClick={() => onTabChange('items')}
        className={`!min-h-[38px] !px-4 text-xs font-extrabold ${
          activeTab === 'items' ? 'on' : ''
        }`}
      >
        Nguyên liệu
      </button>
      <button
        type="button"
        onClick={() => onTabChange('history')}
        className={`!min-h-[38px] !px-4 text-xs font-extrabold ${
          activeTab === 'history' ? 'on' : ''
        }`}
      >
        <span className="sm:hidden">Lịch sử</span>
        <span className="hidden sm:inline">Lịch sử xuất nhập</span>
      </button>
    </div>

    {/* Right Actions (Desktop) */}
    <div className="hidden flex-wrap items-center gap-2 sm:flex">
      {onOpenInvoiceOcr && (
        <button
          type="button"
          onClick={onOpenInvoiceOcr}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--qros-orange)]/45 bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)]/10 active:scale-95"
        >
          <Camera size={14} />
          <span>Quét hóa đơn AI</span>
          {invoiceOcrLocked && <ProBadge size="xs" />}
        </button>
      )}

      <FilterDropdown
        options={menuItems.map((item) => ({ id: item.id, label: item.name }))}
        value={selectedMenuItemId}
        onFocus={onMenuItemFocus}
        onChange={onMenuItemChange}
        disabled={menuItemsLoading}
        highlightFiltered={false}
        icon={ChefHat}
        placeholder={menuItemsLoading ? 'Đang tải món...' : 'Chọn món để định mức'}
        ariaLabel="Chọn món để định mức"
        className="w-56"
      />

      <button
        type="button"
        onClick={onOpenRecipe}
        disabled={menuItemsLoading}
        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)] active:scale-95 disabled:opacity-50"
      >
        {menuItemsLoading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <ClipboardList size={14} />
        )}
        <span>Định mức</span>
      </button>

      <button
        type="button"
        onClick={onRefresh}
        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)] active:scale-95"
      >
        <RefreshCw size={14} />
        <span>Đồng bộ</span>
      </button>
    </div>
  </div>
);

export default InventoryToolbar;
