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

// Bottom centre of each scoop, first picked first.
const inCup = [[[200, 262]], [[150, 250], [250, 250]], [[150, 250], [250, 250], [200, 180]]];
const onCone = [[200, 290], [200, 200], [200, 110]];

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
      {scoops.map((s, i) => (
        <g key={s.id} className="scoop-spot" style={{ transform: `translate(${spots[i][0]}px, ${spots[i][1]}px)` }}>
          <g className="scoop-drop" style={{ animationDelay: stagger ? `${i * 0.22}s` : "0s" }}>
            <g transform={i % 2 ? "scale(-1 1)" : undefined}>
              <image href={pictureOf(s.name) ?? plainScoop} x="-79" y="-124" width="158" height="124" />
              {over.map((src) => <image key={src} className="topping-in" href={src} x="-79" y="-124" width="158" height="124" />)}
            </g>
          </g>
        </g>
      ))}
      {/* the near side of the glass, from its rim down, goes in front of the scoops */}
      {!cone && <><clipPath id="near-glass"><path d="M50 163A150 20 0 0 0 350 163V480H50Z" /></clipPath><Glass clipPath="url(#near-glass)" /></>}
      {fruit && top && (
        <g className="scoop-spot" style={{ transform: `translate(${scoops.length === 2 && !cone ? 200 : top[0]}px, ${top[1] - 105}px)` }}>
          <image className="topping-in" href="/ice/fruit.webp" x="-52" y="-52" width="104" height="74" />
        </g>
      )}
    </svg>
  );
}
