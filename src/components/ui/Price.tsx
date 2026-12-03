import { formatMoney } from '../../utils/money';

interface PriceProps {
  value: number;
  compareAt?: number;
  suffix?: string;
  freeLabel?: string;
  layout?: 'inline' | 'stacked';
  tone?: 'card' | 'review' | 'total';
  locale?: string;
  currency?: string;
  className?: string;
}

const toneClasses = {
  card: {
    compareAt: 'text-strike-card text-[12px] md:text-[10px] lg:text-[14px] font-medium',
    current: 'text-ink text-[13px] md:text-[11px] lg:text-[15px] font-semibold',
  },
  review: {
    compareAt: 'text-ink-muted text-[11px] font-medium',
    current: 'text-brand text-xs font-bold',
  },
  total: {
    compareAt: 'text-ink-muted text-[17px] font-medium',
    current: 'text-brand text-[22px] font-extrabold tracking-tight',
  },
};

export function Price({
  value,
  compareAt,
  suffix = '',
  freeLabel = 'FREE',
  layout = 'inline',
  tone = 'card',
  locale = 'en-US',
  currency = 'USD',
  className = '',
}: PriceProps) {
  const showCompareAt = compareAt !== undefined && compareAt > value;
  const formattedValue =
    value === 0 ? freeLabel : `${formatMoney(value, locale, currency)}${suffix}`;
  const formattedCompareAt = showCompareAt
    ? `${formatMoney(compareAt, locale, currency)}${suffix}`
    : null;

  const layoutClass =
    layout === 'stacked'
      ? 'flex-col items-end gap-px'
      : 'flex-row items-baseline gap-1 lg:flex-col lg:items-end lg:gap-0';
  const styles = toneClasses[tone];

  return (
    <span className={`inline-flex tabular-nums ${layoutClass} ${className}`.trim()}>
      {formattedCompareAt && (
        <s className={`line-through ${styles.compareAt}`}>
          <span className="sr-only">Original price: </span>
          {formattedCompareAt}
        </s>
      )}
      <span className={styles.current}>{formattedValue}</span>
    </span>
  );
}
