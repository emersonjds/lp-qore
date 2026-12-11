import { Apple, Bell, CircleCheck, Smartphone } from "lucide-react";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { accessibleLabels } from "@/config/accessible-labels";
import { appTeaserContent } from "@/config/app-teaser";

const { mockup } = appTeaserContent;

const storeBadges = [
  { label: appTeaserContent.badges.appStore, Icon: Apple },
  { label: appTeaserContent.badges.googlePlay, Icon: Smartphone },
] as const;

const PhoneMockup = () => (
  <div
    role="img"
    aria-label={accessibleLabels.phoneMockup}
    data-reveal
    className="reveal mx-auto w-64 rounded-[2.5rem] border-8 border-foreground bg-surface-low p-3 shadow-lg"
  >
    <div aria-hidden="true" className="mx-auto mb-4 h-5 w-24 rounded-full bg-foreground" />
    <div aria-hidden="true" className="flex flex-col gap-3">
      <span className="self-start rounded-full bg-card px-2 py-0.5 text-[12px] text-muted-foreground">
        {mockup.tag}
      </span>
      <div
        data-notify-card
        className="flex items-start gap-2 rounded-lg bg-card p-3 text-caption text-foreground shadow-sm"
      >
        <Bell className="mt-0.5 size-4 shrink-0 text-primary" />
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
  <SectionWrapper id="app" aria-labelledby="app-title" className="section-deferred">
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <div data-reveal className="reveal">
        <p className="text-label-sm tracking-wider text-primary uppercase">
          {appTeaserContent.eyebrow}
        </p>
        <h2 id="app-title" className="mt-2 text-headline-lg-mobile md:text-headline-lg">
          {appTeaserContent.title}
        </h2>
        <p className="mt-2 text-body-lg text-muted-foreground">{appTeaserContent.description}</p>
        <p className="mt-6 text-label-md text-foreground">{appTeaserContent.bulletsLead}</p>
        <ul className="mt-2 flex flex-col gap-2">
          {appTeaserContent.bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-2 text-body-md text-foreground">
              <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
              {bullet}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          {storeBadges.map(({ label, Icon }) => (
            <span
              key={label}
              data-store-badge
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-dashed border-input px-3 text-label-md text-muted-foreground"
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </span>
          ))}
        </div>
      </div>
      <PhoneMockup />
    </div>
  </SectionWrapper>
);
