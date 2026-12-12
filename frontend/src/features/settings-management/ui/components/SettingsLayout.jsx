const SettingsLayout = ({ title, subtitle, tabs, activeTabId, onTabChange, children }) => (
  <div className="grid w-full min-w-0 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
    <aside className="qros-admin-tray min-w-0 space-y-4 transition-colors">
      <div className="px-2 py-1">
        <p className="qros-tk-ph-sc">Cấu hình hệ thống</p>
        <h1 className="[font-family:var(--qros-font-head)] text-2xl font-normal uppercase tracking-[0.01em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          {title}
        </h1>
        <p className="mt-1 text-xs font-medium text-[var(--qros-muted)]">{subtitle}</p>
      </div>
      <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTabId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex min-w-0 w-full items-center gap-2.5 rounded-full px-4 py-2.5 text-left text-xs font-bold transition-all sm:text-sm ${
                selected
                  ? 'bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-sm'
                  : 'text-[var(--qros-muted)] hover:bg-[var(--qros-cream)] hover:text-[var(--qros-ink)]'
              }`}
            >
              <Icon className="shrink-0" size={18} />
              <span className="min-w-0 truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>

    <main className="qros-admin-tray min-w-0 sm:!p-8 transition-colors">{children}</main>
  </div>
);

export default SettingsLayout;
