interface RawBenchLogoProps {
  className?: string;
}

export function RawBenchLogo({ className = 'h-6 w-5' }: RawBenchLogoProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 120"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 50 14 L 86 35 V 85 L 50 106 L 14 85 V 35 Z" />
      <polyline points="36 52 46 61 36 70" />
      <line x1="54" y1="70" x2="66" y2="70" />
    </svg>
  );
}
