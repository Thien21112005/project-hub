import { cn } from '@renderer/lib/utils';

interface ProjectHubLogoProps {
  className?: string;
}

export function ProjectHubLogo({ className }: ProjectHubLogoProps): JSX.Element {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn('h-8 w-8 shrink-0', className)}
    >
      <defs>
        <linearGradient id="ph-logo-bg" x1="8" y1="6" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#292421" />
          <stop offset="100%" stopColor="#171412" />
        </linearGradient>
        <linearGradient id="ph-logo-terra" x1="14" y1="16" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2784B" />
          <stop offset="100%" stopColor="#D94E1F" />
        </linearGradient>
        <linearGradient id="ph-logo-teal" x1="34" y1="26" x2="52" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0F8B7D" />
        </linearGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="url(#ph-logo-bg)"
        stroke="#3D3631"
        strokeWidth="1.5"
      />
      <path d="M14 20H50M14 44H50" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" />
      <path d="M22 12V52M42 12V52" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" />

      <path
        d="M15 21C15 18.7909 16.7909 17 19 17H27.2C28.2 17 29.15 17.42 29.82 18.15L32.1 20.6H45C47.2091 20.6 49 22.3909 49 24.6V30.5H33.5C30.4624 30.5 28 32.9624 28 36V47H19C16.7909 47 15 45.2091 15 43V21Z"
        fill="url(#ph-logo-terra)"
      />
      <path
        d="M19 23.5H29.5"
        stroke="#FFF4EE"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <rect x="31" y="33.5" width="18" height="13.5" rx="4" fill="url(#ph-logo-teal)" />
      <path
        d="M35.5 40.25L38.5 43L44.5 37.5"
        stroke="#0E2A27"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle cx="21.5" cy="34" r="2.75" fill="#FAF8F4" />
      <circle cx="21.5" cy="41.5" r="2" fill="#FBBF24" />
      <path
        d="M24.25 34H28"
        stroke="#FAF8F4"
        strokeOpacity="0.7"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      <path
        d="M44.5 11.5L46.4 14.6L49.5 16.5L46.4 18.4L44.5 21.5L42.6 18.4L39.5 16.5L42.6 14.6L44.5 11.5Z"
        fill="#FBBF24"
      />
    </svg>
  );
}

