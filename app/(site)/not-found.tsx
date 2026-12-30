import Link from "next/link";

export default function NotFound() {
  return (
    <div className="world bg-world text-on-world"><div className="wrap grid min-h-[60vh] content-center justify-items-start gap-5 py-16">
      <h1 className="display text-5xl lg:text-8xl">Not on the menu</h1>
      <p className="text-xl">This page does not exist, or the dish has been taken off.</p>
      <Link className="btn btn-glow" href="/menu">See the menu</Link>
    </div></div>
  );
}
