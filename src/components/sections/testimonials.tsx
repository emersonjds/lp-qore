import { Star } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { testimonials, testimonialsContent } from "@/config/testimonials";
import { formatTenure } from "@/lib/testimonials";
import type { CompanyBrand, Testimonial } from "@/types";

const CompanyMark = ({ company }: { company: CompanyBrand }) => (
  <p className="relative flex min-w-0 items-center gap-2">
    <svg
      role="img"
      aria-label={testimonialsContent.labels.brand(company.name)}
      viewBox="0 0 32 32"
      className="size-8 shrink-0"
    >
      <rect width="32" height="32" rx="8" fill={company.color} />
      <path d="M6 25h20" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      <text
        x="16"
        y="20.5"
        textAnchor="middle"
        fill="#fff"
        fontSize="15"
        fontWeight="800"
        fontFamily="inherit"
      >
        {company.monogram}
      </text>
    </svg>
    <span
      aria-hidden="true"
      style={{ color: company.color }}
      className="text-label-md leading-tight font-bold tracking-tight"
    >
      {company.name}
    </span>
  </p>
);

const TestimonialCard = ({ testimonial }: { testimonial: Testimonial }) => (
  <SpotlightCard
    tone="light"
    className="flex h-full flex-col rounded-xl border border-border/60 bg-card p-6 shadow-sm md:p-7"
  >
    <CompanyMark company={testimonial.company} />
    <div
      role="img"
      aria-label={testimonialsContent.labels.rating(testimonial.rating)}
      className="relative mt-4 flex gap-0.5"
    >
      {Array.from({ length: testimonial.rating }, (_, position) => (
        <Star key={position} aria-hidden="true" className="size-4 fill-sol text-sol" />
      ))}
    </div>
    <blockquote className="relative mt-4 text-title-md font-normal text-foreground">
      {testimonial.quote}
    </blockquote>
    <div className="relative mt-auto flex items-center gap-3 pt-6">
      <img
        src={testimonial.avatar}
        alt=""
        width={48}
        height={48}
        loading="lazy"
        className="size-12 shrink-0 rounded-full bg-primary-tint"
      />
      <p className="flex min-w-0 flex-col text-label-md">
        <span className="font-semibold text-foreground">{testimonial.name}</span>
        <span className="text-muted-foreground">
          {testimonial.role} · {testimonial.city}
        </span>
        <span className="mt-1 text-caption text-primary">
          {formatTenure(testimonial.tenureMonths)}
        </span>
      </p>
    </div>
  </SpotlightCard>
);

export const Testimonials = () => (
  <SectionWrapper
    id={testimonialsContent.id}
    aria-labelledby="testimonials-title"
    tone="light"
    className="section-deferred"
  >
    <SectionHeader
      id="testimonials-title"
      align="center"
      eyebrow={testimonialsContent.eyebrow}
      title={testimonialsContent.title}
      lead={testimonialsContent.intro}
    />
    <Reveal>
      <ul
        aria-label={testimonialsContent.labels.list}
        tabIndex={0}
        className="flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto [mask-image:linear-gradient(to_right,black_88%,transparent)] pb-2 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:[mask-image:none] lg:pb-0"
      >
        {testimonials.map((testimonial) => (
          <li
            key={testimonial.name}
            className="w-[85%] shrink-0 snap-start sm:w-[60%] md:w-[45%] lg:w-auto"
          >
            <TestimonialCard testimonial={testimonial} />
          </li>
        ))}
      </ul>
    </Reveal>
    <p className="mt-8 text-center text-caption text-muted-foreground">
      {testimonialsContent.disclosure}
    </p>
  </SectionWrapper>
);
