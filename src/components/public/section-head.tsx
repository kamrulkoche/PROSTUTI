export function SectionHead({ eyebrow, title, body, center = true }: { eyebrow: string; title: string; body?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-primary">{eyebrow}</p>
      <h2 className="mt-2.5 text-[26px] font-bold leading-tight tracking-tight text-ink sm:text-[34px]">{title}</h2>
      {body && <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{body}</p>}
    </div>
  );
}
