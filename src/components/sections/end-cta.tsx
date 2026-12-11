import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { AuthButton } from "@/components/auth/auth-button";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/motion/reveal";
import { WordsReveal } from "@/components/motion/words-reveal";
import { endCtaContent } from "@/config/home-content";
import { PRIVACY_HREF } from "@/config/navigation";
import { SearchFocusLink } from "./search-focus-link";

export const EndCta = () => (
  <SectionWrapper
    id="licenca-de-teste"
    aria-labelledby="end-cta-title"
    tone="dark"
    className="section-deferred"
  >
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="flex flex-col items-start gap-6 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
        <SectionHeader
          id="end-cta-title"
          tone="dark"
          eyebrow={endCtaContent.eyebrow}
          title={<WordsReveal text={endCtaContent.title} />}
          lead={endCtaContent.body}
          className="mb-0 md:mb-0"
        />
        <ul className="flex flex-col gap-3">
          {endCtaContent.reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-3 text-body-md text-snow">
              <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-luz" />
              {reason}
            </li>
          ))}
        </ul>
        <a
          href={PRIVACY_HREF}
          className="inline-flex min-h-11 items-center gap-2 text-label-md text-luz-soft underline underline-offset-4"
        >
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
          {endCtaContent.trust}
        </a>
        <p className="hidden items-center gap-1 text-label-md text-snow-muted md:flex">
          {endCtaContent.searchPrompt}
          <SearchFocusLink
            label={endCtaContent.searchLabel}
            variant="link"
            cta="end-search"
            className="hidden h-11 px-1 text-label-md text-luz-soft md:inline-flex"
          />
        </p>
      </div>
      <Reveal className="lg:col-span-7">
        <div
          data-tone="light"
          className="rounded-2xl bg-card p-6 text-foreground shadow-elevated ring-1 ring-white/10 md:p-8"
        >
          <AuthButton cta="end" className="h-12 w-full rounded-xl text-body-md">
            {endCtaContent.cta}
            <ArrowRight aria-hidden="true" className="size-4" />
          </AuthButton>
          <ul className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center sm:gap-5">
            {endCtaContent.checks.map((check) => (
              <li
                key={check}
                className="flex items-center gap-2 text-label-md text-muted-foreground"
              >
                <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />
                {check}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </div>
  </SectionWrapper>
);
