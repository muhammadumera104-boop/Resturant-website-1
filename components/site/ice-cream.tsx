const pictures: [RegExp, string][] = [
  [/chocolate sauce/i, "chocolate-sauce"], [/caramel/i, "caramel-sauce"], [/\bnuts?\b/i, "nuts"], [/sprinkle/i, "sprinkles"], [/fruit/i, "fruit"], [/cone/i, "cone"],
  [/mango/i, "scoop-mango"], [/choc/i, "scoop-chocolate"], [/strawberry/i, "scoop-strawberry"], [/coconut/i, "scoop-coconut"], [/pista/i, "scoop-pistachio"], [/kulfa/i, "scoop-kulfa"], [/malai|vanilla/i, "scoop-malai"],
];
/** The picture for a menu option, or null when the owner adds something we have no picture of. */
export const pictureOf = (name: string) => {
  const found = pictures.find(([match]) => match.test(name));
  return found ? `/ice/${found[1]}.webp` : null;
};
export const plainScoop = "/ice/scoop-malai.webp";

// Each scoop, first picked first: bottom centre x and y, size, tilt.
const inCup = [[[200, 268, 1.08, 0]], [[152, 256, 1, -8], [248, 256, 1, 8]], [[152, 256, 1, -8], [248, 256, 1, 8], [200, 196, 1, 4]]];
const onCone = [[200, 300, 1.06, 0], [203, 238, 1, -7], [198, 178, 0.94, 6]];
// On a cone the first scoop has softened over the rim: this is its lower edge.
const melted = "M80 -60H320V262C292 274 283 268 276 263 268 258 262 270 254 279 246 287 240 272 231 271 220 270 219 291 209 292 199 292 199 274 188 273 178 272 174 284 165 281 156 278 152 262 142 266 130 272 118 272 80 262Z";

const Glass = (props: { clipPath?: string }) => <image href="/ice/glass.webp" x="50" y="128" width="300" height="350" {...props} />;
export const CupPicture = () => <span aria-hidden="true" className="size-14 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: "url(/ice/glass.webp)" }} />;

export function IceCream({ scoops, toppings, cone, label, stagger }: { scoops: { id: string; name: string }[]; toppings: string[]; cone: boolean; label: string; stagger: boolean }) {
  const spots = cone ? onCone : (inCup[scoops.length - 1] ?? []);
  const over = toppings.flatMap((name) => pictureOf(name) ?? []).filter((src) => !src.includes("fruit"));
  const fruit = toppings.some((name) => /fruit/i.test(name));
  const top = scoops.length ? spots[scoops.length - 1] : null;
  return (
    <svg viewBox="30 -40 340 520" role="img" aria-label={label} className="h-full w-full">
      <ellipse cx="200" cy="462" rx={cone ? 40 : 100} ry="10" fill="#000" opacity=".35" />
      {cone ? <image href="/ice/cone.webp" x="125" y="235" width="150" height="233" /> : <Glass />}
      <defs>
        <clipPath id="melted"><path d={melted} /></clipPath>
        <radialGradient id="scoop-contact"><stop offset="0" stopColor="#1a0800" stopOpacity=".6" /><stop offset="1" stopColor="#1a0800" stopOpacity="0" /></radialGradient>
      </defs>
      {scoops.map((s, i) => {
        const [x, y, size, tilt] = spots[i];
        return (
          <g key={s.id} className="scoop-shade">
            <g clipPath={cone && i === 0 ? "url(#melted)" : undefined}>
              <g className="scoop-spot" style={{ transform: `translate(${x}px, ${y}px)` }}>
                <g className="scoop-drop" style={{ animationDelay: stagger ? `${i * 0.22}s` : "0s" }}>
                  {(cone ? i > 0 : i > 1) && <ellipse cy="-10" rx="66" ry="20" fill="url(#scoop-contact)" />}
                  <g transform={`rotate(${tilt} 0 -60) scale(${i % 2 ? -size : size} ${size})`}>
                    <image href={pictureOf(s.name) ?? plainScoop} x="-79" y="-124" width="158" height="124" />
                    {over.map((src) => <image key={src} className="topping-in" href={src} x="-79" y="-124" width="158" height="124" />)}
                  </g>
                </g>
              </g>
            </g>
          </g>
        );
      })}
      {/* the near side of the glass, from its rim down, goes in front of the scoops */}
      {!cone && <><clipPath id="near-glass"><path d="M50 163A150 20 0 0 0 350 163V480H50Z" /></clipPath><Glass clipPath="url(#near-glass)" /></>}
      {fruit && top && (
        <g className="scoop-shade scoop-spot" style={{ transform: `translate(${scoops.length === 2 && !cone ? 200 : top[0]}px, ${top[1] - 105}px)` }}>
          <image className="topping-in" href="/ice/fruit.webp" x="-52" y="-52" width="104" height="74" />
        </g>
      )}
    </svg>
  );
}
