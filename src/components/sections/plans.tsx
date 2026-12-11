import { Check } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { CONTACT_HREF } from "@/config/navigation";
import { planComparison, plans, plansContent } from "@/config/plans";
import { annualMonthlyEquivalent, annualTotal, formatPrice, launchPrice } from "@/lib/plan-pricing";
import { revealStyle } from "@/lib/stagger-style";
import { cn } from "@/lib/utils";
import type { Plan, PlanComparisonRow } from "@/types";
import { AuthButton } from "@/components/auth/auth-button";

type BillingPeriod = "monthly" | "annual";

const BILLING_PERIODS: readonly BillingPeriod[] = ["monthly", "annual"];

const mutedText = (isFeatured: boolean) =>
  isFeatured ? "text-snow-muted" : "text-muted-foreground";

interface LaunchPriceProps {
  plan: Plan;
  period: BillingPeriod;
  isFeatured: boolean;
}

const LaunchPrice = ({ plan, period, isFeatured }: LaunchPriceProps) => {
  const monthlyLaunch = launchPrice(plan.listPrice);
  const isAnnual = period === "annual";
  const { billing, billedUnits, labels, units } = plansContent;
  return (
    <div data-price={period} className="mt-1">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="sr-only">{labels.launchPrice}</span>
        <span
          className={cn(
            "font-display text-[2.5rem] leading-none font-extrabold tracking-tight tabular-nums md:text-[3rem]",
            isFeatured ? "text-snow" : "text-foreground"
          )}
        >
          {formatPrice(isAnnual ? annualMonthlyEquivalent(monthlyLaunch) : monthlyLaunch)}
        </span>
        <span className={cn("text-body-md", mutedText(isFeatured))}>{units[plan.unit]}</span>
      </p>
      <p className={cn("mt-2 text-label-md tabular-nums", mutedText(isFeatured))}>
        {isAnnual
          ? `${billing.billedAnnually} ${formatPrice(annualTotal(monthlyLaunch))}${billedUnits[plan.unit]}`
          : billing.billedMonthly}
      </p>
    </div>
  );
};

const BillingToggle = () => (
  <fieldset className="mx-auto mb-10 flex w-fit gap-1 rounded-full border border-border/60 bg-card p-1 shadow-sm">
    <legend className="sr-only">{plansContent.billing.legend}</legend>
    {BILLING_PERIODS.map((period) => (
      <label
        key={period}
        className="relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-label-md font-semibold text-muted-foreground transition-colors has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
      >
        <input
          type="radio"
          name="billing"
          value={period}
          defaultChecked={period === "monthly"}
          className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full text-base opacity-0"
        />
        {plansContent.billing[period]}
        {period === "annual" && (
          <>
            {" "}
            <span className="rounded-full bg-sol px-2 py-0.5 text-caption text-ink-900">
              {plansContent.billing.annualBadge}
            </span>
          </>
        )}
      </label>
    ))}
  </fieldset>
);

const ComparisonCell = ({ value }: { value: PlanComparisonRow["values"][Plan["id"]] }) => {
  if (typeof value === "string") return value;
  return value ? (
    <>
      <Check aria-hidden="true" className="mx-auto size-5 text-primary" />
      <span className="sr-only">{plansContent.comparison.included}</span>
    </>
  ) : (
    <>
      <span aria-hidden="true">—</span>
      <span className="sr-only">{plansContent.comparison.notIncluded}</span>
    </>
  );
};

const ComparisonTable = ({ captionClassName }: { captionClassName?: string }) => (
  <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
    <table className="w-full table-fixed border-collapse text-left text-caption break-words md:table-auto md:text-body-md">
      <caption className={cn("p-4 text-left font-display text-headline-sm", captionClassName)}>
        {plansContent.comparison.caption}
      </caption>
      <thead>
        <tr className="border-b border-border/60">
          <th
            scope="col"
            className="w-[31%] px-2 py-3 font-semibold text-muted-foreground md:w-auto md:px-5"
          >
            {plansContent.comparison.featureHeader}
          </th>
          {plans.map((plan) => (
            <th key={plan.id} scope="col" className="px-1 py-3 text-center font-semibold md:px-5">
              {plan.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {planComparison.map((row) => (
          <tr key={row.label} className="border-b border-border/40 last:border-0">
            <th scope="row" className="px-2 py-3 font-medium text-foreground md:px-5">
              {row.label}
            </th>
            {plans.map((plan) => (
              <td
                key={plan.id}
                className="px-1 py-3 text-center text-foreground tabular-nums md:px-5"
              >
                <ComparisonCell value={row.values[plan.id]} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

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
        {BILLING_PERIODS.map((period) => (
          <span key={period} data-price={period}>
            <s className={cn("text-body-md tabular-nums", mutedText(isFeatured))}>
              {formatPrice(
                period === "annual" ? annualMonthlyEquivalent(plan.listPrice) : plan.listPrice
              )}
            </s>
          </span>
        ))}
        <span className="rounded-full bg-sol px-2 py-0.5 text-caption font-semibold text-ink-900">
          {plansContent.discountBadge}
        </span>
      </div>
      {BILLING_PERIODS.map((period) => (
        <LaunchPrice key={period} plan={plan} period={period} isFeatured={isFeatured} />
      ))}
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
      <AuthButton
        cta="plan"
        context={{ plan: plan.id }}
        className={cn(
          "mt-auto h-12 w-full",
          isFeatured
            ? "bg-luz text-ink-950 hover:bg-luz hover:shadow-glow"
            : "bg-primary-tint text-primary hover:bg-primary hover:text-primary-foreground"
        )}
      >
        {plan.cta}
      </AuthButton>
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
    <div data-billing>
      <BillingToggle />
      <ul className="grid items-stretch gap-6 lg:grid-cols-3">
        {plans.map((plan, index) => (
          <PlanCard key={plan.id} plan={plan} index={index} />
        ))}
      </ul>
    </div>
    <details className="mt-10 md:hidden">
      <summary className="flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border/60 bg-card px-5 text-label-md font-semibold text-primary">
        {plansContent.comparison.summary}
      </summary>
      <div className="mt-4">
        <ComparisonTable captionClassName="sr-only" />
      </div>
    </details>
    <div className="mt-16 hidden md:block">
      <ComparisonTable />
    </div>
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
