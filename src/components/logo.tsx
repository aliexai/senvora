type LogoProps = {
  size?: number;
  className?: string;
  showWordmark?: boolean;
  wordmarkColor?: string;
  subColor?: string;
};

/**
 * SENVORA circuit-hexagon mark — hand-drawn vector, scales cleanly
 * from 20px favicon to a 200px hero lockup.
 */
export function LogoMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="SENVORA circuit symbol"
      className={className}
    >
      <g
        stroke="#00C9E8"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      >
        <path d="M32 4 L56 18 L56 46 L32 60 L8 46 L8 18 Z" strokeWidth="4.4" />
        <path d="M16 42.5 L27 36.1 L27 23.3 L37.5 17.2" />
        <path d="M48 25 L37 31.4 L37 44.2 L26.5 50.3" />
        <path d="M32 31.5 L32 41" />
      </g>
      <g stroke="#00C9E8" strokeWidth="3" fill="none">
        <circle cx="16" cy="42.5" r="4.6" />
        <circle cx="37.5" cy="17.2" r="4.6" />
        <circle cx="48" cy="25" r="4.6" />
        <circle cx="26.5" cy="50.3" r="4.6" />
        <circle cx="32" cy="31.5" r="3.6" />
      </g>
    </svg>
  );
}

export function Logo({
  size = 34,
  className = "",
  showWordmark = true,
  wordmarkColor = "text-ink",
  subColor = "text-mute",
}: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display text-[1.05rem] font-600 tracking-[0.26em] ${wordmarkColor}`}
            style={{ fontWeight: 600 }}
          >
            SENVORA
          </span>
          <span className={`label mt-1 text-[0.5rem] tracking-[0.34em] ${subColor}`}>TECHNOLOGIES</span>
        </span>
      )}
    </span>
  );
}

export default Logo;
