# Reference code from the first build

Use these files to understand behavior. Do not copy them into the new theme.

## `fixed/`

The cart code after its bugs were fixed. It passed tests in a simulated browser, but had not been tested on Shopify.

It differs from the project brief in these ways. **The brief wins.**

| First build | New build |
| --- | --- |
| A separate drawer and cart type, `isshy-nice` | Dawn's own drawer and the `drawer` cart type |
| Counts the threshold after discounts | Counts prices before discounts, without either gift |
| Redraws all of `#CartDrawer` | Keeps Dawn's partial refresh |
| Removes the plus and minus buttons on birthday gifts | Disables them, as Dawn does |
| Inline `<style>` and `!important` | Styles in an asset file |
| Gift name and messages typed into the code | Locale files and the product's own title |
| `cart-isshy-nice.js` is a copy of an older Dawn `cart.js` | Small edits to the theme's current `cart.js` |

## `original/`

Files from the first theme, with their known bugs. `component-cart-drawer.css` and the `birthday-club-*` files show the intended look. `page.birthday-club3.json` shows the order of the page's sections.
