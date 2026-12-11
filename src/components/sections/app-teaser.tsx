import { BellRing, FolderCheck, PenLine, ScanLine, type LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { AppBadge } from "@/components/ui/app-badge";
import { appShowcaseContent } from "@/config/app-showcase";
import { DeadlinesScreen, RadarScreen, ScannerScreen, SignatureScreen } from "./app-phone-screens";
import { PhoneCarousel } from "./phone-carousel";

type FeatureId = (typeof appShowcaseContent.features)[number]["id"];

const FEATURE_ICONS: Record<FeatureId, LucideIcon> = {
  scan: ScanLine,
  sign: PenLine,
  notify: BellRing,
  documents: FolderCheck,
};

const { screens } = appShowcaseContent;

const SCREEN_NAMES = [
  screens.radar.name,
  screens.scanner.name,
  screens.signature.name,
  screens.deadlines.name,
] as const;

export const AppTeaser = () => (
  <SectionWrapper
    id="app"
    aria-labelledby="app-title"
    tone="forest"
    className="section-deferred overflow-hidden"
  >
    <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-20 xl:gap-28">
      <div className="reveal">
        <SectionHeader
          id="app-title"
          tone="dark"
          eyebrow={appShowcaseContent.eyebrow}
          title={appShowcaseContent.title}
          lead={appShowcaseContent.description}
          className="mb-10"
        />
        <p className="mb-5 text-label-md font-semibold text-snow-muted">
          {appShowcaseContent.bulletsLead}
        </p>
        <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {appShowcaseContent.features.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id];
            return (
              <li key={feature.id} className="flex items-start gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-luz/15 text-luz ring-1 ring-luz/25">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <p className="text-body-md font-semibold text-snow">{feature.title}</p>
                  <p className="mt-1 text-label-md text-snow-muted">{feature.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <AppBadge store="appStore" />
          <AppBadge store="googlePlay" />
        </div>
      </div>
      <div className="reveal lg:pr-4">
        <PhoneCarousel screenNames={SCREEN_NAMES}>
          <RadarScreen />
          <ScannerScreen />
          <SignatureScreen />
          <DeadlinesScreen />
        </PhoneCarousel>
      </div>
    </div>
  </SectionWrapper>
);
