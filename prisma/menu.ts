// The starting menu. After the first seed everything here is edited from the dashboard.
type Temp = "HOT" | "COLD" | "BOTH";

export type OptionSeed = { key?: string; name: string; price?: number; isDefault?: boolean; requires?: string };
export type GroupSeed = {
  key: string;
  name: string;
  internal: string;
  min: number;
  max: number;
  countFromVariant?: boolean;
  showWhen?: string;
  options: OptionSeed[];
};
export type VariantSeed = { name: string; delta: number; count?: number; isDefault?: boolean };
export type ProductSeed = {
  slug: string;
  name: string;
  text: string;
  price: number;
  sale?: number;
  temp: Temp;
  mins: number;
  tags?: string[];
  featured?: boolean;
  seasonal?: boolean;
  variants?: VariantSeed[];
  groups?: string[];
  /** ingredient name -> quantity used by one portion */
  recipe?: Record<string, number>;
};
export type CategorySeed = { slug: string; name: string; text: string; temp: Temp; products: ProductSeed[] };

export const groups: GroupSeed[] = [
  {
    key: "spice", name: "How spicy?", internal: "Spice level", min: 1, max: 1,
    options: [{ name: "Mild" }, { name: "Medium", isDefault: true }, { name: "Extra tez" }],
  },
  {
    key: "bread", name: "Bread and sides", internal: "Desi sides", min: 0, max: 4,
    options: [
      { name: "Tandoori roti", price: 40 }, { name: "Plain naan", price: 60 }, { name: "Garlic naan", price: 110 },
      { name: "Raita", price: 90 }, { name: "Kachumber salad", price: 80 },
    ],
  },
  {
    key: "serve", name: "Hot or iced?", internal: "Coffee temperature", min: 1, max: 1,
    options: [{ key: "hot", name: "Hot", isDefault: true }, { key: "iced", name: "Iced", price: 40 }],
  },
  {
    key: "ice", name: "How much ice?", internal: "Ice level (iced coffee only)", min: 1, max: 1, showWhen: "iced",
    options: [{ name: "Less ice" }, { name: "Normal ice", isDefault: true }, { name: "Extra ice" }],
  },
  {
    key: "coffeeMilk", name: "Milk", internal: "Coffee milk", min: 1, max: 1,
    options: [{ name: "Regular milk", isDefault: true }, { name: "Oat milk", price: 160 }, { name: "Almond milk", price: 180 }],
  },
  {
    key: "sugar", name: "Sugar", internal: "Sugar level", min: 1, max: 1,
    options: [{ name: "No sugar" }, { name: "Half" }, { name: "Normal", isDefault: true }, { name: "Extra sweet" }],
  },
  {
    key: "coffeeExtras", name: "Extras", internal: "Coffee extras", min: 0, max: 3,
    options: [
      { name: "Extra espresso shot", price: 150 }, { name: "Caramel", price: 90 }, { name: "Vanilla", price: 90 },
      { name: "Whipped cream", price: 100 }, { name: "Cold foam", price: 120, requires: "iced" },
    ],
  },
  {
    key: "chaiMilk", name: "Milk preference", internal: "Chai milk", min: 1, max: 1,
    options: [{ name: "Full cream", isDefault: true }, { name: "Less milk" }, { name: "No milk" }],
  },
  {
    key: "strength", name: "How strong?", internal: "Chai strength", min: 1, max: 1,
    options: [{ name: "Halki" }, { name: "Normal", isDefault: true }, { name: "Karak" }],
  },
  {
    key: "shakeFlavour", name: "Flavour", internal: "Shake flavour", min: 1, max: 2,
    options: [
      { name: "Vanilla" }, { name: "Chocolate" }, { name: "Strawberry" }, { name: "Coffee" }, { name: "Date" },
      { name: "Pistachio", price: 90 },
    ],
  },
  {
    key: "shakeMilk", name: "Milk", internal: "Shake milk", min: 1, max: 1,
    options: [{ name: "Regular milk", isDefault: true }, { name: "Oat milk", price: 160 }, { name: "Almond milk", price: 180 }],
  },
  {
    key: "shakeTop", name: "On top", internal: "Shake toppings", min: 0, max: 3,
    options: [
      { name: "Whipped cream", price: 100 }, { name: "Chocolate chips", price: 70 }, { name: "Cookie crumb", price: 70 },
      { name: "Roasted nuts", price: 90 }, { name: "Extra ice cream scoop", price: 150 },
    ],
  },
  {
    key: "holder", name: "Cup or cone?", internal: "Ice cream cup or cone", min: 1, max: 1,
    options: [{ name: "Cup", isDefault: true }, { name: "Wafer cone", price: 40 }],
  },
  {
    key: "scoops", name: "Pick your flavours", internal: "Ice cream flavours", min: 1, max: 3, countFromVariant: true,
    options: [
      { name: "Malai" }, { name: "Mango" }, { name: "Chocolate" }, { name: "Strawberry" }, { name: "Coconut" },
      { name: "Pistachio", price: 40 }, { name: "Kulfa", price: 40 },
    ],
  },
  {
    key: "iceTop", name: "Toppings", internal: "Ice cream toppings", min: 0, max: 3,
    options: [
      { name: "Chocolate sauce", price: 60 }, { name: "Caramel sauce", price: 60 }, { name: "Crushed nuts", price: 80 },
      { name: "Sprinkles", price: 40 }, { name: "Fresh fruit", price: 100 },
    ],
  },
  {
    key: "burgerAdd", name: "Add to the burger", internal: "Burger add-ons", min: 0, max: 4,
    options: [
      { name: "Cheese slice", price: 80 }, { name: "Jalapeños", price: 60 }, { name: "Fried egg", price: 90 },
      { name: "Extra patty", price: 320 },
    ],
  },
  {
    key: "meal", name: "Make it a meal?", internal: "Meal upgrade", min: 1, max: 1,
    options: [{ name: "Just this", isDefault: true }, { key: "mealYes", name: "Add fries and a drink", price: 290 }],
  },
  {
    key: "mealDrink", name: "Meal drink", internal: "Meal drink (meal only)", min: 1, max: 1, showWhen: "mealYes",
    options: [{ name: "Cola", isDefault: true }, { name: "Lemon soda" }, { name: "Mint margarita", price: 120 }],
  },
  {
    key: "crust", name: "Crust", internal: "Pizza crust", min: 1, max: 1,
    options: [{ name: "Thin", isDefault: true }, { name: "Pan" }, { name: "Cheese-stuffed", price: 280 }],
  },
  {
    key: "pizzaTop", name: "Extra toppings", internal: "Pizza toppings", min: 0, max: 5,
    options: [
      { name: "Extra cheese", price: 200 }, { name: "Mushrooms", price: 120 }, { name: "Olives", price: 120 },
      { name: "Green chillies", price: 40 }, { name: "Chicken tikka chunks", price: 260 },
    ],
  },
  {
    key: "protein", name: "Add protein", internal: "Pasta protein", min: 0, max: 1,
    options: [{ name: "Grilled chicken", price: 260 }, { name: "Prawns", price: 480 }],
  },
  {
    key: "dip", name: "Dips", internal: "Snack dips", min: 0, max: 3,
    options: [{ name: "Mint chutney", price: 40 }, { name: "Imli chutney", price: 40 }, { name: "Garlic mayo", price: 60 }],
  },
];

const portion: VariantSeed[] = [
  { name: "Half", delta: 0, isDefault: true },
  { name: "Full", delta: 1150 },
];
const cup: VariantSeed[] = [
  { name: "Small", delta: -60 },
  { name: "Regular", delta: 0, isDefault: true },
  { name: "Large", delta: 110 },
];
const chaiCup: VariantSeed[] = [
  { name: "Cup", delta: 0, isDefault: true },
  { name: "Mug", delta: 70 },
  { name: "Pot for three", delta: 320 },
];
const pizza: VariantSeed[] = [
  { name: "8 inch", delta: 0, isDefault: true },
  { name: "12 inch", delta: 700 },
  { name: "16 inch", delta: 1400 },
];
const coffee = ["serve", "ice", "coffeeMilk", "sugar", "coffeeExtras"];
const chai = ["chaiMilk", "strength", "sugar"];

export const categories: CategorySeed[] = [
  {
    slug: "karahi-handi", name: "Karahi & Handi", temp: "HOT",
    text: "Cooked to order in iron, brought out while it is still spitting.",
    products: [
      { slug: "chicken-karahi", name: "Chicken Karahi", text: "Tomatoes, ginger, green chilli and black pepper reduced hard until the oil splits.", price: 1350, temp: "HOT", mins: 30, tags: ["Halal", "Gluten free"], featured: true, variants: portion, groups: ["spice", "bread"], recipe: { Chicken: 0.5, Tomatoes: 0.4, "Cooking oil": 0.08 } },
      { slug: "butter-chicken", name: "Butter Chicken Handi", text: "Tandoor-charred chicken folded into a slow tomato and butter gravy.", price: 1290, temp: "HOT", mins: 25, tags: ["Halal", "Contains dairy"], variants: portion, groups: ["spice", "bread"], recipe: { Chicken: 0.4, Tomatoes: 0.3, Butter: 0.08 } },
      { slug: "beef-nihari", name: "Beef Nihari", text: "Shank cooked overnight, finished with ginger, lemon and fried onion.", price: 890, temp: "HOT", mins: 15, tags: ["Halal"], featured: true, groups: ["spice", "bread"], recipe: { Beef: 0.3, Flour: 0.03, "Cooking oil": 0.04 } },
      { slug: "chicken-biryani", name: "Chicken Biryani", text: "Long-grain sela rice layered with masala chicken, potato and a boiled egg.", price: 620, temp: "HOT", mins: 15, tags: ["Halal", "Contains egg"], featured: true, variants: [{ name: "Single", delta: 0, isDefault: true }, { name: "Family for four", delta: 1580 }], groups: ["spice", "bread"], recipe: { Chicken: 0.25, Rice: 0.2, "Cooking oil": 0.03 } },
      { slug: "daal-makhani", name: "Daal Makhani", text: "Black lentils left on a low flame until they turn creamy on their own.", price: 540, temp: "HOT", mins: 15, tags: ["Vegetarian", "Contains dairy"], groups: ["spice", "bread"], recipe: { Lentils: 0.15, Butter: 0.04 } },
    ],
  },
  {
    slug: "tikka-grill", name: "Tikka & Grill", temp: "HOT",
    text: "Straight off the coals.",
    products: [
      { slug: "chicken-tikka", name: "Chicken Tikka", text: "Leg or breast, marinated a full day, charred at the edges.", price: 560, temp: "HOT", mins: 25, tags: ["Halal", "Gluten free"], featured: true, groups: ["spice", "bread"], recipe: { Chicken: 0.35, Yoghurt: 0.05 } },
      { slug: "seekh-kebab", name: "Beef Seekh Kebab", text: "Four skewers of hand-minced beef with coriander and crushed chilli.", price: 780, temp: "HOT", mins: 20, tags: ["Halal"], groups: ["spice", "bread"], recipe: { Beef: 0.3 } },
      { slug: "malai-boti", name: "Malai Boti", text: "Boneless chicken in cream and white pepper. The mild one.", price: 720, temp: "HOT", mins: 20, tags: ["Halal", "Contains dairy"], groups: ["bread"], recipe: { Chicken: 0.3, Cream: 0.06 } },
    ],
  },
  {
    slug: "nashta", name: "Nashta", temp: "HOT",
    text: "Breakfast, served from opening until we run out.",
    products: [
      { slug: "halwa-puri", name: "Halwa Puri", text: "Two puris, chana, aloo bhujia and a spoon of sooji halwa.", price: 420, temp: "HOT", mins: 15, tags: ["Vegetarian"], recipe: { Flour: 0.15, Chickpeas: 0.1, "Cooking oil": 0.06, Sugar: 0.03 } },
      { slug: "aloo-paratha", name: "Aloo Paratha", text: "Spiced potato sealed inside, tawa-fried in desi ghee, with yoghurt.", price: 290, temp: "HOT", mins: 12, tags: ["Vegetarian", "Contains dairy"], groups: ["bread"], recipe: { Flour: 0.12, Potatoes: 0.15, Butter: 0.02 } },
      { slug: "masala-omelette", name: "Masala Omelette", text: "Three eggs, onion, tomato and green chilli, with toast.", price: 340, temp: "HOT", mins: 10, tags: ["Vegetarian", "Contains egg"], groups: ["spice"], recipe: { Eggs: 3, Bread: 2 } },
      { slug: "pancake-stack", name: "Pancake Stack", text: "Three thick pancakes, berries and warm syrup.", price: 590, temp: "HOT", mins: 15, tags: ["Vegetarian", "Contains egg", "Contains dairy"], groups: ["iceTop"], recipe: { Flour: 0.1, Eggs: 1, Milk: 0.15 } },
    ],
  },
  {
    slug: "chaat-snacks", name: "Chaat & Snacks", temp: "HOT",
    text: "For the table, before anyone has decided.",
    products: [
      { slug: "samosa", name: "Aloo Samosa", text: "Two, fried twice so the corners stay crisp.", price: 160, temp: "HOT", mins: 8, tags: ["Vegan"], groups: ["dip"], recipe: { Flour: 0.06, Potatoes: 0.12, "Cooking oil": 0.03 } },
      { slug: "gol-gappay", name: "Gol Gappay", text: "Eight shells, chickpeas, and two waters: khatta and meetha.", price: 280, temp: "COLD", mins: 6, tags: ["Vegan"], recipe: { Flour: 0.05, Chickpeas: 0.08 } },
      { slug: "chicken-wings", name: "Tandoori Wings", text: "Eight wings, dry rub, lemon squeezed over at the pass.", price: 690, sale: 590, temp: "HOT", mins: 18, tags: ["Halal", "Gluten free"], groups: ["spice", "dip"], recipe: { Chicken: 0.4 } },
      { slug: "masala-fries", name: "Masala Fries", text: "Skin-on, tossed in chaat masala the second they leave the oil.", price: 320, temp: "HOT", mins: 10, tags: ["Vegan"], groups: ["dip"], recipe: { Potatoes: 0.3, "Cooking oil": 0.05 } },
    ],
  },
  {
    slug: "burgers-sandwiches", name: "Burgers & Sandwiches", temp: "HOT",
    text: "Two hands needed.",
    products: [
      { slug: "crispy-chicken-burger", name: "Crispy Chicken Burger", text: "Buttermilk thigh, craggy crust, slaw and chilli mayo.", price: 650, temp: "HOT", mins: 15, tags: ["Halal"], featured: true, groups: ["burgerAdd", "meal", "mealDrink"], recipe: { Chicken: 0.18, "Burger buns": 1, "Cooking oil": 0.04 } },
      { slug: "smash-burger", name: "Double Smash Burger", text: "Two thin beef patties pressed flat until the edges lace.", price: 850, temp: "HOT", mins: 15, tags: ["Halal", "Contains dairy"], groups: ["burgerAdd", "meal", "mealDrink"], recipe: { Beef: 0.2, "Burger buns": 1, Cheese: 0.04 } },
      { slug: "club-sandwich", name: "Club Sandwich", text: "Three slices, chicken, egg, tomato. Cut in quarters, held with a stick.", price: 620, temp: "HOT", mins: 12, tags: ["Halal", "Contains egg"], groups: ["meal", "mealDrink"], recipe: { Bread: 3, Chicken: 0.12, Eggs: 1 } },
    ],
  },
  {
    slug: "pizza-pasta", name: "Pizza & Pasta", temp: "HOT",
    text: "The Italian side of a Lahori kitchen.",
    products: [
      { slug: "tikka-pizza", name: "Chicken Tikka Pizza", text: "Our own tikka, onion, green chilli and mozzarella.", price: 890, temp: "HOT", mins: 20, tags: ["Halal", "Contains dairy"], variants: pizza, groups: ["crust", "pizzaTop"], recipe: { Flour: 0.2, Cheese: 0.12, Chicken: 0.12, Tomatoes: 0.08 } },
      { slug: "margherita", name: "Margherita", text: "Tomato, mozzarella, basil. Nothing to hide behind.", price: 760, temp: "HOT", mins: 18, tags: ["Vegetarian", "Contains dairy"], variants: pizza, groups: ["crust", "pizzaTop"], recipe: { Flour: 0.2, Cheese: 0.14, Tomatoes: 0.1 } },
      { slug: "alfredo-pasta", name: "Fettuccine Alfredo", text: "Cream, butter, parmesan and plenty of black pepper.", price: 840, temp: "HOT", mins: 18, tags: ["Vegetarian", "Contains dairy"], groups: ["protein"], recipe: { Pasta: 0.15, Cream: 0.12, Cheese: 0.04 } },
      { slug: "arrabbiata", name: "Penne Arrabbiata", text: "Tomato, garlic and enough red chilli to notice.", price: 720, temp: "HOT", mins: 16, tags: ["Vegan"], groups: ["spice", "protein"], recipe: { Pasta: 0.15, Tomatoes: 0.2 } },
    ],
  },
  {
    slug: "chai", name: "Chai", temp: "HOT",
    text: "The reason most people stay another half hour.",
    products: [
      { slug: "doodh-patti", name: "Doodh Patti", text: "Tea boiled in milk, no water, until it turns the right brown.", price: 150, temp: "HOT", mins: 8, tags: ["Vegetarian", "Contains dairy"], featured: true, variants: chaiCup, groups: chai, recipe: { Milk: 0.2, "Tea leaves": 0.006, Sugar: 0.012 } },
      { slug: "masala-chai", name: "Masala Chai", text: "Cardamom, cinnamon, clove and fresh ginger.", price: 170, temp: "HOT", mins: 8, tags: ["Vegetarian", "Contains dairy"], variants: chaiCup, groups: chai, recipe: { Milk: 0.15, "Tea leaves": 0.006, Sugar: 0.012 } },
      { slug: "kashmiri-chai", name: "Kashmiri Chai", text: "Pink from slow-pulled green leaves, topped with crushed pistachio.", price: 260, temp: "HOT", mins: 10, tags: ["Vegetarian", "Contains dairy", "Contains nuts"], variants: chaiCup, groups: ["chaiMilk", "sugar"], recipe: { Milk: 0.22, "Tea leaves": 0.008, Pistachios: 0.006 } },
      { slug: "green-tea", name: "Pudina Qahwa", text: "Green tea with mint and lemon, for after the karahi.", price: 130, temp: "HOT", mins: 6, tags: ["Vegan"], variants: chaiCup, groups: ["strength", "sugar"], recipe: { "Tea leaves": 0.004 } },
    ],
  },
  {
    slug: "coffee", name: "Coffee", temp: "BOTH",
    text: "Pulled to order. Hot or iced is your call.",
    products: [
      { slug: "cappuccino", name: "Cappuccino", text: "Double shot under a thick cap of foam.", price: 460, temp: "BOTH", mins: 6, tags: ["Vegetarian", "Contains dairy"], variants: cup, groups: coffee, recipe: { "Coffee beans": 0.018, Milk: 0.15 } },
      { slug: "cafe-latte", name: "Café Latte", text: "More milk, softer coffee, a little art on top.", price: 480, temp: "BOTH", mins: 6, tags: ["Vegetarian", "Contains dairy"], variants: cup, groups: coffee, recipe: { "Coffee beans": 0.018, Milk: 0.22 } },
      { slug: "iced-coffee", name: "Iced Spanish Latte", text: "Espresso over ice with condensed milk pulled through it.", price: 560, temp: "COLD", mins: 6, tags: ["Vegetarian", "Contains dairy"], featured: true, variants: cup, groups: ["ice", "coffeeMilk", "coffeeExtras"], recipe: { "Coffee beans": 0.018, Milk: 0.2, Sugar: 0.02 } },
      { slug: "espresso", name: "Espresso", text: "Short, dark, gone in two sips.", price: 320, temp: "HOT", mins: 4, tags: ["Vegan"], variants: [{ name: "Single", delta: 0, isDefault: true }, { name: "Double", delta: 120 }], groups: ["sugar"], recipe: { "Coffee beans": 0.018 } },
    ],
  },
  {
    slug: "cold-drinks", name: "Lassi & Cold Drinks", temp: "COLD",
    text: "For Lahore in June, and for anyone who said extra tez.",
    products: [
      { slug: "mango-lassi", name: "Mango Lassi", text: "Chaunsa pulp and thick yoghurt, churned not blended.", price: 380, temp: "COLD", mins: 5, tags: ["Vegetarian", "Contains dairy"], featured: true, variants: cup, groups: ["sugar"], recipe: { Yoghurt: 0.2, Mango: 0.12, Sugar: 0.02 } },
      { slug: "mint-margarita", name: "Mint Margarita", text: "Fresh mint, lemon and black salt over crushed ice. No alcohol.", price: 340, temp: "COLD", mins: 5, tags: ["Vegan"], featured: true, variants: cup, groups: ["sugar"], recipe: { Lemons: 0.08, Sugar: 0.03 } },
      { slug: "fresh-lime", name: "Fresh Lime Soda", text: "Sweet, salty, or both.", price: 240, temp: "COLD", mins: 4, tags: ["Vegan"], variants: cup, groups: ["sugar"], recipe: { Lemons: 0.06, "Soda bottles": 1 } },
      { slug: "watermelon-juice", name: "Watermelon Juice", text: "Pressed when you order. Summer only.", price: 320, temp: "COLD", mins: 5, tags: ["Vegan"], seasonal: true, variants: cup },
      { slug: "cola", name: "Cola", text: "Poured over ice.", price: 120, temp: "COLD", mins: 2, tags: ["Vegan"], recipe: { "Soda bottles": 1 } },
    ],
  },
  {
    slug: "milkshakes", name: "Milkshakes", temp: "COLD",
    text: "Thick enough that the straw stands up.",
    products: [
      { slug: "chocolate-shake", name: "Chocolate Shake", text: "Dark cocoa, two scoops, chocolate down the glass.", price: 540, temp: "COLD", mins: 7, tags: ["Vegetarian", "Contains dairy"], variants: cup, groups: ["shakeMilk", "shakeTop"], recipe: { Milk: 0.25, "Ice cream": 0.12 } },
      { slug: "strawberry-shake", name: "Strawberry Shake", text: "Real strawberries, so the colour changes with the season.", price: 560, temp: "COLD", mins: 7, tags: ["Vegetarian", "Contains dairy"], variants: cup, groups: ["shakeMilk", "shakeTop"], recipe: { Milk: 0.25, "Ice cream": 0.12 } },
      { slug: "cookie-shake", name: "Cookies & Cream Shake", text: "Chocolate cookies, broken in by hand at the end.", price: 590, sale: 520, temp: "COLD", mins: 7, tags: ["Vegetarian", "Contains dairy"], variants: cup, groups: ["shakeMilk", "shakeTop"], recipe: { Milk: 0.25, "Ice cream": 0.12 } },
      { slug: "your-shake", name: "Your Own Shake", text: "Pick one flavour, or two and see what happens.", price: 520, temp: "COLD", mins: 8, tags: ["Vegetarian", "Contains dairy"], variants: cup, groups: ["shakeFlavour", "shakeMilk", "shakeTop"], recipe: { Milk: 0.25, "Ice cream": 0.14 } },
    ],
  },
  {
    slug: "ice-cream", name: "Ice Cream & Kulfi", temp: "COLD",
    text: "The whole cold counter, by the scoop.",
    products: [
      { slug: "scoops", name: "Scoops Your Way", text: "One, two or three scoops. The number of scoops is the number of flavours you can pick.", price: 220, temp: "COLD", mins: 4, tags: ["Vegetarian", "Contains dairy"], featured: true, variants: [{ name: "1 scoop", delta: 0, count: 1 }, { name: "2 scoops", delta: 160, count: 2, isDefault: true }, { name: "3 scoops", delta: 300, count: 3 }], groups: ["holder", "scoops", "iceTop"], recipe: { "Ice cream": 0.12 } },
      { slug: "pista-kulfi", name: "Pista Kulfi", text: "Milk reduced for hours, frozen in a clay matka.", price: 220, temp: "COLD", mins: 3, tags: ["Vegetarian", "Contains dairy", "Contains nuts"], recipe: { Milk: 0.25, Pistachios: 0.01 } },
      { slug: "falooda", name: "Falooda", text: "Rose syrup, basil seeds, vermicelli, kulfi. Bring a long spoon.", price: 450, temp: "COLD", mins: 8, tags: ["Vegetarian", "Contains dairy"], groups: ["iceTop"], recipe: { Milk: 0.2, "Ice cream": 0.08 } },
    ],
  },
  {
    slug: "meetha", name: "Meetha", temp: "BOTH",
    text: "Nobody leaves without something sweet.",
    products: [
      { slug: "gulab-jamun", name: "Gulab Jamun", text: "Two, warm, in cardamom syrup.", price: 240, temp: "HOT", mins: 5, tags: ["Vegetarian", "Contains dairy"], groups: ["iceTop"], recipe: { Milk: 0.1, Flour: 0.03, Sugar: 0.06 } },
      { slug: "jalebi", name: "Jalebi", text: "Fried in spirals while you watch. A quarter kilo.", price: 280, temp: "HOT", mins: 10, tags: ["Vegetarian"], recipe: { Flour: 0.1, Sugar: 0.12, "Cooking oil": 0.05 } },
      { slug: "gajar-halwa", name: "Gajar Ka Halwa", text: "Red winter carrots, khoya and almonds. December to February.", price: 390, temp: "HOT", mins: 6, tags: ["Vegetarian", "Contains dairy", "Contains nuts"], seasonal: true, featured: true, recipe: { Milk: 0.2, Sugar: 0.05, Butter: 0.02 } },
      { slug: "chocolate-cake", name: "Molten Chocolate Cake", text: "Baked to order, so the middle is still liquid.", price: 520, temp: "HOT", mins: 14, tags: ["Vegetarian", "Contains egg", "Contains dairy"], groups: ["iceTop"], recipe: { Flour: 0.04, Eggs: 1, Butter: 0.05 } },
    ],
  },
];

/** name, unit, opening stock, low-stock line, cost per unit in PKR */
export const ingredients: [string, string, number, number, number][] = [
  ["Chicken", "kg", 60, 15, 720], ["Beef", "kg", 35, 10, 1250], ["Rice", "kg", 80, 20, 340], ["Flour", "kg", 70, 20, 130],
  ["Lentils", "kg", 25, 6, 380], ["Chickpeas", "kg", 20, 6, 360], ["Potatoes", "kg", 60, 15, 90], ["Tomatoes", "kg", 40, 12, 140],
  ["Cooking oil", "litre", 45, 12, 520], ["Butter", "kg", 14, 4, 1900], ["Cream", "litre", 10, 4, 1100], ["Yoghurt", "kg", 30, 8, 260],
  ["Milk", "litre", 90, 25, 230], ["Cheese", "kg", 18, 5, 2100], ["Eggs", "piece", 300, 90, 28], ["Bread", "slice", 240, 60, 12],
  ["Burger buns", "piece", 120, 40, 45], ["Pasta", "kg", 20, 5, 620], ["Tea leaves", "kg", 6, 1.5, 2400], ["Coffee beans", "kg", 9, 3, 5200],
  ["Sugar", "kg", 40, 10, 160], ["Pistachios", "kg", 3, 1, 6800], ["Mango", "kg", 18, 6, 320], ["Lemons", "kg", 12, 4, 260],
  ["Soda bottles", "piece", 180, 48, 70], ["Ice cream", "kg", 24, 8, 980],
];
