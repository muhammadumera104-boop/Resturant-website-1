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
const inCup = [[[200, 335]], [[137, 335], [263, 335]], [[137, 335], [263, 335], [200, 248]]];
const onCone = [[200, 292], [200, 200], [200, 108]];

export function CupPicture() {
  return (
    <svg viewBox="50 285 300 185" aria-hidden="true" className="w-3/5"><CupBack /><CupFront /></svg>
  );
}
const CupBack = () => <ellipse cx="200" cy="310" rx="140" ry="20" fill="#003B38" />;
function CupFront() {
  return (
    <>
      <defs>
        <linearGradient id="cup-side"><stop offset="0" stopColor="#00504B" /><stop offset=".22" stopColor="#2F9C92" /><stop offset=".5" stopColor="#00756D" /><stop offset="1" stopColor="#00332F" /></linearGradient>
        <linearGradient id="cup-band"><stop offset="0" stopColor="#9AD9C4" /><stop offset=".22" stopColor="#fff" /><stop offset=".55" stopColor="#D6F5EA" /><stop offset="1" stopColor="#7DBBA8" /></linearGradient>
      </defs>
      <path d="M60 310A140 20 0 0 0 340 310L306 446A106 14 0 0 1 94 446Z" fill="url(#cup-side)" />
      <path d="M71 354A129 18 0 0 0 329 354L319 394A119 16 0 0 1 81 394Z" fill="url(#cup-band)" />
      <path d="M60 310A140 20 0 0 0 340 310" fill="none" stroke="#6FD0BE" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

export function IceCream({ scoops, toppings, cone, label, stagger }: { scoops: { id: string; name: string }[]; toppings: string[]; cone: boolean; label: string; stagger: boolean }) {
  const spots = cone ? onCone : (inCup[scoops.length - 1] ?? []);
  const width = { transform: `scaleX(${scoops.length > 1 ? 1 : 0.76})` };
  const over = toppings.flatMap((name) => pictureOf(name) ?? []).filter((src) => !src.includes("fruit"));
  const fruit = toppings.some((name) => /fruit/i.test(name));
  const top = scoops.length ? spots[scoops.length - 1] : null;
  return (
    <svg viewBox="30 -40 340 520" role="img" aria-label={label} className="h-full w-full">
      <ellipse cx="200" cy="462" rx={cone ? 40 : 125} ry="10" fill="#000" opacity=".16" />
      {cone ? <image href="/ice/cone.webp" x="125" y="235" width="150" height="233" /> : <g className="cup-width" style={width}><CupBack /></g>}
      {scoops.map((s, i) => (
        <g key={s.id} className="scoop-spot" style={{ transform: `translate(${spots[i][0]}px, ${spots[i][1]}px)` }}>
          <g className="scoop-drop" style={{ animationDelay: stagger ? `${i * 0.22}s` : "0s" }}>
            <g transform={i % 2 ? "scale(-1 1)" : undefined}>
              <image href={pictureOf(s.name) ?? plainScoop} x="-97" y="-125" width="194" height="125" />
              {over.map((src) => <image key={src} className="topping-in" href={src} x="-97" y="-125" width="194" height="125" />)}
            </g>
          </g>
        </g>
      ))}
      {!cone && <g className="cup-width" style={width}><CupFront /></g>}
      {fruit && top && (
        <g className="scoop-spot" style={{ transform: `translate(${scoops.length === 2 && !cone ? 200 : top[0]}px, ${top[1] - 105}px)` }}>
          <image className="topping-in" href="/ice/fruit.webp" x="-52" y="-52" width="104" height="74" />
        </g>
      )}
    </svg>
  );
}
