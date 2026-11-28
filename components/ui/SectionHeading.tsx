export function SectionHeading({ id, title, description, eyebrow }: { id: string; title: string; description?: string; eyebrow?: string }) {
  return (
    <div className="section-heading" data-reveal="item">
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
