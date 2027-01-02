import Image from "next/image";

/** Page title over a photo from one counter. */
export function Band({ title, lead, side = "hot", photo }: { title: string; lead?: string; side?: "hot" | "cold"; photo?: string }) {
  const hot = side === "hot";
  return (
    <div className={`under-header relative isolate overflow-clip ${hot ? "bg-hot text-on-hot" : "bg-cold text-on-cold"}`}>
      <Image src={photo ? `/food/${photo}.jpg` : hot ? "/food/story-tandoor.jpg" : "/food/story-pour.jpg"} alt="" fill priority sizes="100vw" className="-z-10 object-cover push" />
      <div aria-hidden="true" className={`absolute inset-0 -z-10 bg-linear-to-r ${hot ? "from-hot via-hot/80 to-hot/10 max-md:to-hot/65" : "from-cold via-cold/80 to-cold/10 max-md:to-cold/65"}`} />
      <div className="wrap flex min-h-64 flex-col justify-end py-10 lg:min-h-96 lg:py-14">
        <h1 className="display text-[clamp(3.5rem,9vw,8rem)] leading-[.85]">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-lg lg:text-xl">{lead}</p>}
      </div>
    </div>
  );
}
