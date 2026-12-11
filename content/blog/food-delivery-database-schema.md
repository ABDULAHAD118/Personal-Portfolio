---
title: 'A food delivery schema that survives real orders'
seoTitle: 'Food Delivery Database Schema That Survives Real Orders'
description: 'The collections, indexes and order state machine behind Bite Savor: price snapshots, money as integers and eight allowed transitions the server enforces.'
date: '2026-12-11'
updated: '2026-12-11'
tags: ['MongoDB', 'Node.js', 'Express', 'Backend']
cover: '/work/banners/bite-savor.jpg'
coverAlt: 'Bite Savor storefront with restaurant listings'
takeaways:
  - 'An order line stores the item name, price and chosen options at checkout, so a menu edit never rewrites a paid order.'
  - 'Money is an integer in paisa, and totals are calculated on the server; the client only ever sends item ids and quantities.'
  - 'Six statuses with eight allowed transitions, enforced by a compare-and-set update, so two admin tabs cannot fight over one order.'
faq:
  - question: 'What collections does a food delivery database need?'
    answer: 'Five are enough to take an order: users, restaurants, menu items, carts and orders. Couriers, payments and refunds can be added later without changing the order document, because the order only ever stores ids, a price snapshot and a status. Menus live in their own collection because they change far more often than orders.'
  - question: 'Why copy the price into the order instead of joining the menu?'
    answer: 'Because the menu changes and the order must not. If an order line pointed at a menu item for its price, raising a price would rewrite yesterday’s receipt, and deleting an item would leave a paid order that cannot be rendered. Copying the name, unit price and option deltas at checkout makes the order a historical record.'
  - question: 'How do you stop an order status from moving backwards?'
    answer: 'Write the allowed transitions down as a map, then update with the current status in the query filter. If the filter matches nothing, another request already moved the order and the API returns 409 instead of writing an impossible state. Checking in application code alone is not enough because two requests can read the same status.'
draft: false
---

A food delivery database schema needs five collections — users, restaurants, menu items, carts and orders — and one rule decides the rest: an order copies the name, price and options of every line at checkout instead of pointing at the menu. Status is a six-state machine with eight allowed transitions, and the server enforces both.

Bite Savor is the project this comes from: a React storefront, a separate admin panel and an Express and MongoDB API. The split is [documented separately](/blog/food-delivery-app-architecture). This piece is about the data, because the data is where the expensive bugs were.

## What collections does a food delivery database need?

Five, and the order is the only one that is append-only:

1. **users** — the customer, their phone and saved addresses.
2. **restaurants** — name, opening hours, whether it is accepting orders.
3. **menuItems** — belongs to one restaurant, has a base price and option groups (size, extras, spice level).
4. **carts** — one per customer, holding item ids, quantities and chosen options.
5. **orders** — the snapshot: what was ordered, what it cost, where it went, and its status.

Nothing else is required to place an order, and that is deliberate. Couriers, payments and refunds arrive later and attach to the order instead of changing its shape.

<figure class="post-figure">
    <img src="/blog/food-delivery-database-schema/order-schema.png" alt="Diagram of the five Bite Savor collections: users, restaurants, menu items and carts above an order document whose line items store a copied name, unit price, quantity, options and line total" />
    <figcaption>The catalogue above, the order below. The only arrow that matters is the copy at checkout.</figcaption>
</figure>

## Why copy the price into the order?

Because prices change, and an order is a receipt.

Joining the menu at read time looks correct until a restaurant edits a price: every past order silently shows the new number, and the customer's confirmation email no longer matches what they paid. Deleting an item is worse. The order still exists, but the tracking page has nothing to render for that line.

The fix is to write the values down at checkout:

```js
const orderLineSchema = new Schema(
    {
        itemId: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
        name: { type: String, required: true },
        unitPrice: { type: Number, required: true, min: 0 }, // paisa
        qty: { type: Number, required: true, min: 1, max: 20 },
        options: [
            {
                group: String,
                choice: String,
                priceDelta: { type: Number, required: true, default: 0 },
            },
        ],
        lineTotal: { type: Number, required: true, min: 0 },
    },
    { _id: false },
);
```

`itemId` stays as a reference for reporting, never for pricing. Every figure the customer sees comes from the order document.

Money is an integer for the same reason. Prices are stored in paisa, so Rs 1,450 is `1450` and two of them are `2900`. Floating point rupees accumulate rounding errors the moment a percentage discount appears, and `19.99 + 0.01` is not a discussion anyone wants to have with a restaurant.

Two rules follow from that:

- Percentage discounts are calculated on the server, rounded once, and stored as their own integer field (`discount`, `deliveryFee`, `total`), never folded into a line price.
- Option prices are read from the menu's option groups by id. A client that sends `priceDelta: 0` for a large pizza is sending a value the server ignores.

## How do you stop an order moving backwards?

Write the transitions down once, and make the database enforce them.

| From | Allowed next |
| --- | --- |
| `placed` | `confirmed`, `cancelled` |
| `confirmed` | `preparing`, `cancelled` |
| `preparing` | `out_for_delivery`, `cancelled` |
| `out_for_delivery` | `delivered`, `cancelled` |
| `delivered` | — |
| `cancelled` | — |

That is six statuses and eight transitions. The map is the source of truth, and the API and the admin buttons both read it:

```js
export const TRANSITIONS = {
    placed: ['confirmed', 'cancelled'],
    confirmed: ['preparing', 'cancelled'],
    preparing: ['out_for_delivery', 'cancelled'],
    out_for_delivery: ['delivered', 'cancelled'],
    delivered: [],
    cancelled: [],
};
```

The check cannot live in application code alone. An admin leaves a tab open on an order that is `confirmed`, the kitchen marks it `delivered` in another tab, and the stale tab posts `preparing`. A read-then-write sequence happily accepts that and the order travels backwards. Putting the expected status in the filter makes the read and the write one operation:

```js
const allowedFrom = Object.entries(TRANSITIONS)
    .filter(([, next]) => next.includes(status))
    .map(([from]) => from);

const order = await Order.findOneAndUpdate(
    { _id: orderId, status: { $in: allowedFrom } },
    {
        $set: { status },
        $push: { statusHistory: { status, at: new Date(), by: adminId } },
    },
    { new: true },
);

if (!order) throw new ConflictError(`order cannot move to ${status}`);
```

If nothing matches, someone else changed the order first and the correct answer is a 409, not a silent overwrite. The same update writes `statusHistory`, which is the only reason a support question like "why was this cancelled" has an answer.

<figure class="post-figure">
    <img src="/blog/food-delivery-database-schema/order-transitions.png" alt="State diagram with placed, confirmed, preparing, out for delivery and delivered in a row, each of the first four leading down to cancelled, and delivered drawn as final" />
    <figcaption>Eight arrows, all of them explicit. Anything else is rejected with a 409.</figcaption>
</figure>

## What breaks when two requests arrive at once?

Two things, and both look like random duplicates in production.

**The double order.** A customer on a bad connection taps Place order, the request succeeds, the response never arrives, they tap again. Without protection there are two identical orders and two charges. The client sends an idempotency key with the first attempt and reuses it on retry:

```js
orderSchema.index(
    { idempotencyKey: 1 },
    { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } },
);
```

The second write fails with duplicate key error `11000`, and the API returns the existing order instead of creating a new one. No locking, no timer, one index.

**The oversold item.** Two customers order the last portion at the same time. Reading availability and then writing it back has the same race as the status update, so the decrement has to be conditional:

```js
const updated = await MenuItem.updateOne(
    { _id: itemId, available: true, stock: { $gte: qty } },
    { $inc: { stock: -qty } },
);
if (updated.modifiedCount === 0) throw new OutOfStockError(itemId);
```

One caveat worth stating plainly: that is only safe if stock is tracked per item. If availability is a manual switch a restaurant flips, skip the counter and let the restaurant reject the order during `confirmed` — which is exactly why that status exists.

## Which indexes does the order queue need?

The admin panel asks two questions all day: "what is new for this restaurant" and "where is this customer's order". Two compound indexes answer both without scanning:

```js
orderSchema.index({ restaurantId: 1, status: 1, createdAt: 1 });
orderSchema.index({ customerId: 1, createdAt: -1 });
```

The first one serves the kitchen queue sorted oldest first, including the filter by status. The second serves a customer's order history, newest first. A dispatch job that looks for work wants the active statuses only:

```js
orderSchema.index(
    { status: 1, updatedAt: 1 },
    { partialFilterExpression: { status: { $in: ['confirmed', 'preparing'] } } },
);
```

The partial index stays small because it only holds orders that are still moving, and it shrinks as orders finish. What it must not do is hold every order ever placed.

Indexes are also where a schema stops being free: every extra one slows writes on the collection that takes the most writes. Three query indexes, plus the unique idempotency key, is what this model earns; a fourth query index needs a query these cannot serve.

## What changes when payments and couriers arrive?

Less than it looks, as long as the order stays the record of what was sold.

- **Payments.** Store a `payment` sub-document with the provider, its payment id and a status of its own. A webhook is retried by every provider, so the provider's event id gets a unique index and a repeated delivery is a no-op. Payment status is not order status: a paid order can still be cancelled, and a failed payment must not move a delivered order anywhere.
- **Couriers.** `courierId` and `assignedAt` are fields on the order, set only from `confirmed` or `preparing`, guarded by the same compare-and-set update. A separate `couriers` collection holds availability and location.
- **Refunds.** A separate `refunds` collection that references the order. Adding `refunded` to the status list would make every existing transition question harder, and a refund is a financial event, not a step in the kitchen.

## How do you test a schema like this?

Two tests carry most of the value.

The transition guard is small enough to test exhaustively: six statuses give thirty ordered pairs between different statuses, eight of which must be allowed. Looping over the map and asserting every other pair returns a conflict takes a few lines and catches the bug where someone adds a status and forgets an arrow.

The idempotency path is the other one: send the same key twice, assert one order exists and both responses return the same id. That is the test that fails when a well-meaning refactor moves order creation into a helper that forgets the key.

Everything else — money arithmetic, option pricing, index behaviour — can wait for a bug report. Those two cannot, because their failures are invisible until a customer is charged twice or an order travels backwards.

The case study is on the [Bite Savor project page](/work/bite-savor), and if you need the API and data model built rather than described, that is the [backend work](/services/backend) I do.
