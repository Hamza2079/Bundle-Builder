import { AccordionStep } from './features/builder/AccordionStep';
import { ReviewPanel } from './features/review/ReviewPanel';
import { BundleProvider, useBundle } from './store/context';

function BundleBuilderLayout() {
  const { catalog } = useBundle();

  return (
    <main className="max-w-[1200px] mx-auto px-4 pt-5 pb-8 md:px-6 md:pt-6">
      <h1 className="m-0 mb-4 text-[26px] font-extrabold text-center text-ink tracking-tight md:hidden">
        {catalog.copy.pageTitle}
      </h1>

      <div className="grid grid-cols-1 gap-6 items-start lg:grid-cols-[minmax(0,1fr)_368px]">
        <div className="flex flex-col gap-2 min-w-0" aria-label="Bundle builder steps">
          {catalog.steps.map((step, index) => (
            <AccordionStep
              key={step.id}
              step={step}
              index={index}
              totalSteps={catalog.steps.length}
            />
          ))}
        </div>

        <div className="min-w-0 lg:sticky lg:top-6">
          <ReviewPanel />
        </div>
      </div>
    </main>
  );
}

export function App() {
  return (
    <BundleProvider>
      <BundleBuilderLayout />
    </BundleProvider>
  );
}

export default App;
