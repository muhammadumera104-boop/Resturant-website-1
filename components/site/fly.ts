/** Sends the dish photo from the tapped button into the cart, then bumps the cart. */
export function flyToCart(image: string) {
  const cart = document.querySelector<HTMLElement>('.site-header a[href="/cart"]');
  if (!cart || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bump = () => cart.animate({ transform: ["scale(1)", "scale(1.18)", "scale(1)"] }, { duration: 280, easing: "ease-out" });
  const event = window.event;
  const source = event instanceof SubmitEvent ? event.submitter : event?.target instanceof Element ? event.target.closest("button, a") : null;
  if (!image || !source) return void bump();

  const from = source.getBoundingClientRect(), to = cart.getBoundingClientRect(), size = 72;
  const x = from.left + from.width / 2 - size / 2, y = from.top + from.height / 2 - size / 2;
  const dx = to.left + to.width / 2 - size / 2 - x, dy = to.top + to.height / 2 - size / 2 - y;
  const photo = new Image(size, size);
  photo.src = `/_next/image?url=${encodeURIComponent(image)}&w=96&q=75`;
  photo.alt = "";
  photo.className = "fly";
  photo.style.left = `${x}px`;
  photo.style.top = `${y}px`;
  document.body.append(photo);
  photo.animate([
    { transform: "scale(.6)", opacity: 0 },
    { transform: "translateY(-24px) scale(1)", opacity: 1, offset: 0.2 },
    { transform: `translate(${dx * 0.6}px, ${dy * 0.75 - 40}px) scale(.8) rotate(120deg)`, opacity: 1, offset: 0.65 },
    { transform: `translate(${dx}px, ${dy}px) scale(.25) rotate(220deg)`, opacity: 0.4 },
  ], { duration: 650, easing: "ease-out" }).finished.then(bump, () => {}).finally(() => photo.remove());
}
