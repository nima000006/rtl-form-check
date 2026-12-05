# RTL Form Check

A bilingual Persian/English admissions form that doubles as a small Playwright regression starter. It runs locally with synthetic data; entries are neither stored nor sent.

## Run

Node.js 22.12 or later (Node 24 recommended).

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Enter a sample name, choose a program, and open **Review application**. The language switch changes the form and preview without changing the document-level direction.

```sh
npx playwright install chromium
npm run build
npm test
```

The tests run against Vite's production preview. On Linux CI use `npx playwright install --with-deps chromium`.

## What the regression catches

- The document stays LTR; only the Persian form should be RTL. MUI renders the dialog through a portal, so it cannot inherit `dir` from the form's DOM node. Apply `dir` and `lang` to the dialog itself, in addition to configuring the MUI theme and RTL style cache.
- Escape closes the preview and restores focus to the button that opened it.
- A Latin tracking ID is isolated from its Persian label. The browser test checks character positions as well as computed direction, rather than relying on DOM text order.
- The English flow through the form stays LTR. A whitespace-only name produces a field error with an accessible description.

To verify the first test is meaningful, remove only `dir={dir}` from the `Dialog` in `src/App.tsx`, rebuild, and rerun `npm test`: the Persian dialog direction assertion should fail. Restore the prop afterward.

Reference: [MUI's locally scoped RTL and portal behavior](https://mui.com/material-ui/customization/right-to-left/#locally). These checks cover one fixture in Chromium, not full accessibility or screen-reader conformance.
