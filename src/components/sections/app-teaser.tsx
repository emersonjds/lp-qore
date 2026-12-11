import { Bell, Check, CircleCheck } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { AppBadge } from "@/components/ui/app-badge";
import { accessibleLabels } from "@/config/accessible-labels";
import { appTeaserContent } from "@/config/app-teaser";

const { mockup } = appTeaserContent;

const PhoneMockup = () => (
  <div
    role="img"
    aria-label={accessibleLabels.phoneMockup}
    data-float
    className="relative rounded-[2.5rem] border-[10px] border-ink-950 bg-surface-low p-3 shadow-elevated"
  >
    <div aria-hidden="true" className="mx-auto mb-4 h-5 w-24 rounded-full bg-ink-950" />
    <div aria-hidden="true" className="flex flex-col gap-3 pb-6">
      <div
        data-notify-card
        className="flex items-start gap-2 rounded-lg border-l-4 border-sol bg-card p-3 text-caption text-foreground shadow-sm"
      >
        <Bell className="mt-0.5 size-4 shrink-0 text-sol-text" />
        {mockup.notification}
      </div>
      <div className="rounded-lg bg-card p-3 shadow-sm">
        <p className="text-label-md text-foreground">{mockup.checklistTitle}</p>
        <ul className="mt-2 flex flex-col gap-1.5">
          {mockup.checklist.map((item) => (
            <li key={item} className="flex items-center gap-2 text-caption text-muted-foreground">
              <CircleCheck className="size-4 text-primary" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

export const AppTeaser = () => (
  <SectionWrapper
    id="app"
    aria-labelledby="app-title"
    tone="forest"
    className="section-deferred overflow-hidden"
  >
    <div className="grid items-center gap-16 lg:grid-cols-2">
      <div className="reveal">
        <SectionHeader
          id="app-title"
          tone="dark"
          eyebrow={appTeaserContent.eyebrow}
          title={appTeaserContent.title}
          lead={appTeaserContent.description}
          className="mb-8 md:mb-10"
        />
        <p className="text-label-md font-semibold text-snow">{appTeaserContent.bulletsLead}</p>
        <ul className="mt-3 flex flex-col gap-2.5">
          {appTeaserContent.bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-3 text-body-md text-snow">
              <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-luz" />
              {bullet}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <AppBadge store="appStore" />
          <AppBadge store="googlePlay" />
        </div>
      </div>
      <div className="reveal relative mx-auto w-60 lg:w-72">
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden translate-x-16 scale-90 rotate-6 rounded-[2.5rem] border-[10px] border-ink-950 bg-linear-to-b from-ink-800 to-ink-900 opacity-60 shadow-elevated lg:block"
        />
        <PhoneMockup />
      </div>
    </div>
  </SectionWrapper>
);
