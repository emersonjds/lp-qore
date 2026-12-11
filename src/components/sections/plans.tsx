import { Check } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { CONTACT_HREF } from "@/config/navigation";
import { plans, plansContent } from "@/config/plans";
import { formatPrice, launchPrice } from "@/lib/plan-pricing";
import { revealStyle } from "@/lib/stagger-style";
import { cn } from "@/lib/utils";
import type { Plan } from "@/types";
import { TrialButton } from "./trial-button";

const PlanCard = ({ plan, index }: { plan: Plan; index: number }) => {
  const isFeatured = Boolean(plan.badge);
  return (
    <li
      data-plan={plan.id}
      data-reveal
      style={revealStyle(index)}
      className={cn(
        "reveal relative flex flex-col p-7 md:p-8",
        isFeatured
          ? "rounded-2xl bg-ink-950 text-snow shadow-glow gradient-border lg:-my-4 lg:py-12"
          : "rounded-xl border border-border/60 bg-card shadow-sm"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3
          className={cn(
            "font-display text-headline-sm",
            isFeatured ? "text-snow" : "text-foreground"
          )}
        >
          {plan.name}
        </h3>
        {plan.badge && (
          <span className="rounded-full bg-lime px-3 py-1 text-caption font-semibold text-ink-950">
            {plan.badge}
          </span>
        )}
      </div>
      <p
        className={cn(
          "mt-2 text-body-md",
          isFeatured ? "text-snow-muted" : "text-muted-foreground"
        )}
      >
        {plan.audience}
      </p>
      <div className="mt-6 flex items-center gap-2">
        <span className="sr-only">{plansContent.labels.listPrice}</span>
        <s className={cn("text-body-md", isFeatured ? "text-snow-muted" : "text-muted-foreground")}>
          {formatPrice(plan.listPrice)}
        </s>
        <span className="rounded-full bg-sol px-2 py-0.5 text-caption font-semibold text-ink-900">
          {plansContent.discountBadge}
        </span>
      </div>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span className="sr-only">{plansContent.labels.launchPrice}</span>
        <span
          className={cn(
            "font-display text-[2.5rem] leading-none font-extrabold tracking-tight tabular-nums md:text-[3rem]",
            isFeatured ? "text-snow" : "text-foreground"
          )}
        >
          {formatPrice(launchPrice(plan.listPrice))}
        </span>
        <span
          className={cn("text-body-md", isFeatured ? "text-snow-muted" : "text-muted-foreground")}
        >
          {plansContent.units[plan.unit]}
        </span>
      </p>
      <ul className="mt-6 mb-8 flex flex-col gap-3">
        {plan.features.map((feature) => (
          <li
            key={feature}
            className={cn(
              "flex items-start gap-2 text-body-md",
              isFeatured ? "text-snow" : "text-foreground"
            )}
          >
            <Check
              aria-hidden="true"
              className={cn("mt-0.5 size-5 shrink-0", isFeatured ? "text-luz" : "text-primary")}
            />
            {feature}
          </li>
        ))}
      </ul>
      <TrialButton
        source="plan"
        plan={plan.id}
        className={cn(
          "mt-auto h-12 w-full",
          isFeatured
            ? "bg-luz text-ink-950 hover:bg-luz hover:shadow-glow"
            : "bg-primary-tint text-primary hover:bg-primary hover:text-primary-foreground"
        )}
      >
        {plan.cta}
      </TrialButton>
    </li>
  );
};

export const Plans = () => (
  <SectionWrapper
    id="planos"
    aria-labelledby="plans-title"
    tone="light-2"
    className="section-deferred"
  >
    <SectionHeader
      id="plans-title"
      align="center"
      eyebrow={plansContent.eyebrow}
      title={plansContent.title}
      lead={plansContent.lead}
      className="mb-8 md:mb-10"
    />
    <p className="mx-auto mb-12 w-fit max-w-full rounded-2xl border border-sol/40 bg-sol-tint px-4 py-2 text-center text-label-md font-semibold text-sol-text md:rounded-full">
      {plansContent.launchCondition}
    </p>
    <ul className="grid items-stretch gap-6 lg:grid-cols-3">
      {plans.map((plan, index) => (
        <PlanCard key={plan.id} plan={plan} index={index} />
      ))}
    </ul>
    <p className="mt-10 text-center text-label-md text-muted-foreground">
      {plansContent.contactPrompt}{" "}
      <a
        href={CONTACT_HREF}
        className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
      >
        {plansContent.contactLabel}
      </a>
    </p>
  </SectionWrapper>
);
