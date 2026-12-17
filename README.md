# PENBROTHERS HRIS / Payroll — Playwright E2E Test Suite

Modular End-to-End automation suite built with **Playwright + TypeScript** using the **Page Object Model (POM)** architecture for the NBS HRIS / Payroll (Sencha ExtJS + PHP + MySQL) web application.

## Project Structure

```text
├── docs/
│   └── MODULE_MAP.md            # Discovered Apache/URL config & full module tree
├── fixtures/
│   └── app.fixture.ts           # Custom Playwright fixtures (desktopPage, serverMonitor)
├── pages/
│   ├── BasePage.ts              # Shared ExtJS button/error helpers
│   ├── LoginPage.ts             # LoginForm.js selectors & auth flow
│   ├── DesktopPage.ts           # Classic/Topaz/Dashboard desktop + TreeNavigation
│   ├── ModuleCrudPage.ts        # Reusable ListBase + FormBase CRUD engine
│   └── modules/
│       ├── hrm/                 # Departments, Positions, Leave Types, Employees
│       ├── time-management/     # Holidays, Shift Schedules
│       ├── payroll/             # Pay Groups (PENBROTHERS), Earnings, Deductions, Allowances, Loan Types
│       └── administration/      # Branches, Users, Bank Transfer SFTP Setup (PENBROTHERS)
├── tests/
│   ├── auth.setup.ts            # Global login -> playwright/.auth/user.json
│   ├── smoke/                   # 16-module navigation & PHP/SQL/404 health suite
│   ├── hrm/
│   ├── time-management/
│   ├── payroll/
│   └── administration/
├── utils/
│   ├── env.ts                   # Typed .env loader
│   ├── extjsHelpers.ts          # ExtJS masks, combos, ServerErrorMonitor
│   └── testData.ts              # AUTO_TEST_<timestamp> dynamic data generators
├── playwright.config.ts
├── .env.example
└── .env
```

## Quick Start

1. Configure `.env` (copy from `.env.example`):
   ```env
   BASE_URL=http://<STAGING_IP>:<PORT>
   CLIENT_CODE=PENBROTHERS
   TEST_USERNAME=<username>
   TEST_PASSWORD='<password>'
   ```
2. Install dependencies & browser (already done in this workspace):
   ```powershell
   npm install
   npx playwright install chromium
   ```
3. Authenticate once (saves session cookies & `localStorage` token to `playwright/.auth/user.json`):
   ```powershell
   npm run test:auth
   ```
4. Run tests:
   ```powershell
   npm start                 # Full one-shot runner (activate -> refresh -> regression -> restore)
   npm run start:headed      # Same, in headed Chromium
   npm test                  # Run continuous all-modules regression
   npm run test:legacy       # Run per-module CRUD & smoke specs
   npm run test:ui           # Open Playwright UI mode
   npm run qa:ui             # Launch local QA Dashboard (http://localhost:4173)
   npm run report            # Open HTML report
   ```
