import React from 'react';

const EmptyState = ({ icon: Icon, message, className = '' }) => {
  return (
    <div
      className={`rounded-[24px] border border-dashed border-[var(--qros-line)] bg-[var(--qros-white)] py-20 text-center font-semibold text-[var(--qros-muted)] transition-colors ${className}`}
    >
      {Icon && <Icon size={40} className="mx-auto mb-4 text-[var(--qros-forest-ink)] opacity-35" />}
      {message}
    </div>
  );
};

export default EmptyState;
