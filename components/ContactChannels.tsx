"use client";

import type { ReactNode } from "react";
import { Phone } from "lucide-react";
import { usePreferences } from "@/components/Preferences";
import { business } from "@/data/business.config";
import { waLink } from "@/lib/whatsapp";
import { AppIcon } from "@/components/ui/AppIcon";
import { BrandIcon } from "@/components/ui/BrandIcon";

function ContactMethod({ href, label, number, icon, newTab }: {
  href: string;
  label: string;
  number: string;
  icon: ReactNode;
  newTab?: boolean;
}) {
  return (
    <a className="contact-method" href={href} target={newTab ? "_blank" : undefined} rel={newTab ? "noopener noreferrer" : undefined}>
      <span className="contact-method-icon" aria-hidden="true">{icon}</span>
      <span className="contact-method-main"><span>{label}</span><strong>{number}</strong></span>
    </a>
  );
}

export function ContactChannels() {
  const { t, locale } = usePreferences();
  const { landline } = business.voice;
  return (
    <>
      {[business.whatsapp, business.whatsappSecondary].map(({ number, display }) => (
        <ContactMethod key={number} href={waLink(undefined, locale, number)} newTab label="WhatsApp" number={display}
          icon={<BrandIcon brand="whatsapp" />} />
      ))}
      <ContactMethod href={"tel:" + landline.tel} label={t.common.landline} number={landline.display}
        icon={<AppIcon icon={Phone} />} />
    </>
  );
}
