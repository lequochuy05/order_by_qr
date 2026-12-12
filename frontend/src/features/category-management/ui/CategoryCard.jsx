import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react';
import { formatNumber } from '@shared/lib';

const CategoryCard = ({
  category,
  index,
  canMoveUp,
  canMoveDown,
  isReordering = false,
  isEditing = false,
  onMoveUp,
  onMoveDown,
  onToggleActive,
  onEdit,
  onDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = category.active !== false;
  const itemCount = Number(category.itemCount ?? 0);
  const dishLabel = itemCount > 0 ? `${formatNumber(itemCount)} món` : 'Chưa có món';
  const indexLabel = String(index + 1).padStart(2, '0');

  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-3 transition hover:bg-[var(--qros-cream)]/35 sm:px-5 sm:py-3.5">
      {/* Left: Reorder arrows (desktop) + Index + Name & Description */}
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <div className="hidden shrink-0 flex-col items-center gap-0.5 sm:flex">
          <button
            type="button"
            disabled={!canMoveUp || isReordering}
            onClick={onMoveUp}
            aria-label={`Đẩy ${category.name} lên`}
            className="flex h-5 w-5 items-center justify-center rounded text-[var(--qros-muted)] transition hover:bg-[var(--qros-cream)] hover:text-[var(--qros-ink)] disabled:opacity-25"
          >
            <ChevronUp size={14} />
          </button>
          <button
            type="button"
            disabled={!canMoveDown || isReordering}
            onClick={onMoveDown}
            aria-label={`Đẩy ${category.name} xuống`}
            className="flex h-5 w-5 items-center justify-center rounded text-[var(--qros-muted)] transition hover:bg-[var(--qros-cream)] hover:text-[var(--qros-ink)] disabled:opacity-25"
          >
            <ChevronDown size={14} />
          </button>
        </div>

        <span className="w-7 shrink-0 text-center [font-family:var(--qros-font-head)] text-xl leading-none text-[var(--qros-muted)]/70">
          {indexLabel}
        </span>

        <div className="min-w-0 flex-1">
          <h3
            className={`truncate [font-family:var(--qros-font-head)] text-lg font-normal uppercase leading-tight tracking-[0.01em] sm:text-xl ${
              isActive
                ? 'text-[var(--qros-forest)] dark:text-[var(--qros-lime)]'
                : 'text-[var(--qros-muted)]'
            }`}
          >
            {category.name}
          </h3>

          <p className="mt-0.5 hidden truncate text-xs font-medium text-[var(--qros-muted)] sm:block">
            {category.description?.trim() || 'Chưa có mô tả'}
          </p>

          <p className="mt-0.5 text-[11px] font-semibold text-[var(--qros-muted)] sm:hidden">
            {dishLabel}
          </p>
        </div>
      </div>

      {/* Right: Dish count + Visibility Switch + Edit + More */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-5">
        <span
          className={`hidden min-w-[82px] text-right text-xs font-bold sm:block ${
            itemCount > 0 ? 'text-[var(--qros-ink)]' : 'text-[var(--qros-muted)]'
          }`}
        >
          {dishLabel}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            disabled={isEditing}
            onClick={() => onToggleActive?.(category)}
            aria-label={`${category.name}: ${isActive ? 'Hiện' : 'Ẩn'}`}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors disabled:opacity-50 ${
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
            className={`hidden min-w-[32px] text-xs font-extrabold sm:inline ${
              isActive ? 'text-[var(--qros-ink)]' : 'text-[var(--qros-muted)]'
            }`}
          >
            {isActive ? 'Hiện' : 'Ẩn'}
          </span>
        </div>

        <button
          type="button"
          disabled={isEditing}
          onClick={() => onEdit?.(category)}
          className="hidden h-9 items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)] disabled:opacity-50 sm:inline-flex"
        >
          Sửa
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={`Tùy chọn cho ${category.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--qros-muted)] transition hover:bg-[var(--qros-cream)] hover:text-[var(--qros-ink)]"
          >
            <MoreHorizontal size={16} />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-9 z-40 w-44 rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit?.(category);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] hover:bg-[var(--qros-cream)]"
                >
                  <Pencil size={13} />
                  <span>Chỉnh sửa</span>
                </button>
                {canMoveUp && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onMoveUp?.();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] hover:bg-[var(--qros-cream)] sm:hidden"
                  >
                    <ArrowUp size={13} />
                    <span>Đẩy lên</span>
                  </button>
                )}
                {canMoveDown && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onMoveDown?.();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] hover:bg-[var(--qros-cream)] sm:hidden"
                  >
                    <ArrowDown size={13} />
                    <span>Đẩy xuống</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete?.(category.id, category.version);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-[var(--qros-orange)] hover:bg-[var(--qros-soldout-bg)]"
                >
                  <Trash2 size={13} />
                  <span>Xóa danh mục</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;
