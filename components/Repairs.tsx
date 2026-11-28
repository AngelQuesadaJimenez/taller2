"use client";

import { ArrowRight, ZoomIn } from "lucide-react";
import { usePreferences } from "@/components/Preferences";
import { repairs } from "@/data/photos";
import { AppIcon } from "@/components/ui/AppIcon";
import { AutomotivePhoto } from "@/components/ui/AutomotivePhoto";
import { GlassButton } from "@/components/ui/Button";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { GlassSection } from "@/components/ui/GlassSection";
import { SectionHeading } from "@/components/ui/SectionHeading";

type Repair = typeof repairs[number];
const slots = {
  lead: "(max-width: 850px) 94vw, (max-width: 1280px) 54vw, 680px",
  rail: "(max-width: 600px) 39vw, (max-width: 850px) 30vw, (max-width: 1280px) 17vw, 200px",
  comparison: "(max-width: 600px) 45vw, (max-width: 1280px) 22vw, 290px",
};
const lead = repairs.find(item => item.featured === "lead")!;
const supporting = repairs.filter(item => item.featured === "support");
const additional = repairs.filter(item => !item.featured);

function RepairPhoto({ item, stage, slot }: { item: Repair; stage: "before" | "after"; slot: keyof typeof slots }) {
  const { t } = usePreferences();
  const job = t.repairs[item.id];
  const photo = item[stage];
  return (
    <figure className={slot === "lead" ? "repair-lead" : undefined} data-reveal="item">
      <a className="repair-photo" href={photo.src} target="_blank" rel="noopener noreferrer" aria-label={t.home.viewPhoto + " · " + job[stage]}>
        <AutomotivePhoto photo={{ ...photo, alt: job[stage] }} sizes={slots[slot]} />
        <span className="repair-photo-icon"><AppIcon icon={ZoomIn} size="small" /></span>
      </a>
      <figcaption className="repair-caption">
        <span className={"repair-stage repair-stage--" + stage}>{t.home[stage]}</span>
        {slot !== "comparison" && <strong>{job.title}</strong>}
      </figcaption>
    </figure>
  );
}

export function Repairs() {
  const { t } = usePreferences();
  const copy = t.home;
  return (
    <GlassSection id="reparaciones" className="wrap repair-gallery" aria-labelledby="reparaciones-titulo">
      <SectionHeading id="reparaciones-titulo" eyebrow={copy.repairEyebrow} title={copy.repairs} description={copy.repairGallery} />
      <div className="repair-spread">
        <RepairPhoto item={lead} stage="after" slot="lead" />
        <div className="repair-rail">
          <RepairPhoto item={lead} stage="before" slot="rail" />
          {supporting.map(item => (["before", "after"] as const).map(stage =>
            <RepairPhoto key={item.id + stage} item={item} stage={stage} slot="rail" />
          ))}
        </div>
      </div>
      <details className="repair-more">
        <summary>{copy.moreRepairs}</summary>
        <div className="repair-cases">
          {additional.map(item => (
            <article key={item.id} className="repair-case">
              <h3>{t.repairs[item.id].title}</h3>
              <div className="repair-comparison">
                <RepairPhoto item={item} stage="before" slot="comparison" />
                <RepairPhoto item={item} stage="after" slot="comparison" />
              </div>
            </article>
          ))}
        </div>
      </details>
      <GlassPanel as="aside" className="repair-inquiry" data-whatsapp-clearance="" aria-labelledby="consulta-reparacion-titulo">
        <div><h3 id="consulta-reparacion-titulo">{copy.repairQuestion}</h3><p>{copy.repairInvitation}</p></div>
        <GlassButton href="#contacto" variant="primary">{copy.repairCta}<AppIcon icon={ArrowRight} /></GlassButton>
      </GlassPanel>
    </GlassSection>
  );
}
