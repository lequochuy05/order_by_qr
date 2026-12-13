import React from 'react';

const EmptyState = ({ icon: Icon, message, description, compact = false, className = '' }) => {
  return (
    <div
      className={`rounded-[24px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-white)] text-center font-semibold text-[var(--qros-muted)] transition-colors ${
        compact ? 'px-4 py-10' : 'px-6 py-20'
      } ${className}`}
    >
      {Icon && (
        <Icon
          size={compact ? 26 : 40}
          className={`mx-auto text-[var(--qros-forest-ink)] opacity-35 ${compact ? 'mb-2.5' : 'mb-4'}`}
        />
      )}
      <p className={compact ? 'text-sm font-extrabold text-[var(--qros-ink)]' : ''}>{message}</p>
      {description && <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">{description}</p>}
    </div>
  );
};

export default EmptyState;
