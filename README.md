# emmie-test-automation

End-to-end tests for the public, signed-out pages of [tryemmie.com](https://tryemmie.com), written with Playwright and TypeScript.

## 1. Overview

The suite exercises what a signed-out visitor can see and do on the public site: the home page, pricing, the FAQ, the legal pages, the sign-in page and the navigation that connects them. It runs against the live site and is strictly read-only:

- No form is submitted. Sign-in, account creation and phone verification forms are inspected for their fields only.
- No account is created, no message is sent and no purchase is started.
- Requests to third-party analytics hosts are blocked by default, so test runs are not counted as visits.
- Load is kept low: three workers at most, one retry on CI only, and link targets are requested one at a time.

Coverage is grouped into four suites:

| Suite | Folder | What it covers |
| --- | --- | --- |
| Smoke | `specs/smoke` | Page structure, calls to action, plan cards, FAQ accordion, legal pages, sign-in forms, internal links, the not-found page |
| Journeys | `specs/journeys` | Multi-step visitor journeys across several pages |
| Responsive | `specs/responsive` | Navigation and layout on desktop, tablet and phone |
| Quality | `specs/quality` | Search and sharing metadata, structured data, robots.txt, sitemap, accessibility scans |

An optional scaffold for signed-in tests lives in `specs/auth`. It is skipped unless credentials are provided (see section 3).

## 2. Architecture

The framework is a layered Component Object Model. Each layer only talks to the layer directly below it, and specs never contain selectors.

```text
specs/**/*.e2e.ts            what is verified
        |
        v
src/journeys/                multi-step visitor journeys; every step is a test.step
        |
        v
src/screens/                 one class per page; composes components, owns navigation to itself
        |
        v
src/components/              one class per UI fragment, rooted at a locator
        |
        v
Playwright locators          role, label and landmark based wherever the page allows

src/support/                 env config, device matrix, fixtures, global setup, shared helpers
src/reporting/               custom reporter that writes reports/summary.md
```

- **Components** (`src/components`) model one reusable fragment each: `navBar`, `footer`, `heroSection`, `pricingCard`, `billingToggle`, `faqAccordion`, `signInOptions`, `emailSignInForm` and so on. A component is constructed with a `root` locator and exposes only the queries and behaviour of that fragment.
- **Screens** (`src/screens`) compose components. Every marketing screen has a `navBar`, a `footer` and its own sections, knows its path, and offers `open()` and `expectLoaded()`.
- **Journeys** (`src/journeys`) are functions that take the screens and walk a visitor through several of them, for example comparing plans and heading to sign-up.
- **Support** (`src/support`) holds the environment configuration, the device matrix, the test fixtures, the global reachability check and small helpers for links, viewport measurements and accessibility scans.
- **Reporting** (`src/reporting`) holds the summary reporter described in section 5.

## 3. Getting started

Requirements: Node.js 20.19 or newer.

```bash
npm install
npx playwright install chromium
cp .env.example .env    # optional; the defaults target the public site
```

Environment variables (all optional, documented in `.env.example`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `BASE_URL` | `https://tryemmie.com` | Site under test |
| `E2E_EMAIL` | empty | Account email for the signed-in scaffold |
| `E2E_PASSWORD` | empty | Account password for the signed-in scaffold |
| `BLOCK_ANALYTICS` | `true` | Abort requests to third-party analytics hosts during runs |
| `CI` | unset | Set by CI providers; switches to two workers, one retry and no focused specs |

Before any browser starts, a global setup requests `BASE_URL` once and stops the run with an explanatory message if the site cannot be reached.

The signed-in scaffold (`specs/auth`) signs in through the email form and stores the browser session under `.auth/`, which is ignored by version control. Without `E2E_EMAIL` and `E2E_PASSWORD` both the setup and the signed-in spec are reported as skipped. Never commit `.env` or the contents of `.auth/`.

## 4. Running by suite and device

Run everything on all three devices:

```bash
npm test
```

Run one suite:

```bash
npm run test:smoke
npm run test:journeys
npm run test:responsive
npm run test:quality
```

Run one device:

```bash
npm run test:desktop
npm run test:tablet
npm run test:phone
```

Suites and devices can be combined, and a single file or title can be selected in the usual Playwright way:

```bash
npx playwright test specs/journeys --project=phone
npx playwright test specs/smoke/pricing.e2e.ts --project=desktop
npx playwright test -g "billing switch"
```

The device matrix is defined in `src/support/devices.ts`. All three profiles use Chromium:

| Project | Playwright device | Navigation | Plan cards |
| --- | --- | --- | --- |
| `desktop` | Desktop Chrome | links in the bar | side by side |
| `tablet` | Galaxy Tab S9 (portrait) | behind a menu button | stacked |
| `phone` | Pixel 7 | behind a menu button | stacked |

Checks whose result cannot depend on the viewport (metadata, link targets, legal text, form fields) are tagged `@desktop-only` and run on the desktop project only. This keeps the number of page loads down without losing coverage.

Static checks:

```bash
npm run lint
npm run typecheck
npm run test:list
```

## 5. Reports

Every run produces two reports:

- `playwright-report/`: the Playwright HTML report. Open it with `npm run report`. Failed tests include a trace and a screenshot; accessibility tests attach the full list of axe findings; the link check attaches the status of every target.
- `reports/summary.md`: a Markdown summary written by `src/reporting/summaryReporter.ts`. It contains the overall result and duration, totals, a per-project table, the slowest tests, and every failure with the first line of its error.

The workflow in `.github/workflows/quality.yml` runs lint, typecheck and `npx playwright test --list` on every push and pull request. Its manually triggered job runs the desktop project against the live site and uploads both reports as artifacts.

Accessibility scans assert that there are no violations of critical impact. Findings of lower impact are attached to the report rather than asserted.

## 6. Conventions

- Formatting: 4-space indentation, double quotes, semicolons. Enforced by ESLint (flat config) with `typescript-eslint` and `@stylistic/eslint-plugin`. No other formatter is used.
- File names are camelCase (`pricingScreen.ts`, `navBar.ts`); specs end in `.e2e.ts`, setup files in `.setup.ts`.
- Top-level functions are `function` declarations. Object shapes are `interface`s.
- Components and screens are classes with a `root` locator. Every module starts with a JSDoc block that says what it models.
- Locators prefer roles, labels and landmarks. Structural CSS is used only where the page offers no semantic handle, and only inside components and screens.
- Specs and journeys contain no selectors; they use screens and components only.
- Assertions describe behaviour observed on the live site and favour structure over marketing copy, which changes often.
- The public specs never submit a form. The account creation and phone forms expose their fields but no submit behaviour; the only submitting method in the component layer is the email sign-in used by the optional signed-in scaffold.

## License

MIT. See `LICENSE`.
