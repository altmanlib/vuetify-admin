# Project Conventions

## Design Tokens (Single Source of Truth)

- **Colors & component defaults**: Define all theme colors and shared component defaults in `src/plugins/vuetify.ts`. Inherit defaults in templates instead of repeating `density`, `variant`, `rounded`, or `hover`.
- **Chart tokens**: Consume `useChartTokens()` (`src/composables/useChartTokens.ts`) for all ECharts colors, split lines, radii, and fonts. Wrap charts with `BaseChart.vue` so theme tooltips, legends, and palettes stay synchronized across light and dark modes.
- **Typography**: Use Vuetify 4 MD3 classes (`text-headline-*`, `text-title-*`, `text-body-*`) and `--v-font-body` in `src/styles/main.css`.

## UI Anatomy & Shared Primitives

- **Section & card spacing**: Use `mb-4` between page sections and stacked cards.
- **Cards & dialogs**: Structure titled cards with `v-card-title` (`px-4 py-3 text-title-small font-weight-bold`), `<v-divider />`, `v-card-text` (`pa-4`, or `pa-3` for chart containers), and optional `<v-divider />` + `v-card-actions` (`px-4 py-3`). Use `FormDialog.vue` for modal forms and `confirm()` (`src/composables/useConfirm.ts`) for destructive confirmations; dialogs inherit `elevation: 8` from `VDialog.VCard` defaults while page cards stay flat with `border`.
- **Tables & empty states**: Use `StatusChip.vue` (`size="x-small"`, `variant="tonal"`) for status/role chips inside tables, and `EmptyState.vue` for empty or zero-match states.
- **Actions, validation & formatting**: Wrap async submissions/fetches with `useAsyncAction()`, clipboard copy with `useCopy()`, form validation with `src/utils/rules.ts`, and display formatting with `src/utils/format.ts`.

## Verification

Run `bun run format:check && bun run typecheck && bun run test` after UI or theme changes. `src/__tests__/design-tokens.spec.ts` enforces theme parity and blocks hardcoded colors or `font-size` in `.vue` files.

## References

https://vuetifyjs.com/llms.txt
