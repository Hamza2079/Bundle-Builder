import { Button } from '../../components/ui/Button';
import { ChevronIcon, StepCategoryIcon } from '../../components/ui/Icons';
import type { StepConfig } from '../../data/schema';
import { useBundle } from '../../store/context';
import { selectNextStep } from '../../store/selectors';
import { ProductCard } from './ProductCard';

interface AccordionStepProps {
  step: StepConfig;
  index: number;
  totalSteps: number;
}

export function AccordionStep({ step, index, totalSteps }: AccordionStepProps) {
  const { catalog, state, dispatch, selectedCountByStep } = useBundle();
  const isOpen = state.openStep === step.id;
  const selectedCount = selectedCountByStep[step.id] ?? 0;
  const nextStep = selectNextStep(catalog, step.id);

  const eyebrow = catalog.copy.stepEyebrow
    .replace('{n}', String(index + 1))
    .replace('{total}', String(totalSteps));
  const selectedText = catalog.copy.selectedCount.replace('{n}', String(selectedCount));
  const panelId = `step-panel-${step.id}`;
  const headerId = `step-header-${step.id}`;

  return (
    <section
      data-open={isOpen ? 'true' : 'false'}
      aria-labelledby={headerId}
      className={`rounded-lg transition-colors ${
        isOpen ? 'bg-panel px-4 py-4 md:px-5 md:py-4' : 'bg-transparent pt-2'
      }`}
    >
      <div className="pb-2 border-b border-divider">
        <p className="m-0 text-[11px] font-semibold tracking-[0.08em] uppercase text-ink-muted">
          {eyebrow}
        </p>
      </div>

      <button
        id={headerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => dispatch({ type: 'openStep', stepId: step.id })}
        className={`w-full flex items-center justify-between gap-3 py-3 bg-transparent border-0 cursor-pointer text-left text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-sm ${
          isOpen ? '' : 'border-b border-divider'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <StepCategoryIcon icon={step.icon} className="text-ink-secondary shrink-0" />
          <span className="text-[18px] font-bold text-ink leading-tight">{step.title}</span>
        </span>

        <span className="inline-flex items-center gap-2 shrink-0">
          <span
            className={`text-xs font-semibold text-brand ${
              isOpen ? '' : 'md:hidden'
            }`}
          >
            {selectedText}
          </span>
          <ChevronIcon
            open={isOpen}
            className={isOpen ? 'text-brand' : 'text-brand md:text-ink'}
          />
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden min-h-0">
          <div
            className="grid grid-cols-1 gap-3 pt-3 md:grid-cols-[repeat(auto-fit,minmax(160px,1fr))] md:gap-2.5 lg:grid-cols-2 lg:gap-3 lg:[&>*:last-child:nth-child(odd)]:col-span-full lg:[&>*:last-child:nth-child(odd)]:justify-self-center lg:[&>*:last-child:nth-child(odd)]:w-[calc(50%-0.375rem)]"
          >
            {step.productIds.map((productId) => (
              <div key={productId} className="min-w-0 grid">
                <ProductCard productId={productId} />
              </div>
            ))}
          </div>

          {nextStep && (
            <div className="flex justify-center mt-5">
              <Button
                variant="outline"
                onClick={() => dispatch({ type: 'openStep', stepId: nextStep.id })}
              >
                {catalog.copy.next.replace('{title}', nextStep.title)}
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
