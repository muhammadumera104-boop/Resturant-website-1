# Database schema

PostgreSQL. The source of truth is [prisma/schema.prisma](prisma/schema.prisma); the migration in `prisma/migrations/` also adds the checks listed at the end. Money is `Decimal(10,2)`, stock `Decimal(12,3)`, tax rate `Decimal(5,2)`.

## People

| Table | Purpose |
|---|---|
| User | Everyone who can sign in; `role` is OWNER, MANAGER, RIDER or CUSTOMER |
| StaffProfile / CustomerProfile | Extra fields for each kind of user |
| Session | Signed-in devices; the id is the hash of the cookie |
| AuthToken | Email verification and password reset links, hashed |
| Address | Saved customer addresses, with their zone |
| Notification | In-app messages |
| RateLimit | Attempt counters |

## Menu

| Table | Purpose |
|---|---|
| Category, Product, ProductImage | The menu; `temperature` is HOT, COLD or BOTH |
| ProductVariant | Sizes; `priceDelta` is added to the base price, `selectionCount` can set how many options may be chosen |
| ModifierGroup, ModifierOption | Add-ons with minimum and maximum choices; a group can depend on another option |
| ProductModifierGroup | Which groups a product uses |

## Orders

| Table | Purpose |
|---|---|
| Order | Website and POS orders; customer address, zone and totals are copied in |
| OrderItem, OrderItemModifier | Lines with names and prices copied at the time of sale |
| OrderEvent | Status history shown on tracking |
| Payment | One per order: COD, COUNTER or CASH; PENDING, PAID, REFUNDED or VOID |
| Discount | Codes with dates, minimum, total and per-customer limits |
| DeliveryZone | Areas, fees, minimum order |
| DeliveryAssignment | Which rider has the order, and its progress |
| Feedback | Ratings; `isSample` marks seed examples |

## Running the business

| Table | Purpose |
|---|---|
| Ingredient, RecipeItem, InventoryMovement | Stock, what each dish uses, every change to stock |
| Expense | Costs for the profit report |
| RestaurantSettings, OpeningHour, Location | Brand, tax, switches, hours, branches |
| ContactMessage | Contact form |
| AuditLog | Who changed what |

## Main relations

```
User 1─n Order 1─n OrderItem 1─n OrderItemModifier
              ├─1 Payment
              ├─n OrderEvent
              ├─n DeliveryAssignment n─1 User (rider)
              └─1 Feedback
Category 1─n Product 1─n ProductVariant
                     └─n ProductModifierGroup n─1 ModifierGroup 1─n ModifierOption
Product 1─n RecipeItem n─1 Ingredient 1─n InventoryMovement
```

A product that has been ordered is archived, not deleted. If a product row is ever removed, old order lines keep their copied name and price.

## Rules enforced by the database

- One active rider per order (partial unique index).
- Unique order number, idempotency key, discount code and user email.
- Checks: one settings row; prices, fees, expenses and order amounts in valid ranges; item quantity; percent discount at most 100; rating 1 to 5; valid opening hours; sane minimum and maximum on add-on groups.

Indexes cover the common lookups: orders by status and date, orders by customer, users by role and phone.
