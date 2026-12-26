import { useState } from 'react';
import { Check, Copy, Eye, EyeOff, MoreVertical, Pencil, Trash2, UtensilsCrossed } from 'lucide-react';
import { formatCurrency } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const MenuListRow = ({
  item,
  selectMode,
  selected,
  onToggleSelect,
  onEdit,
  onDuplicate,
  onToggleActive,
  onToggleAvailable,
  onDelete,
  isEditing,
  copy,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const isListed = item.active !== false;
  const isAvailable = item.available !== false;
  const isSwitchOn = isListed && isAvailable;
  const statusLabel = !isListed
    ? copy.hiddenStatus
    : isSwitchOn
      ? copy.availableStatus
      : copy.outOfStockStatus;

  return (
    <div
      onClick={() => {
        if (selectMode) onToggleSelect(item.id);
      }}
      className={`relative flex items-center gap-3.5 rounded-[20px] border bg-[var(--qros-white)] p-3 transition-all ${
        selectMode ? 'cursor-pointer' : ''
      } ${
        selected
          ? 'border-[var(--qros-forest)] ring-2 ring-[var(--qros-lime)]/60'
          : 'border-[var(--qros-line)] hover:border-[var(--qros-forest)]/40 hover:shadow-sm'
      }`}
    >
      {selectMode && (
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
            selected
              ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-lime)]'
              : 'border-[var(--qros-line)] bg-[var(--qros-cream)]'
          }`}
        >
          {selected && <Check size={13} strokeWidth={3} />}
        </span>
      )}

      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[14px] border border-[var(--qros-line)] bg-[var(--qros-cream)]">
        {item.img ? (
          <img
            src={item.img}
            alt={item.name}
            className={`h-full w-full object-cover ${
              !isListed || !isAvailable ? 'opacity-65 grayscale' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--qros-muted)]/60">
            <UtensilsCrossed size={20} />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {item.category?.name && (
            <span className="[font-family:var(--qros-font-script)] text-[16px] leading-none text-[var(--qros-orange)]">
              {item.category.name}
            </span>
          )}
          {!isListed ? (
            <span className="rounded-full bg-[var(--qros-ink)]/85 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              Đang ẩn
            </span>
          ) : !isAvailable ? (
            <span className="rounded-full bg-[var(--qros-ink)]/80 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              Hết món
            </span>
          ) : null}
        </div>
        <h3 className="truncate [font-family:var(--qros-font-head)] text-lg font-normal uppercase tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          {item.name}
        </h3>
        {item.description?.trim() && (
          <p className="truncate text-xs text-[var(--qros-muted)]">{item.description.trim()}</p>
        )}
      </div>

      <div className="hidden shrink-0 text-right sm:block">
        <span className="font-mono text-sm font-extrabold text-[var(--qros-ink)]">
          {formatCurrency(item.price)}
        </span>
      </div>

      <div
        className="flex shrink-0 items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          role="switch"
          aria-checked={isSwitchOn}
          aria-label={`${item.name}: ${statusLabel}`}
          disabled={!isListed}
          onClick={() => onToggleAvailable?.(item.id, item.version)}
          title={statusLabel}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            isSwitchOn
              ? 'bg-[var(--qros-forest)]'
              : 'bg-[var(--qros-cream)] ring-1 ring-[var(--qros-line)]'
          }`}
        >
          <span
            className={`inline-block h-6 w-6 rounded-full shadow-xs transition-transform ${
              isSwitchOn ? 'translate-x-5 bg-[var(--qros-lime)]' : 'translate-x-0 bg-white'
            }`}
          />
        </button>

        <div className="relative">
          <button
            type="button"
            disabled={isEditing}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={`Tùy chọn cho ${item.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
          >
            <MoreVertical size={15} />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-10 z-40 w-44 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(item);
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
                    onDuplicate?.(item);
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
                    onToggleActive?.(item, !isListed);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] hover:bg-[var(--qros-cream)]"
                >
                  {isListed ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{isListed ? 'Ẩn khỏi menu' : 'Hiện lại trên menu'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(item.id, item.version);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-orange)] hover:bg-[var(--qros-soldout-bg)]"
                >
                  <Trash2 size={13} />
                  <span>Xóa món</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const MenuListView = ({
  items,
  selectMode,
  selectedIds,
  onToggleSelect,
  onEdit,
  onDuplicate,
  onToggleActive,
  onToggleAvailable,
  onDelete,
  detailLoadingId,
}) => {
  const { copy } = useTranslation('menu');
  return (
    <div className="space-y-2.5">
      {items.map((item) => (
        <MenuListRow
          key={item.id}
          item={item}
          selectMode={selectMode}
          selected={selectedIds.includes(item.id)}
          onToggleSelect={onToggleSelect}
          onEdit={onEdit}
          onDuplicate={onDuplicate}
          onToggleActive={onToggleActive}
          onToggleAvailable={onToggleAvailable}
          onDelete={onDelete}
          isEditing={detailLoadingId === item.id}
          copy={copy}
        />
      ))}
    </div>
  );
};

export default MenuListView;
