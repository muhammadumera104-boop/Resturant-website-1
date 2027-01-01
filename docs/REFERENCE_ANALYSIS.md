# Reference analysis

Seven Instagram reels were supplied. All seven were reachable. Each was opened on its own and inspected through sampled still frames (8 per reel; 10 for reel 1) spread across its length. **Audio was not reviewed, and motion between the sampled frames was inferred, not watched.** Some samples of reel 3 repeated because of buffering, so it was gone through a second time in smaller steps, to see how its table turns.

No logo, photo, 3D asset, layout or line of copy was taken from any reference.

| # | Reel | Account, length | What it shows |
|---|------|-----------------|---------------|
| 1 | [DhXcJZzu9T7](https://www.instagram.com/reel/DhXcJZzu9T7/) | genz.webdeveloper, 67.6 s | Burger and pizza brand with a full ordering flow |
| 2 | [DhUf-8mBKCQ](https://www.instagram.com/reels/DhUf-8mBKCQ/) | himanshubuilds, 22.5 s | Milkshake brand, one colour world per flavour |
| 3 | [DgqFvxBSE9o](https://www.instagram.com/reel/DgqFvxBSE9o/) | genz.webdeveloper, 60 s | Dim sum and wok restaurant with a rotating table |
| 4 | [DhRevJKBEuK](https://www.instagram.com/reel/DhRevJKBEuK/) | axtrixstudio, 15 s | Espresso bar told as numbered steps |
| 5 | [DhUgonLgdmj](https://www.instagram.com/reel/DhUgonLgdmj/) | brainyron, 14 s | Build-your-own ice cream, phone UI |
| 6 | [DhVZbtboDYK](https://www.instagram.com/reel/DhVZbtboDYK/) | nordicdesigns.co, 23.8 s | Omakase counter with seat booking |
| 7 | [DhhqCoZAWm_](https://www.instagram.com/reel/DhhqCoZAWm_/) | genz.webdeveloper, 37.3 s | Biryani restaurant, set-your-table ordering |

## Reel by reel

### 1. Burger and pizza brand
- **Observed:** giant word behind a cut-out dish on flat colour; a burger with its weight called out; a combo builder with a running price; pizza variants as thumbnails; delivery/pickup toggle beside a paper receipt; a packing checklist that ends in an order number.
- **Useful:** type behind real food; the receipt as the running total; delivery/pickup as the first checkout question; a confirmation that shows kitchen progress.
- **Implemented:** poster hero, receipt-style order summary in cart, checkout, confirmation and print, delivery/pickup switch, live tracking steps.
- **Also implemented:** a burger shown layer by layer, "Pile it up", a pizza with variant thumbnails, combos with one price, a packing checklist on the order page.
- **Excluded:** its illustrations and wording.

### 2. Milkshake brand
- **Observed:** each flavour owns a saturated colour; options panel beside the product; coloured card grid; dripping section edges.
- **Useful:** colour as information, not decoration; options beside the product.
- **Implemented:** the page colour changes by temperature; coloured product tiles.
- **Also implemented:** the shake counter on the home page, with options beside the glass.
- **Excluded:** 3D shakes and seven unrelated palettes (we keep two).

### 3. Dim sum and wok
- **Observed:** round-table hero turning between dishes; set builder with a live total; category thumbnail strip; tilted drink cards.
- **Useful:** thumbnail category navigation; a total that is always visible.
- **Implemented:** sticky category strip with photos, sticky cart total on phones; the hero is a hammered brass (hot) or steel (cold) thali that keeps turning, with pause, next and back; "Apni thali banao", where a tapped dish flies onto the thali and the total counts up.
- **Also implemented:** the "How much fire?" slider and moving strips.
- **Excluded:** its 3D table and food.

### 4. Espresso bar
- **Observed:** slab lettering, one process told in large numbers, colour change per step.
- **Useful:** true process facts beat adjectives.
- **Implemented:** prep minutes on every dish; the "two counters" story section.
- **Also implemented:** `/chai`, five steps with a large word, a colour change per step and a checkerboard floor.
- **Excluded:** its 3D machine.

### 5. Ice cream builder
- **Observed:** one choice per step, price on the button changes with every tap, a clear "full" message at the limit, one-tap removal.
- **Useful:** the best customisation pattern of the seven.
- **Implemented:** price on the Add button, "choose up to N" counters, options locked with a reason when a group is full, scoops that decide how many flavours are allowed.
- **Also implemented (home page, "Apni ice cream banao"):** the curved picker wheel, scoops dropping into a cup that widens, the round add and remove button, "Surprise me". The wheel also works with arrow keys, and every item has a spoken name.
- **Excluded:** its brand, pictures and phone-only layout.

### 6. Omakase counter
- **Observed:** dark cinematic photos, tasting menu list, seat picker, evening summary.
- **Useful:** restraint, large photography, a plain summary before committing.
- **Implemented:** full review of address, items and total before placing the order.
- **Also implemented:** `/reserve`, a dark page with a seat picker for the counter; two guests cannot hold the same seat, and staff confirm in `/admin/bookings`.
- **Excluded:** its photos, menu and wording.

### 7. Biryani restaurant
- **Observed:** dishes with steppers and a running total, a sealed receipt stamped "On its way", colour flip between dishes.
- **Useful:** quantity steppers on the list; status as a stamp; regional food treated as the hero.
- **Implemented:** steppers in the cart and POS, stamped status on tracking, Pakistani dishes leading the menu.
- **Also implemented:** `/dastarkhwan`, where dishes land on a cloth and the total follows, and a menu book with turning pages.
- **Excluded:** marble and copper textures.

## Reel Dhk-TPMqFI_ (a sample biryani site)

- **Observed:** full-bleed dark food scene, giant name behind the dish, blurred spices near the lens, a camera that moves in on scroll, then ingredients pulled apart with thin lines to their names.
- **Implemented:** the same ideas with our own photos: `burger-layers.tsx` (scroll scene), the dish page hero, and `.near` / `.push` in `globals.css` for the rest.
- **Excluded:** its photos, wording, logo and layout.

## How they become one system

The references agree on three things: flat strong colour, very large type with real food in front of it, and a price that reacts at once. They disagree on everything else. Zarf takes those three and binds them with one idea of its own: the question every Pakistani host asks a guest, *"Thanda lenge ya garam?"* ("Something cold or something hot?").

- Two colour worlds only. They come from Lahore's painted trucks: **Garam** is rani pink and marigold, **Thanda** is peacock green and mint.
- The switch is functional: it filters the menu as well as recolouring the page.
- One poster face for display, one plain grotesk for reading, Nastaliq for the Urdu name.
- The receipt is the shared object between customer, cashier and rider screens.
