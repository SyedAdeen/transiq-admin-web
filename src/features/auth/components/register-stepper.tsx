import { cn } from "@/lib/utils/cn";

export function RegisterStepper({
  steps,
  currentStep,
  onStepChange,
}: {
  steps: ReadonlyArray<{ title: string }>;
  currentStep: number;
  onStepChange: (index: number) => void;
}) {
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="space-y-4">
      <div className="h-2 rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-[var(--color-primary)] transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isComplete = index < currentStep;

          return (
            <button
              key={step.title}
              type="button"
              className="text-left"
              onClick={() => {
                if (index <= currentStep) {
                  onStepChange(index);
                }
              }}
              disabled={index > currentStep}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition",
                    isActive || isComplete
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                      : "border-[var(--color-border)] bg-white text-slate-400",
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-xs font-medium leading-4 sm:block",
                    isActive ? "text-slate-950" : "text-slate-500",
                  )}
                >
                  {step.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
