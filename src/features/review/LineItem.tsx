import type { ReactNode } from 'react';
import { Price } from '../../components/ui/Price';
import { QuantityStepper } from '../../components/ui/QuantityStepper';

interface LineItemProps {
  media: ReactNode;
  title: ReactNode;
  subtitle?: string;
  stepper?: {
    value: number;
    min: number;
    max: number;
    onChange: (next: number) => void;
    label: string;
  };
  price: number;
  compareAt?: number;
  priceSuffix?: string;
  freeLabel?: string;
  locale?: string;
  currency?: string;
}

export function LineItem({
  media,
  title,
  subtitle,
  stepper,
  price,
  compareAt,
  priceSuffix,
  freeLabel,
  locale,
  currency,
}: LineItemProps) {
  return (
    <div className="grid grid-cols-[36px_minmax(0,1fr)_auto_58px] items-center gap-2 py-[5px]">
      <div className="w-9 h-9 rounded bg-white flex items-center justify-center overflow-hidden shrink-0 [&_img]:w-[30px] [&_img]:h-[30px] [&_img]:object-contain">
        {media}
      </div>

      <div className="flex flex-col min-w-0">
        <span className="text-xs font-semibold text-ink leading-snug break-words">{title}</span>
        {subtitle && <span className="text-[11px] text-ink-muted leading-tight">{subtitle}</span>}
      </div>

      <div className="flex justify-end">
        {stepper && (
          <QuantityStepper
            value={stepper.value}
            min={stepper.min}
            max={stepper.max}
            onChange={stepper.onChange}
            label={stepper.label}
            size="sm"
          />
        )}
      </div>

      <div className="flex justify-end">
        <Price
          value={price}
          compareAt={compareAt}
          suffix={priceSuffix}
          freeLabel={freeLabel}
          layout="stacked"
          tone="review"
          locale={locale}
          currency={currency}
        />
      </div>
    </div>
  );
}
