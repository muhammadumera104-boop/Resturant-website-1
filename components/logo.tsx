/** Wordmark: the two halves of the name sit on the two counters. The owner can replace it with an uploaded logo. */
export function Logo({ name, logoUrl, className = "" }: { name: string; logoUrl?: string | null; className?: string }) {
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- the owner's logo can be any size or an SVG
    return <img src={logoUrl} alt={name} className={`h-10 w-auto ${className}`} />;
  }
  const [first, ...rest] = name.split(" ");
  return (
    <span className={`display inline-flex text-[1.05rem] leading-none ${className}`} aria-label={name}>
      <span aria-hidden className="bg-cold px-2 py-2 text-on-cold">{first}</span>
      {rest.length > 0 && <span aria-hidden className="bg-hot px-2 py-2 text-on-hot">{rest.join(" ")}</span>}
    </span>
  );
}
