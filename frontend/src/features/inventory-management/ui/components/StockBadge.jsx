const StockBadge = ({ item }) => {
  if (item.active === false)
    return (
      <span className="shrink-0 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
        Tạm ngưng
      </span>
    );
  if (item.outOfStock)
    return (
      <span className="shrink-0 rounded-full border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-orange)]">
        Hết hàng
      </span>
    );
  if (item.lowStock)
    return (
      <span className="shrink-0 rounded-full border border-amber-400/50 bg-amber-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
        Sắp hết
      </span>
    );
  return (
    <span className="shrink-0 rounded-full border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/35 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
      Ổn định
    </span>
  );
};

export default StockBadge;
