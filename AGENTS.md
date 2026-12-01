# Repository Guidelines

## Project Structure and Module Organization

- `server.js` starts Express, serves the browser UI, mounts JSON APIs under `/api`, and handles printable invoices at `/orders/:id/invoice`.
- `routes/` contains the product, order, customer, and reporting endpoints. Keep request handling there and put reusable pricing, GST, inventory, Khata, invoice, and storage logic in `lib/`.
- `public/` contains the plain HTML, CSS, and browser JavaScript. `config.js` holds shop settings, GST slabs, and coupons. `data/db.json` is the writable store for products, orders, customer balances, settlements, and audit entries. See `docs/architecture.svg` for the order flow.

## Build and Local Development

- `npm install` installs the dependencies in `package.json`.
- `npm start` runs `node server.js`. Open `http://localhost:3000` or set `PORT=3001 npm start` to use another port. The app runs directly from source without a build step.
- `npm test` currently runs a placeholder that exits with an error. Use `node --check routes/orders.js` for a syntax check, substituting each changed JavaScript file.

## Coding Style and Naming

Use two-space indentation, single quotes for JavaScript strings, and semicolons. Follow the existing CommonJS style (`require`, `module.exports`, and `exports`). Use camelCase for functions and variables and match the existing lowercase module filenames, such as `pricing.js`. There is no configured linter or formatter.

## Testing Changes

The repository has no automated test framework, test naming convention, or coverage threshold. Use a disposable checkout or copy for manual tests that write to `data/db.json`. For checkout changes, compare the cart preview, saved order, and printable invoice using mixed GST slabs and capped coupons. For inventory or Khata changes, verify the persisted stock and balances after placing and cancelling an order.

## Commits and Pull Requests

Match the history with short, plain commit subjects such as `support hsn gst slabs and coupon maxDiscount caps`. In the PR description, explain the behavior change and list the checks you ran. Link the issue when one exists, include screenshots for visible changes, and call out changes to stored data or invoice totals.
