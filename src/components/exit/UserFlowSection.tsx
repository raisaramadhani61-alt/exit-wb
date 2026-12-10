import { GitBranch } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { UserFlowTimeline } from "./UserFlowTimeline";
import { userFlows } from "./user-flow-content";

export function UserFlowSection() {
  return (
    <section
      aria-labelledby="exit-user-flow-title"
      lang="id"
      className="border-t border-border bg-background px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-lg bg-gold-gradient text-ivory shadow-gold"
          >
            <GitBranch className="size-5" />
          </span>
          <div className="min-w-0">
            <h2
              id="exit-user-flow-title"
              className="text-2xl font-extrabold leading-tight text-navy"
            >
              Alur Flow EXIT
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Alur pengguna Early Investment Take Over, dari pengenalan hingga pengalihan investasi.
            </p>
          </div>
        </header>
        <Accordion type="multiple" defaultValue={["UF 1"]} className="space-y-3">
          {userFlows.map((flow) => (
            <AccordionItem key={flow.id} value={flow.id} className="exit-card overflow-hidden">
              <AccordionTrigger className="gap-3 px-4 py-4 hover:no-underline sm:px-5 motion-reduce:transition-none">
                <span className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                  <span className="num grid h-8 w-14 shrink-0 place-items-center rounded-md bg-gold-gradient text-xs font-bold text-ivory">
                    {flow.id}
                  </span>
                  <span className="min-w-0 break-words text-sm font-bold leading-6 text-navy sm:text-base">
                    {flow.title}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="border-t border-border px-4 pb-5 pt-5 sm:px-5 motion-reduce:animate-none">
                <UserFlowTimeline steps={flow.steps} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
