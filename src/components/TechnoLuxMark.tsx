interface TechnoLuxMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
}

export function TechnoLuxMark({ className = '', size = 'md', subtitle }: TechnoLuxMarkProps) {
  const iconDim = size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-9 w-9' : 'h-7 w-7';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[21px]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className={`${iconDim} shrink-0 text-[var(--tl-gold)] transition-transform duration-200 group-hover:scale-105`}
      >
        <path
          d="M11 6.5H25L32 14.5L18 30.5L4 14.5L11 6.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M4 14.5H32"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        <path
          d="M11 6.5L13.5 14.5L18 30.5L22.5 14.5L25 6.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.7"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`font-serif-display ${textSize} font-semibold leading-none tracking-[-0.015em] text-[var(--tl-ink)]`}>
        Techno<span className="text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">Lux</span>
        {subtitle && (
          <span className="ml-2 font-sans text-xs font-medium tracking-wide text-[var(--tl-ink-muted)]">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
