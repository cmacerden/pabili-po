# Working on Pabili Po!

Read [PLAN.md](PLAN.md) for scope and acceptance checks. Keep this a small, single-browser Filipino group-order organizer.

## Run and verify

1. Use Node 24 and npm. Run `npm ci` on a fresh checkout, then `npm run dev`.
2. Run `npm test` for the domain and storage checks and `npm run build` for type checking and production output.
3. Check the changed flow on desktop and a narrow phone, including keyboard navigation and refresh. Use the same origin when checking saved data.

## Boundaries

- React, Vite, TypeScript, Tailwind CSS and Lucide React only. Use native forms, dialogs, hash navigation and localStorage. No accounts, backend, external services, secrets or remote sharing.
- Keep state validation, persistence and arithmetic in `src/pabili.ts`. Preserve existing saved lists across changes. Never clear the user's storage to recover from an error.
- Count the organizer once. Store money in integer centavos and derive totals from orders. Keep the sample receipt separate from saved lists.
- Preserve the optional checked groups and completion date on existing lists. Use `changeOrder` for mutations, leave completed receipts read-only and calculate each share from purchased items only.
- Prefer small components and plain functions. Add a focused Node test for new calculation or storage behavior.

## Design

Use cream paper, tindahan green actions, mango accents and chili red details. Keep the hand-drawn sari-sari shop theme, readable spacing, local fonts and their licenses. Use clear English and friendly Taglish. Keep controls labeled, focus visible and motion optional. Explain that orders stay on this browser wherever sharing might be implied.
