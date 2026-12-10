import type { Metadata } from "next";
import { Contact } from "@/components/sections/contact";
import { contactContent } from "@/config/home-content";

export const metadata: Metadata = {
  title: contactContent.title,
  description: contactContent.description,
  alternates: { canonical: "/contato/" },
};

const ContactPage = () => (
  <main id="conteudo" tabIndex={-1}>
    <Contact />
  </main>
);

export default ContactPage;
