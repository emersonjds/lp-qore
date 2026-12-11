import { Apple, Play } from "lucide-react";
import { accessibleLabels } from "@/config/accessible-labels";
import { appTeaserContent } from "@/config/app-teaser";
import { cn } from "@/lib/utils";

const STORES = {
  appStore: {
    name: appTeaserContent.badges.appStore,
    label: accessibleLabels.appStoreBadge,
    Icon: Apple,
  },
  googlePlay: {
    name: appTeaserContent.badges.googlePlay,
    label: accessibleLabels.googlePlayBadge,
    Icon: Play,
  },
} as const;

interface AppBadgeProps {
  store: keyof typeof STORES;
  tone?: "default" | "inverse";
}

export const AppBadge = ({ store, tone = "default" }: AppBadgeProps) => {
  const { name, label, Icon } = STORES[store];
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        "inline-flex h-12 cursor-default items-center gap-3 rounded-lg border border-white/15 px-4 text-white select-none",
        tone === "inverse" ? "bg-white/10" : "bg-ink-950"
      )}
    >
      <Icon aria-hidden="true" className="size-6 shrink-0" />
      <span className="flex flex-col text-left leading-tight">
        <span className="text-[10px] font-semibold tracking-wider text-sol uppercase">
          {appTeaserContent.badges.soon}
        </span>
        <span className="text-sm font-semibold">{name}</span>
      </span>
    </span>
  );
};
