import {
  BatteryFull,
  Bell,
  CalendarClock,
  Check,
  CircleAlert,
  CircleCheck,
  Clock,
  Crop,
  FileCheck2,
  FileText,
  Radar,
  ScanFace,
  ShieldCheck,
  Signal,
  UserRound,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/ui/logo";
import { appShowcaseContent } from "@/config/app-showcase";
import { cn } from "@/lib/utils";

const { phone, screens } = appShowcaseContent;

type TabId = keyof typeof phone.tabs;

const TAB_ICONS: Record<TabId, LucideIcon> = {
  radar: Radar,
  documents: FileText,
  deadlines: CalendarClock,
  profile: UserRound,
};

const TAB_ORDER: readonly TabId[] = ["radar", "documents", "deadlines", "profile"];

interface PhoneScreenProps {
  activeTab: TabId;
  children: ReactNode;
}

const PhoneScreen = ({ activeTab, children }: PhoneScreenProps) => (
  <div
    aria-hidden="true"
    className="flex h-full flex-col bg-background text-[11px] leading-snug text-foreground select-none"
  >
    <div className="flex items-center justify-between px-6 pt-2.5 pb-1 text-[11px] font-semibold">
      <span className="tabular-nums">{phone.time}</span>
      <span className="flex items-center gap-1">
        <Signal className="size-3" />
        <Wifi className="size-3" />
        <BatteryFull className="size-3.5" />
      </span>
    </div>
    <div className="flex items-center gap-1.5 px-4 pt-1.5 pb-2">
      <LogoMark className="size-6" />
      <span className="font-display text-[14px] font-bold">
        Qore<span className="text-primary">.</span>
      </span>
      <Bell className="ml-auto size-4 text-muted-foreground" />
    </div>
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3">{children}</div>
    <div className="grid grid-cols-4 border-t border-border/70 bg-card px-1 pt-1.5 pb-3">
      {TAB_ORDER.map((tab) => {
        const Icon = TAB_ICONS[tab];
        return (
          <span
            key={tab}
            className={cn(
              "flex flex-col items-center gap-0.5 text-[9px] font-medium text-muted-foreground",
              tab === activeTab && "text-primary"
            )}
          >
            <Icon className="size-4" />
            {phone.tabs[tab]}
          </span>
        );
      })}
    </div>
  </div>
);

interface PushBannerProps {
  title: string;
  text: string;
}

const PushBanner = ({ title, text }: PushBannerProps) => (
  <div className="flex gap-2 rounded-2xl bg-card p-2.5 shadow-float ring-1 ring-border/60">
    <LogoMark className="size-7 shrink-0" />
    <div className="min-w-0 flex-1">
      <div className="flex justify-between text-[9px] text-muted-foreground">
        <span className="font-semibold tracking-wide uppercase">
          {phone.pushApp} · {title}
        </span>
        <span>{phone.pushTime}</span>
      </div>
      <p className="mt-0.5 text-[11px] font-semibold">{text}</p>
    </div>
  </div>
);

interface ScreenHeadingProps {
  children: ReactNode;
  aside?: string;
}

const ScreenHeading = ({ children, aside }: ScreenHeadingProps) => (
  <div className="mt-3 mb-2 flex items-baseline justify-between gap-2">
    <p className="font-display text-[14px] font-bold">{children}</p>
    {aside && <span className="text-[9px] text-muted-foreground">{aside}</span>}
  </div>
);

export const RadarScreen = () => {
  const { push, heading, region, adherence, tenders } = screens.radar;
  return (
    <PhoneScreen activeTab="radar">
      <PushBanner title={push.title} text={push.text} />
      <ScreenHeading aside={region}>{heading}</ScreenHeading>
      <ul className="flex flex-col gap-2">
        {tenders.map((tender) => (
          <li
            key={tender.object}
            className="rounded-xl bg-card p-2.5 shadow-sm ring-1 ring-border/50"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-[9px] tracking-wide text-muted-foreground uppercase">
                {tender.agency}
              </p>
              <span className="shrink-0 text-[10px] font-bold text-primary tabular-nums">
                {tender.adherence}% <span className="font-medium">{adherence}</span>
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-tight font-semibold">{tender.object}</p>
            <div className="mt-1.5 h-1 rounded-full bg-surface-container">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${tender.adherence}%` }}
              />
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-sol-tint px-1.5 py-0.5 text-[9px] font-semibold text-sol-text">
                <Clock className="size-2.5" />
                {tender.deadline}
              </span>
              <span className="ml-auto text-[10px] text-muted-foreground tabular-nums">
                {tender.value}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </PhoneScreen>
  );
};

const CORNERS = [
  "top-0 left-0 border-t-2 border-l-2 rounded-tl-md",
  "top-0 right-0 border-t-2 border-r-2 rounded-tr-md",
  "bottom-0 left-0 border-b-2 border-l-2 rounded-bl-md",
  "bottom-0 right-0 border-b-2 border-r-2 rounded-br-md",
] as const;

export const ScannerScreen = () => {
  const { heading, autoCrop, documentTitle, documentIssuer, fileName, fileMeta, saved } =
    screens.scanner;
  return (
    <PhoneScreen activeTab="documents">
      <ScreenHeading>{heading}</ScreenHeading>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-linear-to-b from-ink-800 to-ink-950">
        <span className="absolute top-2.5 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-ink-950/80 px-2 py-1 text-[9px] font-semibold whitespace-nowrap text-snow">
          <Crop className="size-3 text-luz" />
          {autoCrop}
          <Check className="size-3 text-luz" />
        </span>
        <div className="absolute inset-x-6 top-10 bottom-6 -rotate-3">
          <div className="absolute inset-1 rounded-sm bg-white p-2.5 shadow-lg">
            <div className="mx-auto mb-1.5 size-4 rounded-full bg-surface-container-high" />
            <p className="text-center text-[7px] font-bold tracking-wide text-foreground uppercase">
              {documentTitle}
            </p>
            <p className="text-center text-[6px] text-muted-foreground">{documentIssuer}</p>
            <div className="mt-2 flex flex-col gap-1">
              {["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-3/4", "w-10/12", "w-2/3"].map(
                (width, index) => (
                  <span
                    key={index}
                    className={cn("h-[3px] rounded-full bg-surface-container-high", width)}
                  />
                )
              )}
            </div>
            <span className="absolute right-2.5 bottom-2.5 h-2 w-10 rounded-full bg-surface-container-high" />
          </div>
          <div className="absolute inset-0 rounded-md bg-luz/10 ring-1 ring-luz/60" />
          {CORNERS.map((corner) => (
            <span key={corner} className={cn("absolute size-4 border-luz", corner)} />
          ))}
        </div>
      </div>
      <div className="my-2 flex items-start gap-2 rounded-xl bg-primary-tint p-2.5 ring-1 ring-primary/20">
        <FileCheck2 className="mt-0.5 size-4 shrink-0 text-primary" />
        <div className="min-w-0">
          <p className="text-[10px] font-semibold">
            {fileName} <span className="font-normal text-muted-foreground">· {fileMeta}</span>
          </p>
          <p className="mt-0.5 text-[10px] leading-tight text-primary-deep">{saved}</p>
        </div>
      </div>
    </PhoneScreen>
  );
};

const SIGNATURE_STEP_ICONS: readonly LucideIcon[] = [ShieldCheck, ScanFace, CircleCheck];

export const SignatureScreen = () => {
  const { heading, documentTitle, documentContext, steps, signedTitle, signedMeta } =
    screens.signature;
  return (
    <PhoneScreen activeTab="documents">
      <ScreenHeading>{heading}</ScreenHeading>
      <div className="rounded-xl bg-card p-2.5 shadow-sm ring-1 ring-border/50">
        <div className="flex gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
            <FileText className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] leading-tight font-semibold">{documentTitle}</p>
            <p className="mt-0.5 text-[9px] text-muted-foreground">{documentContext}</p>
          </div>
        </div>
        <div className="mt-2.5 flex flex-col gap-1 rounded-md bg-surface-low p-2">
          {["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-10/12", "w-3/5"].map(
            (width, index) => (
              <span
                key={index}
                className={cn("h-[3px] rounded-full bg-surface-container-high", width)}
              />
            )
          )}
          <svg viewBox="0 0 120 28" className="mt-1 h-6 w-24 self-end text-ink-800">
            <path
              d="M4 20c8-14 14-14 12 0s6-10 12-6 4 10 10 2 8-12 14-4 6 8 14 0 10-6 16 2 12 4 22-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <ol className="mt-2.5 flex flex-col gap-1.5">
        {steps.map((step, index) => {
          const Icon = SIGNATURE_STEP_ICONS[index] ?? CircleCheck;
          return (
            <li key={step} className="flex items-center gap-2 text-[10px] font-medium">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary-tint text-primary">
                <Icon className="size-3.5" />
              </span>
              {step}
              <Check className="ml-auto size-3.5 text-primary" />
            </li>
          );
        })}
      </ol>
      <div className="mt-auto mb-2 flex items-center gap-2 rounded-xl bg-primary p-2.5 text-white">
        <CircleCheck className="size-5 shrink-0" />
        <div>
          <p className="text-[11px] font-bold">{signedTitle}</p>
          <p className="text-[9px] text-white/85">{signedMeta}</p>
        </div>
      </div>
    </PhoneScreen>
  );
};

export const DeadlinesScreen = () => {
  const { push, heading, summary, renew, certificates, upcomingHeading, upcoming } =
    screens.deadlines;
  return (
    <PhoneScreen activeTab="deadlines">
      <PushBanner title={push.title} text={push.text} />
      <ScreenHeading aside={summary}>{heading}</ScreenHeading>
      <ul className="flex flex-col gap-1.5">
        {certificates.map((certificate) => (
          <li
            key={certificate.name}
            className={cn(
              "flex items-center gap-2 rounded-xl bg-card p-2.5 shadow-sm ring-1 ring-border/50",
              certificate.isExpiring && "bg-sol-tint ring-sol/50"
            )}
          >
            {certificate.isExpiring ? (
              <CircleAlert className="size-4 shrink-0 text-sol-text" />
            ) : (
              <CircleCheck className="size-4 shrink-0 text-primary" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold">{certificate.name}</p>
              <p
                className={cn(
                  "text-[9px] text-muted-foreground",
                  certificate.isExpiring && "font-semibold text-sol-text"
                )}
              >
                {certificate.status}
              </p>
            </div>
            {certificate.isExpiring && (
              <span className="rounded-full bg-primary px-2.5 py-1 text-[9px] font-semibold text-white">
                {renew}
              </span>
            )}
          </li>
        ))}
      </ul>
      <ScreenHeading>{upcomingHeading}</ScreenHeading>
      <ul className="flex flex-col gap-1.5">
        {upcoming.map((item) => (
          <li key={item.what} className="flex items-center gap-2 text-[10px]">
            <span className="w-16 shrink-0 rounded-md bg-surface-container px-1.5 py-1 text-center font-semibold whitespace-nowrap tabular-nums">
              {item.when}
            </span>
            <span className="truncate font-medium">{item.what}</span>
          </li>
        ))}
      </ul>
    </PhoneScreen>
  );
};
