import { memo } from 'react';
import { Badge } from '../../components/ui/Badge';
import { ChipGroup } from '../../components/ui/ChipGroup';
import { Price } from '../../components/ui/Price';
import { QuantityStepper } from '../../components/ui/QuantityStepper';
import { useBundle } from '../../store/context';
import { getProductBounds, makeLineKey } from '../../store/reducer';
import {
  selectActiveVariantId,
  selectCardQty,
  selectProductTotalQty,
} from '../../store/selectors';

interface ProductCardProps {
  productId: string;
}

function renderTitle(title: string, accent?: string) {
  if (!accent || !title.includes(accent)) return title;
  const idx = title.indexOf(accent);
  return (
    <>
      {title.slice(0, idx)}
      <span className="text-brand">{accent}</span>
      {title.slice(idx + accent.length)}
    </>
  );
}

export const ProductCard = memo(function ProductCard({ productId }: ProductCardProps) {
  const { catalog, state, dispatch } = useBundle();
  const product = catalog.products[productId];
  if (!product) return null;

  const activeVariantId = selectActiveVariantId(catalog, state, productId);
  const activeVariant =
    product.variants.find((v) => v.id === activeVariantId) ?? product.variants[0];
  const cardQty = selectCardQty(catalog, state, productId);
  const totalQty = selectProductTotalQty(catalog, state, productId);
  const isSelected = totalQty > 0;
  const { min, max } = getProductBounds(product, catalog);
  const lineKey = makeLineKey(product.id, activeVariant.id);

  const imageSrc = activeVariant.image ?? product.image;
  const hasVariants = product.variants.length > 1;
  const stepperLabel = hasVariants ? `${product.title} (${activeVariant.label})` : product.title;

  return (
    <article
      aria-label={product.title}
      data-selected={isSelected ? 'true' : 'false'}
      className={`relative bg-white rounded-[10px] shadow-[0_1px_3px_rgba(11,13,16,0.04)] transition-colors
        grid grid-cols-[88px_1fr] gap-3 p-3.5
        md:flex md:flex-col md:p-2.5 md:gap-2
        lg:grid lg:grid-cols-[96px_1fr] lg:p-4 lg:gap-3
        ${isSelected ? 'border-[1.5px] border-brand' : 'border border-transparent'}`}
    >
      <div className="relative flex items-center justify-center min-h-[88px] md:min-h-[84px] lg:min-h-[112px]">
        {product.badge && (
          <Badge size="sm" className="absolute top-0 left-0 z-10">
            {product.badge}
          </Badge>
        )}
        <img
          src={imageSrc}
          alt={product.title}
          className="w-[82px] h-[82px] md:w-[72px] md:h-[72px] lg:w-[88px] lg:h-[88px] object-contain"
        />
      </div>

      <div className="flex flex-col justify-between gap-2 min-w-0 flex-1">
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-[13px] md:text-[12px] lg:text-[13px] font-bold text-ink leading-snug">
            {renderTitle(product.title, product.titleAccent)}
            {product.required && (
              <span className="font-medium text-ink-muted"> {catalog.copy.requiredSuffix}</span>
            )}
          </h3>
          <p className="m-0 text-sm md:text-[10.5px] lg:text-sm text-ink-secondary leading-snug">
            {product.description}{' '}
            <a
              href={product.learnMoreUrl}
              onClick={(e) => {
                if (product.learnMoreUrl === '#') e.preventDefault();
              }}
              className="text-link underline underline-offset-2 whitespace-nowrap rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              {catalog.copy.learnMore}
            </a>
          </p>
        </div>

        {hasVariants && (
          <div className="flex">
            <ChipGroup
              options={product.variants}
              value={activeVariant.id}
              onChange={(variantId) =>
                dispatch({ type: 'selectVariant', productId: product.id, variantId })
              }
              label={product.title}
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-1.5 md:gap-1 mt-auto pt-1 flex-nowrap">
          <QuantityStepper
            value={cardQty}
            min={min}
            max={max}
            onChange={(qty) => dispatch({ type: 'setQty', key: lineKey, qty })}
            label={stepperLabel}
            size="md"
          />
          <Price
            value={product.price}
            compareAt={product.compareAt}
            suffix={product.priceSuffix}
            freeLabel={catalog.copy.free}
            layout="inline"
            tone="card"
            locale={catalog.locale}
            currency={catalog.currency}
          />
        </div>
      </div>
    </article>
  );
});
