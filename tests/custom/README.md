# Client-Specific Custom Overrides (`tests/custom/<client>/`)

Place client-specific test overrides under `tests/custom/<client>/` (for example, `tests/custom/penbrothers/PAY-PayGroups.spec.ts` or `tests/custom/dci/WS-TimeSheet.spec.ts`).

- **Generator protection:** `scripts/generate-module-specs.cjs` scans `tests/custom/<active-client>/` (and `tests/custom/`), skips generating any module whose filename already has a custom override, and never touches or overwrites files in this directory.
- **Run via CLI:** `CLIENT=<client> npm run test:custom` (or `npx playwright test --project=custom --headed`).
