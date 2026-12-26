import { useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  MoreVertical,
  Pencil,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { formatCurrency } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';

const PLACEHOLDER_TONES = [
  'bg-[#e6f0a8]',
  'bg-[#dce7dc]',
  'bg-[#f4dad0]',
  'bg-[#eae4cf]',
];

const MenuCard = ({
  item,
  selectMode = false,
  selected = false,
  onToggleSelect,
  onEdit,
  onDuplicate,
  onToggleActive,
  onToggleAvailable,
  onDelete,
  isEditing = false,
}) => {
  const { copy } = useTranslation('menu');
  const [menuOpen, setMenuOpen] = useState(false);
  const isListed = item.active !== false;
  const isAvailable = item.available !== false;
  const isMuted = !isListed || !isAvailable;
  const toneClass = PLACEHOLDER_TONES[Number(item.id || 0) % PLACEHOLDER_TONES.length];

  const statusBadge = !isListed ? 'ĐANG ẨN' : !isAvailable ? 'HẾT MÓN' : null;
  const statusLabel = !isListed
    ? copy.hiddenStatus
    : isAvailable
      ? copy.availableStatus
      : copy.outOfStockStatus;

  const renderThumbnail = (sizeClass) => (
    <div
      className={`relative shrink-0 overflow-hidden rounded-[18px] border border-[var(--qros-line)] ${
        isMuted ? 'bg-[#e3e5e1]' : item.img ? 'bg-[var(--qros-cream)]' : toneClass
      } ${sizeClass}`}
    >
      {item.img ? (
        <img
          src={item.img}
          alt={item.name}
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            isMuted ? 'opacity-65 grayscale' : ''
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-[var(--qros-forest)]/45">
          <UtensilsCrossed size={28} />
        </div>
      )}

      {!isListed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, transparent, transparent 8px, rgba(0,0,0,0.22) 8px, rgba(0,0,0,0.22) 14px)',
          }}
        />
      )}

      {statusBadge && (
        <span className="absolute bottom-2 left-2 rounded-full bg-[#3f4440]/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-white shadow-xs">
          {statusBadge}
        </span>
      )}
    </div>
  );

  const renderMenuButton = () => (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        disabled={isEditing}
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label={`Tùy chọn cho ${item.name}`}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)]/95 text-[var(--qros-ink)] shadow-xs transition hover:bg-[var(--qros-cream)]"
      >
        <MoreVertical size={15} />
      </button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-9 z-40 w-44 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 shadow-xl">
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
  );

  const renderAvailabilitySwitch = () => (
    <div
      className="flex shrink-0 items-center gap-2"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        role="switch"
        aria-checked={isListed && isAvailable}
        disabled={!isListed}
        onClick={() => onToggleAvailable?.(item.id, item.version)}
        aria-label={`${item.name}: ${statusLabel}`}
        title={statusLabel}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
          isListed && isAvailable
            ? 'bg-[var(--qros-forest)]'
            : 'bg-[var(--qros-cream)] ring-1 ring-[var(--qros-line)]'
        }`}
      >
        <span
          className={`inline-block h-6 w-6 rounded-full shadow-xs transition-transform ${
            isListed && isAvailable
              ? 'translate-x-5 bg-[var(--qros-lime)]'
              : 'translate-x-0 bg-white'
          }`}
        />
      </button>
      <span
        className={`text-xs font-extrabold whitespace-nowrap ${
          !isListed
            ? 'text-[var(--qros-muted)]'
            : isAvailable
              ? 'text-[var(--qros-ink)]'
              : 'text-[var(--qros-orange)]'
        }`}
      >
        {statusLabel}
      </span>
    </div>
  );

  return (
    <article
      onClick={() => {
        if (selectMode) onToggleSelect?.(item.id);
      }}
      className={`group relative flex h-full min-w-0 flex-col rounded-[22px] border bg-[var(--qros-white)] p-3.5 transition-all duration-200 ${
        selectMode ? 'cursor-pointer' : 'hover:-translate-y-0.5'
      } ${
        selected
          ? 'border-[var(--qros-forest)] ring-2 ring-[var(--qros-lime)]/70 shadow-md'
          : 'border-[var(--qros-line)] shadow-[0_4px_14px_rgba(23,72,42,0.05)] hover:border-[var(--qros-forest)]/40 hover:shadow-[0_10px_24px_rgba(23,72,42,0.1)]'
      }`}
    >
      {/* Desktop: top image with floating menu & checkbox */}
      <div className="relative mb-3 hidden sm:block">
        {renderThumbnail('h-40 w-full')}
        {selectMode && (
          <span
            className={`absolute left-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-lg border shadow-xs transition ${
              selected
                ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                : 'border-[var(--qros-line)] bg-[var(--qros-white)]/95'
            }`}
          >
            {selected && <Check size={14} strokeWidth={3} />}
          </span>
        )}
        <div className="absolute right-2.5 top-2.5">{renderMenuButton()}</div>
      </div>

      {/* Mobile: compact horizontal header */}
      <div className="flex items-start gap-3 sm:hidden">
        {selectMode && (
          <span
            className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
              selected
                ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                : 'border-[var(--qros-line)] bg-[var(--qros-cream)]'
            }`}
          >
            {selected && <Check size={13} strokeWidth={3} />}
          </span>
        )}
        {renderThumbnail('h-20 w-20')}
        <div className="min-w-0 flex-1">
          {item.category?.name && (
            <p className="truncate [font-family:var(--qros-font-script)] text-[16px] leading-tight text-[var(--qros-orange)]">
              {item.category.name}
            </p>
          )}
          <h3 className="line-clamp-2 [font-family:var(--qros-font-head)] text-lg font-normal uppercase leading-tight tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            {item.name}
          </h3>
        </div>
        {renderMenuButton()}
      </div>

      {/* Desktop: body */}
      <div className="hidden flex-1 space-y-1 sm:block">
        {item.category?.name && (
          <p className="truncate [font-family:var(--qros-font-script)] text-[17px] leading-tight text-[var(--qros-orange)]">
            {item.category.name}
          </p>
        )}
        <h3 className="line-clamp-2 [font-family:var(--qros-font-head)] text-[20px] font-normal uppercase leading-snug tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          {item.name}
        </h3>
        <p className="line-clamp-2 min-h-[34px] text-xs font-medium leading-relaxed text-[var(--qros-muted)]">
          {item.description?.trim() || 'Chưa có mô tả chi tiết cho món ăn này'}
        </p>
      </div>

      {/* Footer: price + availability switch */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--qros-line)]/60 pt-2.5 sm:border-t-0 sm:pt-1">
        <span
          className={`font-mono text-sm font-extrabold ${
            isMuted ? 'text-[var(--qros-muted)]' : 'text-[var(--qros-ink)]'
          }`}
        >
          {formatCurrency(item.price)}
        </span>
        {renderAvailabilitySwitch()}
      </div>
    </article>
  );
};

export default MenuCard;
