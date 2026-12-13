export const QROS_CHART_COLORS = [
  'var(--qros-chart-series-1)', // Forest (Dark: Lime)
  'var(--qros-chart-series-2)', // Orange (Dark: Warm Coral)
  'var(--qros-chart-series-3)', // Lime
  'var(--qros-chart-series-4)', // Warm Amber
  'var(--qros-chart-series-5)', // Deep Moss (Dark: Emerald)
  'var(--qros-chart-series-6)', // Golden Saffron
  'var(--qros-chart-series-7)', // Olive
  'var(--qros-chart-series-8)', // Terracotta
];

export const QROS_CHART_THEME = {
  gridStroke: 'var(--qros-line)',
  axisTick: {
    fontSize: 11,
    fill: 'var(--qros-muted)',
    fontFamily: 'Montserrat, sans-serif',
  },
  axisTickBold: {
    fontSize: 12,
    fill: 'var(--qros-ink)',
    fontWeight: 600,
    fontFamily: 'Montserrat, sans-serif',
  },
  tooltipContentStyle: {
    borderRadius: 16,
    border: '1px solid var(--qros-line)',
    backgroundColor: 'var(--qros-white)',
    color: 'var(--qros-ink)',
    boxShadow: '0 10px 24px rgba(0, 0, 0, 0.18)',
  },
  tooltipLabelStyle: {
    color: 'var(--qros-ink)',
    fontWeight: 700,
  },
  tooltipItemStyle: {
    color: 'var(--qros-ink)',
  },
  cursorFill: 'rgba(195, 214, 47, 0.08)',
  axisColor: 'var(--qros-muted)',
  neutralStroke: 'var(--qros-chart-neutral)',
  primary: 'var(--qros-chart-primary)',
  accent: 'var(--qros-chart-accent)',
  lime: 'var(--qros-lime)',
  dotStroke: 'var(--qros-white)',
};
