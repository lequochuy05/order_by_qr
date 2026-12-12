export const QROS_CHART_COLORS = [
  '#17482A', // Forest
  '#C4471A', // Orange
  '#C3D62F', // Lime
  '#E07A3A', // Warm Amber
  '#2E6F46', // Deep Moss
  '#D9A726', // Golden Saffron
  '#6B8E23', // Olive
  '#8C3414', // Terracotta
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
  primary: 'var(--qros-chart-primary)',
  accent: 'var(--qros-chart-accent)',
  lime: 'var(--qros-lime)',
  dotStroke: 'var(--qros-white)',
};
