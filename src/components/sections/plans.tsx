import { Check } from "lucide-react";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { plansContent } from "@/config/plans";
import { revealStyle } from "@/lib/stagger-style";
import { cn } from "@/lib/utils";
import type { Plan } from "@/types";
import { TrialButton } from "./trial-button";

interface PlansProps {
  items: readonly Plan[];
}

export const Plans = ({ items }: PlansProps) => (
  <SectionWrapper id="planos" aria-labelledby="plans-title" className="section-deferred">
    <div data-reveal className="reveal mb-6 max-w-2xl">
      <p className="text-label-sm tracking-wider text-primary uppercase">{plansContent.eyebrow}</p>
      <h2 id="plans-title" className="mt-2 text-headline-lg-mobile md:text-headline-lg">
        {plansContent.title}
      </h2>
      <p className="mt-2 text-body-lg text-muted-foreground">{plansContent.description}</p>
    </div>
    <p className="mb-8 rounded-md border border-dashed border-input px-4 py-2 text-caption text-muted-foreground">
      {plansContent.banner}
    </p>
    <ul className="grid gap-6 lg:grid-cols-3">
      {items.map((plan, index) => (
        <li
          key={plan.id}
          data-reveal
          style={revealStyle(index)}
          className={cn(
            "reveal flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-xs",
            plan.badge ? "border-2 border-primary" : "border-border"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-headline-sm text-foreground">{plan.name}</h3>
            {plan.badge && (
              <span className="rounded-full bg-primary-tint px-2 py-0.5 text-caption text-primary">
                {plan.badge}
              </span>
            )}
          </div>
          <p className="text-body-md text-muted-foreground">{plan.audience}</p>
          <p className="text-foreground">
            <span className="text-headline-sm">{plan.priceLabel}</span>
            <span className="text-body-md text-muted-foreground">{plansContent.priceSuffix}</span>
          </p>
          <ul className="flex flex-1 flex-col gap-2">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-body-md text-foreground">
                <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
                {feature}
              </li>
            ))}
          </ul>
          <TrialButton
            source="plan"
            plan={plan.id}
            variant={plan.badge ? "default" : "outline"}
            className="w-full"
          >
            {plansContent.cta}
          </TrialButton>
        </li>
      ))}
    </ul>
    <p className="mt-8 text-body-md text-muted-foreground">
      {plansContent.largeCompanies}{" "}
      <TrialButton source="plan" variant="link" className="px-0 underline">
        {plansContent.cta}
      </TrialButton>
    </p>
    <p className="mt-2 text-caption text-muted-foreground">{plansContent.note}</p>
  </SectionWrapper>
);
