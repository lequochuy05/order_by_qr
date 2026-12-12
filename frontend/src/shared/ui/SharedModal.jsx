import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const SharedModal = ({
  isOpen,
  onClose,
  children,
  className = '',
  backdropClassName = 'bg-[var(--qros-backdrop)] backdrop-blur-sm transition-opacity',
  closeOnBackdrop = false,
  ariaLabel = 'Hộp thoại',
  placement = 'center',
}) => {
  const dialogRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    previouslyFocusedRef.current = document.activeElement;
    const dialog = dialogRef.current;
    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusableElements = () => Array.from(dialog?.querySelectorAll(focusableSelector) || []);
    const firstFocusable = focusableElements()[0];
    (firstFocusable || dialog)?.focus();

    const handleKeyDown = (event) => {
      const activeInsideDialog = dialog?.contains(document.activeElement);
      if (!activeInsideDialog) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key !== 'Tab') return;
      const elements = focusableElements();
      if (elements.length === 0) {
        event.preventDefault();
        dialog?.focus();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocusedRef.current?.focus?.();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const placementStyles = {
    center: {
      backdrop: 'items-center justify-center p-2 sm:p-4',
      panel:
        'max-h-[94dvh] w-[calc(100vw-1rem)] rounded-3xl p-4 animate-pop-in sm:max-h-[90vh] sm:w-[calc(100vw-2rem)] sm:p-6',
      defaultWidth: 'max-w-lg',
    },
    right: {
      backdrop: 'items-stretch justify-end p-0',
      panel:
        'h-full w-full rounded-none border-l border-[var(--qros-line)] p-0 animate-in slide-in-from-right duration-300 sm:rounded-l-[28px]',
      defaultWidth: 'max-w-md',
    },
    bottom: {
      backdrop: 'items-end justify-center p-0 sm:p-4',
      panel:
        'max-h-[88dvh] w-full rounded-t-[2rem] p-0 animate-in slide-in-from-bottom duration-300 sm:rounded-[2rem]',
      defaultWidth: 'max-w-md',
    },
  };
  const styles = placementStyles[placement] || placementStyles.center;
  const resolvedMaxWidth = className.includes('max-w-') ? '' : styles.defaultWidth;

  const modalNode = (
    <div
      className={`fixed inset-0 z-[120] flex animate-in fade-in duration-200 ${styles.backdrop} ${backdropClassName}`}
      onMouseDown={() => {
        if (closeOnBackdrop) onCloseRef.current?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        tabIndex={-1}
        className={`qros-modal-shell flex min-w-0 flex-col overflow-hidden rounded-[28px] border shadow-[var(--qros-modal-shadow)] transition-colors ${resolvedMaxWidth} ${styles.panel} ${className}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalNode, document.body);
  }
  return modalNode;
};

export default SharedModal;
