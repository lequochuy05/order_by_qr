import { useId } from 'react';

/**
 * Repeating line-art food SVG pattern (bowl, bun, shrimp, citrus, leaf, spoon & fork, burger).
 * Icons ~20-24px spaced ~50px apart on a staggered 150x150 tile.
 */
const FoodPatternBackground = ({
  strokeColor = 'rgba(23, 72, 42, 0.12)',
  opacity = 1,
  className = '',
}) => {
  const rawId = useId();
  const patternId = `qros-food-pattern-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden="true"
      style={opacity === 1 ? undefined : { opacity }}
    >
      <defs>
        <pattern
          id={patternId}
          width="150"
          height="150"
          patternUnits="userSpaceOnUse"
        >
          <g
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Row 1 (~y=22): Bowl with chopsticks */}
            <g transform="translate(14, 12)">
              <path d="M2 12h18a9 9 0 0 1-18 0Z" />
              <path d="M7 21h8" />
              <path d="M12 12 19 3" />
              <path d="M15 12 22 5" />
              <path d="M6 8c0-1.5 1-2 1-3.5" />
              <path d="M10 8c0-1.5 1-2 1-3.5" />
            </g>

            {/* Row 1 (~x=72): Citrus / lemon slice */}
            <g transform="translate(66, 14)">
              <circle cx="11" cy="11" r="9.5" />
              <circle cx="11" cy="11" r="7" />
              <path d="M11 4v14M4 11h14M6 6l10 10M16 6 6 16" />
            </g>

            {/* Row 1 (~x=122): Leaf sprig */}
            <g transform="translate(118, 12)">
              <path d="M3 19c4-7 10-12 17-15-1 8-6 14-14 15Z" />
              <path d="M3 19 16 7" />
              <path d="M10 13l4-1M8 15l1-4" />
            </g>

            {/* Row 2 (~y=70): Bread / bun with score marks */}
            <g transform="translate(36, 62)">
              <ellipse cx="12" cy="11" rx="10.5" ry="6.5" />
              <path d="M7 8.5c1 1.5 1 3.5 0 5M12 7.5c1 2 1 5 0 7M17 8.5c1 1.5 1 3.5 0 5" />
            </g>

            {/* Row 2 (~x=96): Shrimp */}
            <g transform="translate(92, 60)">
              <path d="M18 11c0-4.5-3.8-8-8.5-8C5 3 2 6.5 2 10.5c0 3 2 5 4.5 5 2 0 3.5-1.4 3.5-3.2 0-1.6-1.2-2.8-2.8-2.8" />
              <path d="M18 11l3-2.5M18 11l3 2.5" />
              <path d="M8 3.5 5 1M11 3.5l-1-2.5" />
            </g>

            {/* Row 3 (~y=118): Spoon & fork */}
            <g transform="translate(16, 112)">
              <path d="M6 2v7c0 1.8-1.5 3-3 3v0c-1.5 0-3-1.2-3-3V2" transform="translate(2, 0)" />
              <path d="M5 2v20" />
              <path d="M16 11v11" />
              <ellipse cx="16" cy="6.5" rx="3" ry="4.5" />
            </g>

            {/* Row 3 (~x=72): Burger / sandwich */}
            <g transform="translate(68, 114)">
              <path d="M2 10a9 7 0 0 1 18 0Z" />
              <path d="M1.5 13.5c2 1.2 4-1.2 6 0s4-1.2 6 0 4-1.2 6 0" />
              <path d="M3 16.5h16a2 2 0 0 1-2 2.5H5a2 2 0 0 1-2-2.5Z" />
            </g>

            {/* Row 3 (~x=124): Dumpling / dimsum */}
            <g transform="translate(118, 114)">
              <path d="M2 15c0-6 4.5-10 10-10s10 4 10 10c0 2-4.5 3-10 3s-10-1-10-3Z" />
              <path d="M8 6l1 4M12 5v5M16 6l-1 4" />
            </g>
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
};

export default FoodPatternBackground;
