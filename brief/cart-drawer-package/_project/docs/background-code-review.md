# Code review: cart drawer, free gift and birthday gift

Dec 19, 2026 · @Greg Azores

The architecture is sound and the normal path works: a customer can add a product, get the free gift and claim a birthday gift. The weak spots are timing, failures and what happens after the drawer redraws. Those are hard problems, and they are the usual gap between code that works in a demo and code that holds up with real customers.

This review covers your original code. The bugs in the table below are addressed in `cart-theme-fixes.zip`. Those fixes passed tests in a simulated browser and cart, but **they have not been tested on Shopify**.

To see how the code works step by step, read [How your cart drawer, free gift and birthday gift work](https://claude.ai/artifact/EifqmxELAb2yrQymgdEahh).

## What you did right

The best decision was connecting the scripts through one shared announcement. The gift, the upsells, the birthday section and the drawer never call each other, so you could add each one without rewriting the others.

- **You prevented an endless loop.** The gift script changes the cart, which triggers the gift script. You stopped that with one check on `event.source`. Many developers learn this by crashing a page first.
- **You cleaned up your listeners.** The gift script and the birthday section both unsubscribe in `disconnectedCallback()`. Without that, every redraw would leave another old listener running.
- **You let Liquid draw the cart.** JavaScript asks for new HTML instead of building it. Prices, translations and layout stay in one place.
- **You identified the gift carefully.** The script checks both the variant and the `Free gift` label, and removes it by line key. A customer who buys the same product keeps the one they paid for.
- **You noticed what `/cart/add` returns.** It sends back only the added product, so you fetch the full cart before reading the total.
- **You checked your settings before using them.** The gift script stops if the threshold or variant ID is missing or invalid. It also accepts both formats of variant ID.
- **You moved the threshold out of the code.** It was hard-coded at first. Now it is a metafield that can be changed without a developer.
- **You kept the old cart working.** The `cart_type` setting lets the store switch between carts, which makes the launch much safer.
- **You covered the birthday rules thoroughly.** Logged out, not eligible, already claimed, outside the US, already in the cart and sold out all have their own message.
- **You wrote down what you did not understand.** Your comment in `cart-upsell.js` says you could not find a safe way to check for `publish`. That honesty made the answer easy to find.

## Bugs, ranked by customer impact

Five bugs could affect what customers receive, pay for or can do. They come first. Severity is a judgment based on reading the code, not on reports from customers.

| # | Bug | What the customer sees | File | Severity |
| --- | --- | --- | --- | --- |
| 1 | Checkout matches quantities by position, but the hidden gift row has no field | A product’s quantity could be applied to the gift | `isshy-nice-cart.liquid` | High |
| 2 | An upsell that crosses the threshold does not add the gift | No gift until the next cart change | `cart-gwp-progress.js` | High |
| 3 | Two quick cart changes can each add the gift, or a change can be missed | Two gifts, or a gift they no longer qualify for | `cart-gwp-progress.js` | High |
| 4 | Collection, search and recommendation cards load the old Rebuy form script | The new drawer and gift can be bypassed | `theme.liquid` | High |
| 5 | The overlay loses its click listener after a redraw | Clicking outside no longer closes the drawer | `cart-isshy-nice.js` | High |
| 6 | Pressing minus at quantity 1 throws an error | The box shows 0, but the cart still has 1 | `cart-isshy-nice.js` | Medium |
| 7 | A failed upsell never unlocks its button | The spinner runs until the drawer redraws | `cart-upsell.js` | Medium |
| 8 | Upsell prices come from the product, not the subscription plan | The price shown may differ from checkout | `isshy-nice-cart.liquid` | Medium |
| 9 | Two gift cards clicked quickly both go through | Two birthday gifts in the cart | `birthday-gift-section.js` | Medium |
| 10 | The hidden gift is counted in the quantity check | A false “you can only add X” message | `cart-isshy-nice.js` | Medium |
| 11 | The “unlocked” message depends only on the total | A promise of a gift that is sold out or failed to add | `isshy-nice-cart.liquid` | Medium |
| 12 | `{{ settings.cart_type }}` was left in the layout | The text “isshy-nice” on every page | `theme.liquid` | Medium |
| 13 | Upsells and gift changes do not refresh the cart icon | The wrong item count in the header | `cart-isshy-nice.js` | Medium |
| 14 | An unexpected response empties the birthday gift list | A blank gift section | `birthday-gift-section.js` | Medium |
| 15 | Gifts from an ended promotion are never removed | A hidden item they cannot remove | `cart-gwp-progress.js` | Medium |
| 16 | SKUs are compared as partial text | `ABC1` is hidden because `ABC10` is in the cart | `isshy-nice-cart.liquid` | Low |
| 17 | Some icons and translations do not exist in the theme | Missing icons or “translation missing” text | `isshy-nice-cart.liquid` | Low |
| 18 | The cart page loads two cart scripts | Nothing visible, but an error in the console | `main-cart-items.liquid` | Low |

Bug 6 is probably inherited from Shopify’s Dawn theme, which your cart code is based on. Adapting code means checking its assumptions, and that one only worked on the cart page.

## Six bugs worth studying

These six teach the most, because each one is an example of a mistake you will meet again in other projects.

### The overlay that stopped working (bug 5)

**Cause.** The constructor attached a click listener to the overlay. `onCartUpdate()` then replaced the whole drawer, overlay included. The new overlay looked the same but had no listener.

**Fix.** Put the listener on the parent, which is never replaced:

```js
this.addEventListener('click', (evt) => {
  if (evt.target.id === 'CartDrawer-Overlay') this.close();
});
```

**Lesson.** Listeners belong to elements, not to HTML. If the HTML gets replaced, listen on something above it. This is called event delegation.

### The gift that could be added twice (bug 3)

**Cause.** The 200 ms timer and the `isHandlingExternal` lock were stored on `this`. Each redraw creates a new element with its own timer and its own lock. Two elements could both see a cart without a gift, and both add one.

**Fix.** Store them on the class, so every element shares the same ones:

```js
static timer = null;
static running = false;
static queued = false;
```

The `queued` flag solves the second half of the bug. A change that arrives while the script is busy is remembered and handled next, instead of being dropped.

**Lesson.** Before storing something on `this`, ask how long `this` will live.

### The upsell that did not unlock the gift (bug 2)

**Cause.** `/cart/add.js` answered the upsell with `{ items: [...] }`, containing only the added product. The gift script checked whether `cart.items` was a list, and it was. But `cart.total_price` was `undefined`, so the comparison with the threshold was always false.

**Fix.** Always fetch the full cart before deciding.

**Lesson.** Check for the value you are about to use. Two responses can look alike and mean different things.

### Quantities that did not line up (bug 1)

**Cause.** The drawer’s fields were all named `updates[]`, which Shopify matches to cart rows by position. The gift row was skipped, so every field after it could be off by one.

**Fix.** Name each field after its row:

```liquid
name="updates[{{ item.key }}]"
```

**Lesson.** Identify things by ID, not by position. Positions change when something is hidden, added or removed.

### The button that never unlocked (bug 7)

**Cause.** The code that resets the button was commented out. When an add succeeded, the redraw replaced the button, so the problem was invisible. When it failed, nothing reset it.

**Lesson.** Test the failure path on purpose. Use a sold-out product, or switch the Network tab to Offline.

### The `publish` check that was always false

This was the question in your comment, and it is not in the table because you had already disabled the check.

**Cause.** `PUB_SUB_EVENTS` is declared with `const`. A top-level `const` can be used by other scripts, but it does not become a property of `window`. So `window.PUB_SUB_EVENTS` is `undefined`.

**Fix.**

```js
if (typeof publish === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') { /* safe */ }
```

**Lesson.** `var` and `function` at the top level of a normal script attach to `window`. `const`, `let` and `class` do not.

## Weaknesses in the design

These are not bugs today. They make bugs more likely, or make the code harder to change later.

- **The browser enforces the rules.** Eligibility, quantity limits and US-only are checked in Liquid and JavaScript. A customer can skip both by sending a request directly. The discount function has to repeat every rule that matters.
- **The same rule is written in several places.** The text `Free gift` / `Added by promotion` appears in two Liquid loops and three times in the gift script. If one copy changes, the others silently stop matching.
- **Failures are silent.** Most errors go only to `console.error`, which customers never see. A failed upsell or gift gives them no explanation.
- **The gift form is a copy of the product form.** `ProductFormGift` repeats most of `ProductForm`. A fix in one has to be remembered in the other.
- **Unused code makes the theme harder to read.** `isshy-nice-cart-items.liquid` has 428 lines that nothing requests. Several `-bak` files and unused functions are also still there.
- **Some values need manual upkeep.** The tag `Birthday_December` must be changed every month. The gift’s product name is typed directly into the progress message.
- **A normal add to cart does more work than it needs to.** The drawer is drawn twice, or three times with a gift. Each redraw also fetches the cart for `updateUI()`, which only writes to the console.

## What to practice next

Most of the bugs come from three habits. Working on these will improve your code more than learning a new tool.

### 1. Ask what happens after a redraw

Bugs 3 and 5 come from elements being replaced. When you write a component, ask: if this HTML is swapped out right now, what breaks?

**Practice:** remove the overlay fix on your duplicate theme. Add a product, click outside the drawer, then explain out loud why it fails.

### 2. Test the unhappy paths

Bugs 6, 7, 11 and 14 appear only when something goes wrong. Before calling a feature finished, try these:

- [ ] A sold-out product
- [ ] A slow connection, then no connection
- [ ] Two fast clicks, on the same button and on different ones
- [ ] An empty cart, and a cart with only a gift
- [ ] A total exactly at the threshold, and one cent below it

### 3. Read beyond the file you are editing

Bugs 4, 12, 17 and 18 cannot be seen in the cart files alone. They showed up only when the whole theme was searched. One of the first suggested fixes for bug 6 was also incomplete for this reason: the error messages it relied on did not exist anywhere in the theme.

**Practice:** before using something like `window.cartStrings`, search the theme for where it is created.

### A good order to learn in

1. Event delegation and how custom elements are created and destroyed
2. `async` / `await`, with `try`, `catch` and `finally`
3. Race conditions, and ignoring responses that arrive late
4. Shopify Functions, since that is where your gift rules are truly enforced

## Still open

The biggest unknown is the discount function. It lives in your app, not in the theme, so it was not part of this review.

- [ ] **Discount function:** does it check the birthday tag, the claimed tag, US-only, the threshold and a limit of one unit per gift?
- [ ] **Threshold total:** does the function leave out the gifts’ own prices, and use the same total as the theme when a discount code is applied?
- [ ] **`Gift_Claimed`:** what adds this tag after an order, and is it removed each year?
- [ ] **Rebuy:** is its Smart Cart turned off when `isshy-nice` is active?
- [ ] **Upsell prices:** do the corrected prices match checkout for every plan?
- [ ] **Live test:** has the fixed package been run through a real checkout on a duplicate theme?
