interface BrandMarkProps {
  size?: number;
  className?: string;
  primaryColor?: string;
  accentColor?: string;
}

/**
 * Original geometric monogram for the provisional Angolan academic platform.
 * Combines two balanced open-book leaves with a subtle compass horizon arc.
 */
export function BrandMark({
  size = 28,
  className = '',
  primaryColor = 'currentColor',
  accentColor = '#D97706',
}: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill={primaryColor} fillOpacity="0.1" />
      <path
        d="M8 12.5C11.2 11.3 14.8 11.8 18 14C21.2 11.8 24.8 11.3 28 12.5V25.5C24.8 24.4 21.2 24.8 18 26.8C14.8 24.8 11.2 24.4 8 25.5V12.5Z"
        stroke={primaryColor}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M18 14V26.8" stroke={primaryColor} strokeWidth="2.1" strokeLinecap="round" />
      <path
        d="M14.2 10.6C15.1 8.8 16.5 7.9 18 7.9C19.5 7.9 20.9 8.8 21.8 10.6"
        stroke={accentColor}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
