import { SectionWrapper } from "@/components/layout/section-wrapper";
import { contactContent } from "@/config/home-content";
import { ContactForm } from "./contact-form";

export const Contact = () => (
  <SectionWrapper id="contato" aria-labelledby="contact-title" className="pt-10 md:pt-16">
    <div className="grid items-start gap-12 lg:grid-cols-12">
      <div className="flex flex-col gap-3 lg:col-span-5">
        <p className="text-label-sm tracking-wider text-primary uppercase">
          {contactContent.eyebrow}
        </p>
        <h1 id="contact-title" className="text-headline-xl-mobile md:text-headline-xl">
          {contactContent.title}
        </h1>
        <p className="text-body-lg text-muted-foreground">{contactContent.description}</p>
      </div>
      <div className="min-w-0 rounded-xl bg-card p-6 shadow-md sm:p-8 lg:col-span-7">
        <ContactForm />
      </div>
    </div>
  </SectionWrapper>
);
