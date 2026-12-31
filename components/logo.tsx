/** Dhoop over chaon: a sun rising out of a bowl, then the name. The owner can replace it with an uploaded logo. */
export function Logo({ name, logoUrl, className = "" }: { name: string; logoUrl?: string | null; className?: string }) {
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- the owner's logo can be any size or an SVG
    return <img src={logoUrl} alt={name} className={`h-10 w-auto ${className}`} />;
  }
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 64 64" className="size-10 shrink-0" aria-hidden="true">
        <g stroke="#E8A33D" strokeWidth="3.6" strokeLinecap="round"><path d="M32 5v8M15.5 9.500l4 7M48.5 9.500l-4 7M4.5 22l7 4M59.5 22l-7 4" /></g>
        <path fill="#E8A33D" d="M17 33a15 15 0 0 1 30 0z" />
        <path fill="currentColor" d="M5 37h54c0 11-7.5 18.5-17 21v3H22v-3C12.5 55.5 5 48 5 37z" />
      </svg>
      <span className="display whitespace-nowrap text-[1.35rem] leading-none">{name}</span>
    </span>
  );
}
