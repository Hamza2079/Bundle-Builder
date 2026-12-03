import type { ProductVariant } from '../../data/schema';

interface ChipGroupProps {
  options: ProductVariant[];
  value: string;
  onChange: (variantId: string) => void;
  label: string;
}

export function ChipGroup({ options, value, onChange, label }: ChipGroupProps) {
  return (
    <div className="flex flex-wrap gap-1.5 md:gap-1 lg:gap-1.5" role="radiogroup" aria-label={`${label} color options`}>
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            data-state={selected ? 'active' : 'inactive'}
            onClick={() => onChange(option.id)}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 md:px-1.5 md:py-0.5 lg:px-2 lg:py-1 text-[11px] md:text-[10px] lg:text-[11px] font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
              selected
                ? 'border-success bg-success-tint text-ink'
                : 'border-divider-subtle bg-white text-ink hover:border-divider'
            }`}
          >
            {option.swatch && (
              <img
                src={option.swatch}
                alt=""
                aria-hidden="true"
                className="w-3.5 h-3.5 md:w-3 md:h-3 lg:w-3.5 lg:h-3.5 object-contain shrink-0"
              />
            )}
            <span className="leading-none">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
