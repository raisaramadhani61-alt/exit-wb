import { ArrowDown } from "lucide-react";
import type { UserFlowStep } from "./user-flow-content";

export function UserFlowTimeline({ steps }: { steps: UserFlowStep[] }) {
  return (
    <ol className="min-w-0">
      {steps.map((step, index) => (
        <li key={step.text} className="relative flex min-w-0 gap-3 pb-6 last:pb-0 sm:gap-4">
          {index < steps.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-4 top-8 flex w-px justify-center bg-gold-light"
            >
              <ArrowDown className="absolute bottom-1 size-3 bg-card text-gold" />
            </span>
          )}
          <span
            aria-hidden="true"
            className="num relative grid size-8 shrink-0 place-items-center rounded-full border border-gold-light bg-beige text-xs font-bold text-gold-dark"
          >
            {index + 1}
          </span>
          <div className="min-w-0 flex-1 pt-1">
            <p className="break-words text-sm leading-6 text-foreground">{step.text}</p>
            {step.branches?.map((branch) => (
              <div key={branch.title} className="mt-3 border-l-2 border-gold-light pl-3 sm:pl-4">
                <p className="text-sm font-semibold leading-6 text-navy">{branch.title}</p>
                <ol className="mt-2 space-y-3">
                  {branch.steps.map((text, branchIndex) => (
                    <li key={text} className="flex min-w-0 gap-2.5 text-sm leading-6">
                      <span
                        aria-hidden="true"
                        className="num shrink-0 font-semibold text-gold-dark"
                      >
                        {index + 1}.{branchIndex + 1}
                      </span>
                      <span className="min-w-0 break-words">{text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
