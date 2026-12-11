import { ChevronDown } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { faqContent, faqItems } from "@/config/faq";
import { CONTACT_HREF } from "@/config/navigation";

export const Faq = () => (
  <SectionWrapper id="faq" aria-labelledby="faq-title" tone="light-2">
    <SectionHeader
      id="faq-title"
      align="center"
      eyebrow={faqContent.eyebrow}
      title={faqContent.title}
      lead={faqContent.intro}
      className="max-w-2xl"
    />
    <div className="mx-auto flex max-w-3xl flex-col gap-3">
      {faqItems.map((item, index) => (
        <details
          key={item.question}
          data-faq
          open={index === 0}
          className="overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm open:shadow-md"
        >
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-title-md text-foreground md:px-6">
            {item.question}
            <ChevronDown
              aria-hidden="true"
              data-faq-icon
              className="size-5 shrink-0 text-primary transition-transform duration-200"
            />
          </summary>
          <p
            data-faq-answer
            className="max-w-[65ch] px-5 pt-1 pb-5 text-body-md text-muted-foreground md:px-6"
          >
            {item.answer}
          </p>
        </details>
      ))}
    </div>
    <p className="mx-auto mt-8 max-w-3xl text-center text-body-md text-muted-foreground">
      {faqContent.contactPrompt}{" "}
      <a
        href={CONTACT_HREF}
        className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
      >
        {faqContent.contactLabel}
      </a>
    </p>
  </SectionWrapper>
);
