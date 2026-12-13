import { createElement, useCallback, useRef } from 'react';

/**
 * Shared accessible segmented tab control with keyboard arrow navigation and focus-visible rings.
 */
const SegmentedTabs = ({
  options = [],
  value,
  onChange,
  ariaLabel,
  size = 'sm',
  className = '',
}) => {
  const listRef = useRef(null);

  const handleKeyDown = useCallback((event) => {
    const container = listRef.current;
    if (!container) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;

    const tabs = Array.from(container.querySelectorAll('[role="tab"]:not([disabled])'));
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1 || tabs.length === 0) return;

    event.preventDefault();
    let nextIdx = idx;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = tabs.length - 1;

    tabs[nextIdx]?.focus();
    tabs[nextIdx]?.click();
  }, []);

  const buttonSizeClass = size === 'xs' ? '!px-3 !py-1 !text-[11px]' : '!px-3.5 !py-1.5 !text-xs';

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`qros-admin-seg inline-flex !p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={opt.disabled}
            onClick={() => onChange?.(opt.id)}
            className={`${buttonSizeClass} ${active ? 'on' : ''}`}
          >
            {opt.icon && createElement(opt.icon, { size: 14, className: 'shrink-0' })}
            <span>{opt.label}</span>
            {opt.count != null && (
              <span className="ml-0.5 text-[10px] font-extrabold opacity-80">{opt.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default SegmentedTabs;
