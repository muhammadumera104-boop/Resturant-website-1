/** Page title on a flat colour of one counter. */
export function Band({ title, lead, side = "hot" }: { title: string; lead?: string; side?: "hot" | "cold" }) {
  return (
    <div className={side === "hot" ? "bg-hot text-on-hot" : "bg-cold text-on-cold"}>
      <div className="wrap py-10 lg:py-16">
        <h1 className="display text-5xl lg:text-7xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-lg lg:text-xl">{lead}</p>}
      </div>
    </div>
  );
}
