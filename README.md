# Vela — Premium fashion storefront (demo)

A premium fashion storefront for a fictional brand, **Vela**. It is a demo: all
products, prices and orders are samples for demonstration only. No real payment
is processed and no real goods are delivered.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Phosphor icons (`@phosphor-icons/react`)
- Manrope font (Google Fonts import in `src/index.css`)

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy (Vercel)

1. Push this folder to its own public GitHub repository.
2. In Vercel, import the repository.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. No environment variables are needed.

## Features

- Catalog of 12 demo products across Coats, Dresses, Knitwear and Accessories,
  each with sizes, color options, a non-round demo price and a stock state
  (in stock, low stock, out of stock). Out of stock pieces cannot be added to the bag.
- Search by name, category filters, sort (price low to high, high to low, name),
  and size filter, with a composed empty state when nothing matches.
- Product detail modal with size and color selection, quantity, add to bag and
  wishlist toggle.
- Bag drawer: add and remove items, change quantity, live subtotal and total,
  and a free demo shipping progress note (threshold $150.00).
- Wishlist view with move to bag and remove.
- Demo checkout in four steps: review bag, shipping details form with client-side
  validation and inline errors, order review, then place order and see a
  confirmation screen with a generated demo order number. The bag clears after
  ordering. No payment step exists.
- Product visuals are flat colored panels with a large Phosphor icon and a
  monogram, so nothing depends on external images.
- Responsive from 320px up. The grid collapses to one column on mobile.
- Accessibility: skip to content link, semantic HTML, keyboard accessible
  controls, visible focus rings, aria labels on product visuals and icon buttons.

## Demo data note

Every product, price and order in this app is invented sample data for a
fictional brand. Prices use non-round figures on purpose (for example 47.30
style values such as 248.70 and 128.90). No reviews, testimonials or statistics
are shown.

## localStorage keys

- `vela-cart` — bag items (product, size, color, quantity)
- `vela-wishlist` — saved product ids
- `vela-lang` — language preference (`en` or `ar`)

## i18n notes

- Full Arabic (RTL) and English (LTR) support with a visible language switcher
  in the header.
- All UI strings live in `locales/en/common.json` and `locales/ar/common.json`.
  Components contain no hardcoded user facing text.
- Switching language sets `lang` and `dir` on `<html>` and saves the choice
  in `localStorage` under `vela-lang`.
- Arabic typography uses Manrope for Latin characters with the system Arabic
  fallback. No Inter, Roboto or Arial is used anywhere.

## Design rules followed

- Manrope only, never italic, max weight semibold or bold.
- Font sizes only on the Tailwind default scale, spacing only from the
  0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96px tokens.
- Flat backgrounds only, no background gradients. Light premium theme
  (white and #F5F5F5 surfaces, #181818 text).
- Phosphor icons only. Motion uses `cubic-bezier(0.22,1,0.36,1)` with
  duration 500ms for layout and 300ms for hover, animating only transform and
  opacity, with `prefers-reduced-motion` respected.
- Sentence case headings and buttons. Calm, specific system messages with no
  exclamation marks. No banned filler words.

## Known gaps

- No real backend, accounts or payment provider. Everything is client-side.
- Product visuals are flat color panels with icons, not photography.
- The demo checkout collects shipping details only in the browser and does not
  send them anywhere.
- Shipping is a flat demo rate of $9.80 below the free shipping threshold.
