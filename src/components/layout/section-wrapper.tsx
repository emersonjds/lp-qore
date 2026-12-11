import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Container } from "./container";

type SectionTone = "light" | "light-2" | "dark" | "forest";

const TONE_CLASS: Record<SectionTone, string> = {
  light: "bg-background",
  "light-2": "bg-surface-low",
  dark: "bg-mesh-dark text-snow",
  forest: "bg-mesh-forest text-snow",
};

interface SectionWrapperProps extends ComponentProps<"section"> {
  tone?: SectionTone;
}

export const SectionWrapper = ({ className, children, tone, ...props }: SectionWrapperProps) => (
  <section
    data-tone={tone === "dark" || tone === "forest" ? "dark" : undefined}
    className={cn("py-20 md:py-28 lg:py-32", tone && TONE_CLASS[tone], className)}
    {...props}
  >
    <Container>{children}</Container>
  </section>
);
