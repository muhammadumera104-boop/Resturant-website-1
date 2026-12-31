/** A cup sitting in its zarf, the pierced brass holder, then the name. The owner can replace it with an uploaded logo. */
export function Logo({ name, logoUrl, className = "" }: { name: string; logoUrl?: string | null; className?: string }) {
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- the owner's logo can be any size or an SVG
    return <img src={logoUrl} alt={name} className={`h-10 w-auto ${className}`} />;
  }
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 64 64" className="size-10 shrink-0" aria-hidden="true">
        <path fill="currentColor" d="M13 12h38c0 5.500-.8 10-2 14H15c-1.200-4-2-8.500-2-14z" />
        <path fill="#E8A33D" fillRule="evenodd" d="M14 30h36c-2.500 10-8 15.500-15 17v6h9.500v4.500h-25V53H29v-6c-7-1.500-12.500-7-15-17zM32 33.500l-3.600 5 3.600 5 3.600-5zM23 33.500l-3 3.800 4.500 4.700 1.700-4.200zM41 33.500l3 3.800-4.500 4.700-1.700-4.200z" />
      </svg>
      <span className="display whitespace-nowrap text-[1.35rem] leading-none">{name}</span>
    </span>
  );
}
