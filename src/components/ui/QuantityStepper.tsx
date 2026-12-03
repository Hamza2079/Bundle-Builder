interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (nextValue: number) => void;
  label: string;
  size?: 'sm' | 'md';
}

export function QuantityStepper({
  value,
  min = 0,
  max = 10,
  onChange,
  label,
  size = 'md',
}: QuantityStepperProps) {
  const canDecrease = value > min;
  const canIncrease = value < max;

  const btnSize =
    size === 'sm'
      ? 'w-[22px] h-[22px] text-[13px]'
      : 'w-6 h-6 text-sm md:w-5 md:h-5 md:text-xs lg:w-6 lg:h-6 lg:text-sm';
  const valSize =
    size === 'sm'
      ? 'text-xs min-w-4'
      : 'text-[13px] min-w-[18px] md:text-xs md:min-w-3.5 lg:text-[13px] lg:min-w-[18px]';
  const gapSize = size === 'sm' ? 'gap-1' : 'gap-2 md:gap-1 lg:gap-2';

  const btnBase =
    'inline-flex items-center justify-center rounded border border-divider-subtle bg-white text-ink font-semibold leading-none cursor-pointer transition-colors hover:bg-subtle hover:border-divider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:bg-disabled disabled:border-disabled disabled:text-ink-subtle disabled:cursor-not-allowed';

  return (
    <div
      className={`inline-flex items-center ${gapSize}`}
      role="group"
      aria-label={`${label} quantity`}
    >
      <button
        type="button"
        className={`${btnBase} ${btnSize}`}
        disabled={!canDecrease}
        onClick={() => onChange(value - 1)}
        aria-label={`Decrease quantity of ${label}`}
      >
        −
      </button>
      <span
        className={`text-center font-semibold tabular-nums text-ink ${valSize}`}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className={`${btnBase} ${btnSize}`}
        disabled={!canIncrease}
        onClick={() => onChange(value + 1)}
        aria-label={`Increase quantity of ${label}`}
      >
        +
      </button>
    </div>
  );
}
