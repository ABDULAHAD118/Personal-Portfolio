---
title: 'How a food delivery app splits into customer, admin and API'
seoTitle: 'Food Delivery App Architecture Using the MERN Stack'
description: 'How Bite Savor is built: a React storefront, a separate admin panel and an Express and MongoDB API that keeps both sides of an order in sync.'
date: '2026-11-05'
updated: '2026-12-07'
tags: ['React', 'Node.js', 'MongoDB', 'Full Stack']
cover: '/work/banners/bite-savor.jpg'
coverAlt: 'Bite Savor food delivery storefront'
takeaways:
  - 'Bite Savor splits the customer storefront, admin panel and API instead of hiding an admin route in one app.'
  - 'Orders are a server-enforced state machine, and the customer tracking view is derived from that status.'
  - 'The API validates every payload, calculates prices and stores the name and price of each item at order time.'
faq:
  - question: 'Why split a food delivery app into customer, admin and API?'
    answer: 'Each piece has a different user and release cadence. Customers need a cart and checkout, admins need dense tables and bulk edits, and the API owns pricing and order rules. Separate apps also keep admin code out of the customer bundle and let each side change without a coordinated deploy.'
  - question: 'How should order status be modelled?'
    answer: 'As a small state machine with explicit allowed transitions. An order moves from placed to confirmed, preparing, out for delivery and delivered, or to cancelled. The server checks every transition, and the customer tracking screen maps the current status to a step instead of keeping its own progress state.'
  - question: 'Why calculate order prices on the server?'
    answer: "If the client sends a total, a customer can send any total. Bite Savor sends item ids and quantities, and the API prices them from the current menu. It also stores the item name and price at order time, so later menu changes do not rewrite yesterday's order."
draft: false
---

Most food delivery side projects start as one app with an "admin" route hidden behind a login. Bite Savor is split into three: a customer storefront, an admin panel and an API. It is more setup, and it is the decision that made the rest of the project simpler.

## Three apps, three jobs

The storefront does one thing: browse restaurants, build a cart, place an order and follow it. It is a React app that talks to the API over JSON.

The admin panel manages the catalogue and the order queue: restaurants, menu items, prices, availability and order status. It shares the API but none of the storefront's components, which is the point. An admin screen has different constraints from a customer screen: denser tables, bulk edits, no marketing copy.

The API is Node.js and Express with MongoDB. It owns validation, pricing and order state. Neither frontend is allowed to decide what an order costs.

That last rule prevents a whole class of bugs. If the client sends a total, a customer can send any total. If the client sends item ids and quantities, the server can calculate the price from the current menu and reject an order that no longer makes sense.

<figure class="post-figure">
    <img src="/work/bite-savor.jpg" alt="Bite Savor storefront with restaurant listings and menu categories" />
    <figcaption>The storefront: restaurants, menus and a cart that sends ids, never prices.</figcaption>
</figure>

## Model the order as a state machine

An order is not a boolean called `delivered`. It moves through a small set of states:

```ts
type OrderStatus =
    | 'placed'
    | 'confirmed'
    | 'preparing'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';
```

Two details matter in practice.

**Transitions are checked on the server.** An order can go from `placed` to `confirmed`, or from `confirmed` to `cancelled`. It cannot go from `delivered` back to `preparing`. Without that check, a stale admin tab can undo a delivery.

**The customer view is derived from the status.** The tracking screen does not have its own idea of progress. It maps the current status to a step, so the two sides of the app can never disagree about where the order is.

This is the same approach I use for AI approval queues and CI pipelines: if something moves between states, write the allowed transitions down and enforce them in one place.

## The admin panel is not a page in the customer app

It is tempting to reuse the storefront layout for admin screens. In practice, the two diverge immediately:

- The admin needs to see orders across all customers, with filters and a queue sorted by age.
- The storefront needs a cart that survives navigation and a checkout flow built around one customer.
- The admin needs destructive actions with confirmation; the storefront must not have them at all.

Separate apps mean separate bundles. A customer never downloads the table components, and an admin never waits for the marketing fonts. The API is the contract between them, which is also what lets each side change without a coordinated deploy.

## MongoDB, with rules

MongoDB is a good fit for a menu that changes shape: an item can have options, sizes, extras and availability windows. But flexible documents are only an advantage if the API is strict about what it writes.

The API validates every payload before it reaches the database, keeps prices as integers in the smallest currency unit, and stores order line items with a copy of the name and price at the time of the order. If a restaurant raises a price tomorrow, yesterday's orders should still show what the customer actually paid.

The document shapes, the indexes the order queue needs and the transition guard are in [the food delivery schema post](/blog/food-delivery-database-schema).

## What I would add next

The honest gaps:

- **Payments.** Right now the flow ends at order placement. A real product needs a payment provider with webhooks, idempotency and refunds.
- **Delivery assignment.** Orders move through statuses, but nobody is assigned to them. A courier model with availability and location is the next real feature.
- **Tests around the state machine.** The transition rules are simple enough to test exhaustively, and that is exactly the kind of code that deserves it.

## The takeaway

Splitting a project into customer app, admin app and API is not architecture for its own sake. Each piece has a different user, a different release cadence and different security needs. The API becomes the place where the rules live, and both frontends get simpler because of it.

See the [Bite Savor case study](/work/bite-savor) for the stack and screenshots, or read about [full stack development](/services/full-stack) if you have a similar project in mind.
