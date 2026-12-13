import { createElement, useCallback, useRef } from 'react';

const SIZE_CLASSES = {
  sm: '!min-h-[38px] !px-4',
  md: '',
};

const handleTabKeyDown = (event, containerEl) => {
  if (!containerEl) return;
  const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
  if (!keys.includes(event.key)) return;

  const tabs = Array.from(containerEl.querySelectorAll('[role="tab"]:not([disabled])'));
  if (tabs.length === 0) return;

  const currentIdx = tabs.indexOf(document.activeElement);
  if (currentIdx === -1) return;

  event.preventDefault();
  let nextIdx = currentIdx;
  if (event.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
  else if (event.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = tabs.length - 1;

  tabs[nextIdx]?.focus();
  tabs[nextIdx]?.click();
};

/**
 * Shared accessible FilterChip supporting Lobster script tabs and compact pill filters.
 */
const FilterChip = ({
  active = false,
  label,
  count,
  icon,
  size = 'md',
  variant = 'script',
  disabled = false,
  role = 'tab',
  onClick,
  className = '',
  children,
  ...props
}) => {
  const isTab = role === 'tab';
  const a11yProps = isTab
    ? { role: 'tab', 'aria-selected': active }
    : { 'aria-pressed': active };

  if (variant === 'pill') {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[var(--qros-lime)] disabled:cursor-not-allowed disabled:opacity-45 ${
          active
            ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-on-dark)] shadow-xs'
            : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/45 text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/45 hover:bg-[var(--qros-cream)]'
        } ${className}`}
        {...a11yProps}
        {...props}
      >
        {icon && createElement(icon, { size: 13, className: active ? 'text-[var(--qros-lime)]' : '' })}
        {children ?? (
          <span>
            {label}
            {count != null ? ` · ${count}` : ''}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`qros-tk-chip ${SIZE_CLASSES[size] || ''} ${active ? 'on' : ''} ${className}`}
      {...a11yProps}
      {...props}
    >
      {icon && createElement(icon, { size: 15, className: 'shrink-0' })}
      {children ?? (
        <>
          <span>{label}</span>
          {count != null && <em>{count}</em>}
        </>
      )}
    </button>
  );
};

/**
 * Horizontal scrollable tablist container with Left/Right/Home/End keyboard navigation.
 */
export const FilterChipGroup = ({
  ariaLabel,
  className = '',
  role = 'tablist',
  children,
  ...props
}) => {
  const groupRef = useRef(null);
  const onKeyDown = useCallback((event) => {
    handleTabKeyDown(event, groupRef.current);
  }, []);

  return (
    <div
      ref={groupRef}
      role={role}
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={`qros-tk-chips min-w-0 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default FilterChip;
