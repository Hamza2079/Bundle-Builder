import { useEffect, useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { TruckIcon } from '../../components/ui/Icons';
import { Price } from '../../components/ui/Price';
import { useBundle } from '../../store/context';
import { saveBundleState } from '../../store/persistence';
import { selectFinancingMonthly } from '../../store/selectors';
import { formatMoney } from '../../utils/money';
import { LineItem } from './LineItem';

function renderProductTitle(
  title: string,
  accent?: string,
  required?: boolean,
  requiredSuffix?: string,
) {
  let base: React.ReactNode = title;
  if (accent && title.includes(accent)) {
    const idx = title.indexOf(accent);
    base = (
      <>
        {title.slice(0, idx)}
        <span className="text-brand">{accent}</span>
        {title.slice(idx + accent.length)}
      </>
    );
  }
  if (!required) return base;
  return (
    <>
      {base} {requiredSuffix}
    </>
  );
}

export function ReviewPanel() {
  const { catalog, state, dispatch, groups, totals } = useBundle();
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const monthlyAmount = selectFinancingMonthly(catalog, totals.subtotal);
  const financingText = `${catalog.financing.prefix} ${formatMoney(monthlyAmount, catalog.locale, catalog.currency)}${catalog.financing.suffix}`;
  const savingsText = catalog.copy.savings.replace(
    '{amount}',
    formatMoney(totals.savings, catalog.locale, catalog.currency),
  );

  const handleSave = () => {
    const ok = saveBundleState(state);
    setFeedback(ok ? catalog.copy.saved : 'Unable to save in this browser.');
  };

  const handleCheckout = () => {
    setFeedback(catalog.copy.checkoutConfirmation);
  };

  return (
    <aside
      aria-label={catalog.copy.reviewTitle}
      className="bg-panel rounded-lg p-5 md:p-6 lg:p-5"
    >
      <div className="flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <p className="m-0  text-[11px] font-semibold tracking-[0.08em] uppercase text-ink-muted md:hidden lg:block">
            {catalog.copy.reviewEyebrow}
          </p>
          <h2 className="m-0 text-[22px] font-bold text-ink leading-tight">
            {catalog.copy.reviewTitle}
          </h2>
          <p className="m-0 pb-2 text-sm border-b border-divider text-ink-secondary leading-relaxed">
            {catalog.copy.reviewSubtitle}
          </p>
        </header>

        {/* Mobile & Desktop: stacked; Tablet (md to lg): 2-column summary */}
        <div className="flex flex-col gap-4 md:grid md:grid-cols-[1.15fr_0.85fr] md:gap-8 md:items-start lg:flex lg:flex-col lg:gap-4">
          <div className="flex flex-col gap-3 w-full">
            {groups.map(({ config, lines }) => (
              <section key={config.id} aria-label={config.label} className="flex pb-2 border-b border-divider flex-col gap-1">
                <h3 className="m-0 pb-1 text-[10px] font-bold tracking-[0.08em] uppercase text-ink-subtle">
                  <span className={config.labelCompact ? 'hidden md:inline' : ''}>
                    {config.label}
                  </span>
                  {config.labelCompact && (
                    <span className="md:hidden">{config.labelCompact}</span>
                  )}
                </h3>
                <div className="flex flex-col">
                  {lines.map((line) => {
                    const hasMultipleVariants = line.product.variants.length > 1;
                    const thumbSrc = line.variant.image ?? line.product.image;
                    const itemLabel = hasMultipleVariants
                      ? `${line.product.title} (${line.variant.label})`
                      : line.product.title;

                    return (
                      <LineItem
                        key={line.key}
                        media={<img src={thumbSrc} alt="" aria-hidden="true" />}
                        title={renderProductTitle(
                          line.product.title,
                          line.product.titleAccent,
                          line.product.required,
                          catalog.copy.requiredSuffix,
                        )}
                        subtitle={hasMultipleVariants ? line.variant.label : undefined}
                        stepper={
                          line.showStepper
                            ? {
                                value: line.qty,
                                min: line.minQty,
                                max: line.maxQty,
                                onChange: (qty) => dispatch({ type: 'setQty', key: line.key, qty }),
                                label: itemLabel,
                              }
                            : undefined
                        }
                        price={line.linePrice}
                        compareAt={line.lineCompareAt}
                        priceSuffix={line.product.priceSuffix}
                        freeLabel={catalog.copy.free}
                        locale={catalog.locale}
                        currency={catalog.currency}
                      />
                    );
                  })}
                </div>
              </section>
            ))}

            <div >
              <LineItem
                media={<TruckIcon className="text-success" />}
                title={catalog.shipping.label}
                price={catalog.shipping.price}
                compareAt={catalog.shipping.compareAt}
                freeLabel={catalog.copy.free}
                locale={catalog.locale}
                currency={catalog.currency}
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full">
            {/* Seal + Returns copy (tablet) + Financing/Total */}
            <div className="flex items-center justify-between gap-3 md:grid md:grid-cols-[72px_1fr] lg:flex lg:items-center lg:justify-between">
              <img
                src={catalog.guarantee.badgeImage}
                alt="100% satisfaction guarantee"
                className="w-16 h-16 md:w-[72px] md:h-[72px] lg:w-16 lg:h-16 shrink-0"
              />
              <div className="hidden md:block lg:hidden">
                <p className="m-0 mb-0.5 text-[13px] font-bold text-ink">
                  {catalog.guarantee.title}
                </p>
                <p className="m-0 text-xs text-ink-secondary leading-snug">
                  {catalog.guarantee.body}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5 md:col-span-full md:flex-row md:items-center md:justify-between md:pt-2 lg:flex-col lg:items-end lg:pt-0">
                {monthlyAmount > 0 && <Badge size="md">{financingText}</Badge>}
                <Price
                  value={totals.subtotal}
                  compareAt={totals.compareAtTotal}
                  freeLabel={catalog.copy.free}
                  layout="inline"
                  tone="total"
                  locale={catalog.locale}
                  currency={catalog.currency}
                />
              </div>
            </div>

            {totals.hasSavings && (
              <p className="m-0 text-center text-xs font-bold text-success" role="status">
                {savingsText}
              </p>
            )}

            <div className="flex flex-col items-center gap-2">
              <Button variant="solid" fullWidth onClick={handleCheckout}>
                {catalog.copy.checkout}
              </Button>
              <Button variant="link" onClick={handleSave} className="italic">
                {catalog.copy.save}
              </Button>
            </div>

            {feedback && (
              <p
                className="m-0 py-2 px-3 rounded bg-white border border-success text-ink text-xs font-medium text-center"
                role="status"
                aria-live="polite"
              >
                {feedback}
              </p>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
