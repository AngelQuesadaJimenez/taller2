"use client";

import { usePreferences } from "@/components/Preferences";
import { ContactChannels } from "@/components/ContactChannels";
import { ContactForm } from "@/components/ContactForm";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { GlassSection } from "@/components/ui/GlassSection";

export function Contact() {
  const { t } = usePreferences();
  const copy = t.home.contact;

  return (
    <GlassSection id="contacto" aria-labelledby="contacto-titulo">
      <GlassPanel variant="elevated" className="wrap contact-layout">
        <header className="section-heading contact-intro" data-reveal="item">
          <span className="contact-eyebrow">{copy.eyebrow}</span>
          <h2 id="contacto-titulo">{copy.title}</h2>
          <p>{copy.description}</p>
        </header>
        <ContactForm />
        <div className="contact-phones">
          <ContactChannels />
        </div>
      </GlassPanel>
    </GlassSection>
  );
}
