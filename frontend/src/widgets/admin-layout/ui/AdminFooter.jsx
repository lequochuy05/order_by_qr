import React from 'react';

const AdminFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="flex min-h-14 w-full min-w-0 flex-col items-center justify-between border-t border-[var(--qros-line)] bg-[var(--qros-white)]/85 px-4 py-3 text-xs text-[var(--qros-muted)] backdrop-blur-sm transition-colors sm:px-8 md:flex-row">
      <div className="flex items-center gap-1.5 font-medium">
        <span>© {currentYear}</span>
        <span className="qros-admin-head text-sm text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          QROS
        </span>
        <span className="opacity-50">•</span>
        <span>Hệ thống Gọi món bằng QR</span>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-[var(--qros-muted)]">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <span className="h-2 w-2 rounded-full bg-[var(--qros-forest)] dark:bg-[var(--qros-lime)]" />
          liên hệ:{' '}
          <a href="mailto: wuchuy05.dev@gmail.com" className="hover:underline">
            support@qros.com
          </a>
        </span>
      </div>
    </footer>
  );
};

export default AdminFooter;
