const QrosBrandLogo = ({ size, className = '', withLimeBorder = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    className={`shrink-0 ${className}`.trim()}
    role="img"
    aria-label="QROS"
  >
    <rect
      width="64"
      height="64"
      rx="18"
      fill="#C4471A"
      stroke={withLimeBorder ? '#C3D62F' : undefined}
      strokeWidth={withLimeBorder ? 3 : undefined}
    />
    <circle cx="29" cy="29" r="17" fill="none" stroke="#FBF5E6" strokeWidth="8" />
    <rect x="22" y="22" width="7" height="7" rx="2" fill="#FBF5E6" />
    <rect x="31" y="22" width="7" height="7" rx="2" fill="#FBF5E6" />
    <rect x="22" y="31" width="7" height="7" rx="2" fill="#FBF5E6" />
    <rect x="31" y="31" width="7" height="7" rx="2" fill="#C3D62F" />
    <path
      d="M41 37l12 12M36 42l12 12"
      stroke="#C3D62F"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

export default QrosBrandLogo;
