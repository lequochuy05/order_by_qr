import { createElement, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { formatNumber } from '@shared/lib';

const getOptionValue = (option) => option?.id ?? option?.value ?? '';

/**
 * QROS-styled pill dropdown list with optional counts, active Forest/Lime
 * highlight, keyboard Escape support, and click-outside dismissal.
 */
const FilterDropdown = ({
  options = [],
  value,
  onChange,
  allValue = 'ALL',
  highlightFiltered = true,
  placeholder = '',
  icon = null,
  ariaLabel = 'Filter',
  align = 'right',
  fullWidth = false,
  disabled = false,
  onFocus,
  className = '',
  menuClassName = '',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeOption = options.find((opt) => String(getOptionValue(opt)) === String(value)) || options[0];
  const activeValue = activeOption ? getOptionValue(activeOption) : '';
  const isFiltered = highlightFiltered && Boolean(activeOption) && String(activeValue) !== String(allValue);
  const displayLabel = activeOption?.label || placeholder;

  return (
    <div ref={containerRef} className={`relative ${fullWidth ? 'w-full' : ''} ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onFocus={onFocus}
        onClick={() => {
          if (disabled) return;
          onFocus?.();
          setOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-extrabold transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${
          fullWidth ? 'w-full justify-between' : ''
        } ${
          isFiltered
            ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs'
            : open
              ? 'border-[var(--qros-forest)]/50 bg-[var(--qros-white)] text-[var(--qros-ink)] ring-2 ring-[var(--qros-lime)]/35'
              : 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {icon &&
            createElement(icon, {
              size: 14,
              className: isFiltered
                ? 'shrink-0 text-[var(--qros-lime)]'
                : 'shrink-0 text-[var(--qros-forest-ink)]',
            })}
          <span className={fullWidth ? 'truncate' : 'max-w-[160px] truncate'}>{displayLabel}</span>
        </span>

        <span className="flex shrink-0 items-center gap-1.5">
          {activeOption?.count != null && (
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-black ${
                isFiltered
                  ? 'bg-white/15 text-white'
                  : 'bg-[var(--qros-white)] text-[var(--qros-muted)]'
              }`}
            >
              {formatNumber(activeOption.count)}
            </span>
          )}
          <ChevronDown
            size={14}
            className={`shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>

      {open && options.length > 0 && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute z-40 mt-2 overflow-hidden rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 shadow-[0_18px_40px_rgba(23,72,42,0.16)] animate-in fade-in zoom-in-95 duration-150 ${
            align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right'
          } ${fullWidth ? 'min-w-full w-64 max-w-[calc(100vw-2rem)]' : 'w-60'} ${menuClassName}`}
        >
          <div className="custom-scrollbar max-h-64 space-y-1 overflow-y-auto">
            {options.map((option) => {
              const optionValue = getOptionValue(option);
              const selected = String(optionValue) === String(activeValue);
              return (
                <button
                  key={String(optionValue)}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange?.(optionValue);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-[15px] px-3 py-2 text-left text-xs font-extrabold transition ${
                    selected
                      ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs'
                      : 'text-[var(--qros-ink)] hover:bg-[var(--qros-cream)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Check
                      size={14}
                      className={selected ? 'shrink-0 opacity-100' : 'shrink-0 opacity-0'}
                    />
                    <span className="truncate">{option.label}</span>
                  </span>
                  {option.count != null && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-black ${
                        selected
                          ? 'bg-white/15 text-white'
                          : 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]'
                      }`}
                    >
                      {formatNumber(option.count)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterDropdown;
