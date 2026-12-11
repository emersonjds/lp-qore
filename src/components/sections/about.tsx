import { PlaceholderGate } from "@/components/layout/placeholder-gate";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { aboutContent, team } from "@/config/about";
import { getInitials } from "@/lib/testimonials";

export const About = () => (
  <SectionWrapper id="quem-somos" aria-labelledby="about-title" className="section-deferred">
    <div className="grid gap-10 lg:grid-cols-2">
      <div data-reveal className="reveal">
        <p className="text-label-sm tracking-wider text-primary uppercase">
          {aboutContent.eyebrow}
        </p>
        <h2 id="about-title" className="mt-2 text-headline-lg-mobile md:text-headline-lg">
          {aboutContent.title}
        </h2>
        <p className="mt-4 text-body-lg text-muted-foreground">{aboutContent.mission}</p>
        <p className="mt-2 text-body-md text-muted-foreground">{aboutContent.coverage}</p>
      </div>
      <ul className="flex flex-col gap-4">
        {aboutContent.values.map((value) => (
          <li key={value.title} className="rounded-xl bg-card p-5 shadow-xs">
            <h3 className="text-title-md text-foreground">{value.title}</h3>
            <p className="mt-1 text-body-md text-muted-foreground">{value.text}</p>
          </li>
        ))}
      </ul>
    </div>
    <div className="mt-10">
      <PlaceholderGate block={team}>
        {(members) => (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {members.map((member) => (
              <li
                key={member.name}
                className="flex flex-col gap-2 rounded-xl border border-dashed border-input bg-card p-5"
              >
                <span className="self-start text-caption text-muted-foreground">
                  {aboutContent.teamBadge}
                </span>
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-full bg-primary-tint text-label-md text-primary"
                >
                  {getInitials(member.name)}
                </span>
                <p className="text-label-md text-foreground">{member.name}</p>
                <p className="text-caption text-muted-foreground">{member.role}</p>
                <p className="text-body-md text-muted-foreground">{member.bio}</p>
              </li>
            ))}
          </ul>
        )}
      </PlaceholderGate>
    </div>
  </SectionWrapper>
);
