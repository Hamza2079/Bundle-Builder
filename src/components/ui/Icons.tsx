import type { StepIcon } from '../../data/schema';

export function StepCategoryIcon({ icon, className }: { icon: StepIcon; className?: string }) {
  switch (icon) {
    case 'camera':
      return (
        <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="3" width="16" height="15" rx="3.5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="10.5" r="3.2" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="10.5" r="1" fill="currentColor" />
          <path d="M8 21H16M12 18V21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'shield':
      return (
        <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3L19.5 6V11.5C19.5 16.2 16.3 20.1 12 21.5C7.7 20.1 4.5 16.2 4.5 11.5V6L12 3Z"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sensor':
      return (
        <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="8.5" y="4" width="7" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="7" r="1" fill="currentColor" />
          <path d="M6.5 13C8.2 14.5 10 15.2 12 15.2C14 15.2 15.8 14.5 17.5 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M4 16.5C6.4 18.6 9.1 19.6 12 19.6C14.9 19.6 17.6 18.6 20 16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'grid':
      return (
        <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3L15 6H9L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="4.5" y="9" width="3.5" height="3.5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
          <rect x="10.25" y="9" width="3.5" height="3.5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
          <rect x="16" y="9" width="3.5" height="3.5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
          <rect x="4.5" y="15" width="3.5" height="3.5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
          <rect x="10.25" y="15" width="3.5" height="3.5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
          <rect x="16" y="15" width="3.5" height="3.5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
  }
}

export function TruckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="26" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true">
      <rect x="4" y="3" width="14" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M18 6H22.5L25.5 10V14H18V6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="9.5" cy="15.5" r="2.2" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="21.5" cy="15.5" r="2.2" fill="#FFFFFF" stroke="currentColor" strokeWidth="1.7" />
      <path d="M1 7H5M2 10.5H5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronIcon({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      className={className}
      width="12"
      height="8"
      viewBox="0 0 12 8"
      fill="none"
      aria-hidden="true"
      style={{
        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: 'transform 180ms ease',
      }}
    >
      <path d="M6 7.2L0.8 1.6H11.2L6 7.2Z" fill="currentColor" />
    </svg>
  );
}
