import { Eye, FileCheck, Scale } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { aboutContent, team } from "@/config/about";
import { revealStyle } from "@/lib/stagger-style";

const VALUE_ICONS = [Eye, FileCheck, Scale] as const;

export const About = () => (
  <SectionWrapper
    id="quem-somos"
    aria-labelledby="about-title"
    tone="light"
    className="section-deferred"
  >
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <SectionHeader
          id="about-title"
          eyebrow={aboutContent.eyebrow}
          title={aboutContent.title}
          className="mb-6 md:mb-8"
        />
        <p className="text-body-lg text-muted-foreground">{aboutContent.mission}</p>
        <p className="mt-2 text-body-md text-muted-foreground">{aboutContent.coverage}</p>
        <ul className="mt-8 flex flex-col gap-5">
          {aboutContent.values.map((value, index) => {
            const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
            return (
              <li key={value.title} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary"
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="text-title-md text-foreground">{value.title}</h3>
                  <p className="mt-1 text-body-md text-muted-foreground">{value.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <ul
        aria-label={aboutContent.teamLabel}
        className="grid grid-cols-2 gap-3 self-center md:gap-5 lg:col-span-7"
      >
        {team.map((member, index) => (
          <li
            key={member.name}
            data-reveal
            style={revealStyle(index)}
            className="reveal flex flex-col rounded-xl border border-border/60 bg-card p-4 shadow-sm md:p-6"
          >
            <img
              src={member.avatar}
              alt=""
              width={80}
              height={80}
              loading="lazy"
              className="size-16 rounded-2xl bg-primary-tint md:size-20"
            />
            <h3 className="mt-4 text-title-md text-foreground">{member.name}</h3>
            <p className="mt-1 text-label-md text-muted-foreground">{member.role}</p>
          </li>
        ))}
      </ul>
    </div>
  </SectionWrapper>
);
