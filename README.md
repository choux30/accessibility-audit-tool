Automated checks catch only a subset of accessibility barriers. Clearpath does not certify WCAG or Section 508 compliance. Every audit requires manual keyboard and screen-reader testing, even when the report is clean.

# Clearpath | Accessibility auditor

Clearpath turns a static page into a prioritized set of findings with a person affected, a proposed fix and a copyable code example. Developers can compare revisions and keep a separate record of hands-on tests. The downloadable build runs offline.

[Open Clearpath](https://choux30.github.io/accessibility-audit-tool/) · [View test runs](https://github.com/choux30/accessibility-audit-tool/actions/workflows/ci.yml) · [Download the standalone HTML](https://raw.githubusercontent.com/choux30/accessibility-audit-tool/gh-pages/index.html)

## Try it in two minutes

Open the demo above or save the standalone HTML and open it in a desktop browser. The root `index.html` on the main branch is the Vite development entry point.

1. Select **Cedar Library · Broken** and choose **Run audit**. The first report also runs automatically on launch.
2. Open the first three findings. Locate the unnamed search button, low-contrast text and unlabeled search field in the highlighted preview. Check the before and after examples.
3. Select **Compare**. Keep **Cedar Library · Fixed** and press **Compare** in the form. Expect seven fixed, zero remaining and zero new findings. Some contrast checks still need human review.
4. Visit **Manual checks**. Leave anything you did not test marked **Not tested**. Under **Export**, choose printable HTML, Markdown or JSON. The comparison travels with the baseline report.
5. For your own page, paste HTML or upload an HTML file up to 512 KiB. Export any existing notes before starting a new audit. Use **Compare** for a second version without resetting the first.

![The library audit with impact and confidence counts next to the page preview](docs/audit.png)

## From an engine result to a fix

A report that names a rule can still leave a developer wondering what to change. The search button in the library fixture is a small example.

| Raw axe fields, abbreviated | Clearpath explanation |
|---|---|
| `id = button-name`, `impact = critical`, `target = ["#go"]` | The button has no name a screen reader can announce. |
| `html = <button id="go"></button>` | A person listening to the controls may hear only “button” and miss what it does. |
| `help = Buttons must have discernible text` | Put the action in the button text. For an icon alone, add a short aria-label that names the action. |

The sample retains its magnifying-glass icon and changes the markup to `<button id="go" aria-label="Search"></button>`. The developer decides which action name fits the page.

[Expanded example](docs/finding.png) · [Comparison screenshot](docs/comparison.png) · [Verification record](docs/verification.md)

## Architecture

React and TypeScript manage the view. Vite inlines the application, font and sample pages. Zod checks input and imported reports. The parse5 parser builds an inert tree. A sandboxed iframe renders a limited HTML copy at 900 × 660 CSS pixels. The application uses axe-core in the context of that document and runs ten custom detectors. Normalization merges matching observations, records both engines and orders findings by impact, confidence and identity. A shared report feeds the interface and all three export formats.

- **Local processing.** Audits of unpublished pages need no account or upload service. The app keeps the current report in memory. Downloads can contain page details and manual notes.
- **Hostile input.** The sandbox blocks scripts, forms and remote resources. Only a subset of markup and inline styles survives. See the [threat model](docs/threat-model.md).
- **Confidence as data.** Certain describes a directly observed condition. Likely describes a strong clue. Needs review records a question for a person. Impact is independent of certainty.
- **Curated explanations.** Templates insert the measured ratio, dimensions or observed text. There is no model call or automatic rewrite of a page.
- **No score.** A percentage grade would hide the gaps in automated coverage. Counts have denominators, incomplete checks stay visible, and the seven manual results never change an automated count.

Comparisons match the normalized rule ID, element selector and criterion. The criterion distinguishes, for example, a missing title and language on the same element. DOM moves can look like removals and additions. The baseline is the current audit. Import a compatible JSON report as the candidate to compare against saved findings. Only the base report in an imported file is used.

This project carries over the React form flow, keyboard focus management, accessibility checks and Playwright testing pattern from the savings onboarding project. The new work is document isolation, a typed detector registry, explainable findings and measurement against labeled examples. The project demonstrates accessibility engineering and QA practice. It is a portfolio project without a specialist credential or audit-firm claim.

## Custom checks

| Rule | Criterion | Impact | Confidence and reason for the custom check |
|---|---|---|---|
| heading-order | 1.3.1 | Moderate | A skipped heading is likely. A second h1 needs review because sections can have their own headings. Read the outline to judge the hierarchy. |
| link-purpose | 2.4.4 | Moderate | Generic labels and bare URLs are likely. Equal names with different destinations need review because surrounding text may clarify them. Accessible names take precedence. |
| alt-quality | 1.1.1 | Serious or minor | Missing text and file name patterns are certain observations. Captions, common prefixes and text over 150 characters need review. Empty decorative alt is allowed. Only people can judge meaning. |
| landmark-structure | 2.4.1, 1.3.1 | Moderate | Missing main is likely. Multiple unnamed menus and top-level text blocks outside common landmarks need review. Other bypass mechanisms can work. |
| positive-tabindex | 2.4.3 | Moderate | Positive values put controls before natural tab stops. The resulting barrier is likely. Verify the path by hand. |
| duplicate-id | 4.1.1, WCAG 2.1 only | Serious | A repeated nonempty ID is certain. The report lists potential label and ARIA references. Check which element was intended. This historical parsing criterion is absent from WCAG 2.2. |
| page-language-title | 3.1.1, 2.4.2 | Serious or minor | Missing language or title is certain. A generic title is likely. The tool cannot verify that the declared language matches the text. |
| form-labels | 1.3.1, 3.3.2 | Serious or moderate | Missing label associations and placeholder-only hints are certain observations. Stars and color differences on required labels need review. Look for an explanation elsewhere. |
| target-size | 2.5.8, WCAG 2.2 | Moderate | Width or height below 24 CSS pixels is likely. Some inline links are skipped. Check target spacing, equivalent controls and other exceptions manually. |
| focus-visibility-hint | 2.4.7 | Moderate | Removed outlines need review. A replacement can be in a separate rule, media query or external stylesheet. The first matching element represents a selector. |


The [full catalog](docs/rule-catalog.md) lists the 13 enabled axe checks, impact policies, exceptions and overlapping rules. The 23 checks are configured rules, including those with no applicable elements.

## How the tool can fail

| Failure | Guardrail | Evidence |
|---|---|---|
| Correct markup attracts a finding | Pair detections with negative cases and require a clean near-miss set | `e2e/rules.spec.ts`, `scripts/measure.ts` |
| A judgment call looks certain | Validate confidence and count each finding once | `tests/confidence.test.ts`, fixture confidence labels |
| HTML runs code or contacts a server | Tokenize first, use a tag and attribute allowlist, block scripts and resources in a sandbox | `tests/sanitize.test.ts`, `e2e/no-network.spec.ts` |
| Both engines report the same barrier | Merge by element and criterion with source credit | `tests/normalize.test.ts`, River Market label |
| A clean result is mistaken for a grade | Report separate counts and require the limits statement | `tests/export.test.ts`, `tests/confidence.test.ts` |
| A stale ruleset changes results | Lock dependencies, stamp all three versions, warn on comparison differences and rerun the corpus after updates | `package-lock.json`, `scripts/measure.ts`, export schema |
| A layout check misses external CSS | Flag partial checks, explain preview limits and require live testing | [Manual protocol](docs/verification.md) |
| A new audit destroys useful notes | Show export guidance and keep the baseline during a comparison | `e2e/audit-flow.spec.ts` |

## Measurement

The 12 pages are author-written fixtures. The 33 matched findings out of 33 reported and 33 seeded measure mechanics on these pages only. They do not estimate field accuracy. All three fixed pages and all three near misses produced zero findings. The six broken pages yielded 7, 6, 4, 6, 6 and 4 findings.

The measurement script opens the production build and downloads the JSON report for each sample. Only the script reads the manifest. Each expected rule, selector and confidence tuple can match once. Extra results, missing labels, changed confidence or missing detector coverage fail the gate. Every fraction below is a count on this small corpus.
| Rule | Precision (matched / reported) | Recall (matched / seeded) |
| --- | ---: | ---: |
| alt-quality | 4/4 | 4/4 |
| aria-required-attr | 1/1 | 1/1 |
| aria-roles | 1/1 | 1/1 |
| aria-valid-attr | 1/1 | 1/1 |
| aria-valid-attr-value | 1/1 | 1/1 |
| button-name | 1/1 | 1/1 |
| color-contrast | 1/1 | 1/1 |
| duplicate-id | 1/1 | 1/1 |
| focus-visibility-hint | 1/1 | 1/1 |
| form-labels | 3/3 | 3/3 |
| heading-order | 2/2 | 2/2 |
| html-lang-valid | 1/1 | 1/1 |
| landmark-structure | 4/4 | 4/4 |
| link-purpose | 5/5 | 5/5 |
| page-language-title | 3/3 | 3/3 |
| positive-tabindex | 1/1 | 1/1 |
| target-size | 2/2 | 2/2 |

## Verification and scope

Local verification passed 79 unit tests and 38 browser tests. Nine host-interface states returned zero axe violations in Chromium. Firefox repeated four core tests. [Verification](docs/verification.md) separates automation from live screen-reader and zoom checks, which remain pending. The CI workflow runs the gate on pushes and pull requests.

A static preview cannot reproduce a signed-in session, downloaded resources, live scripts or a complete user task. Never enter credentials. This version skips URL crawling, compliance scores, certification and silent repairs. A fixed finding means an observation disappeared at the matching selector. Verify the underlying task with a person.

## Run locally

Use Node.js 24 and npm. From the unzipped project directory, run these three commands.

```sh
npm ci
npm run dev
npm run build
```

Open the address printed by Vite. Stop the development server with Control-C before running the third command. It builds a standalone file in `dist`. For offline use, open that file directly. No dependency installation is needed to use the standalone download.

### Repeat verification

```sh
npx playwright install chromium firefox
npm run lint
npm test
npm run build
npm run e2e
npm run measure
npm run readability
node scripts/evidence.mjs
```

The last command refreshes the three sample screenshots and tests all download formats offline. The build includes [third-party notices](docs/third-party-notices.txt). Keep the lockfile with the source. GitHub Pages serves the reviewed standalone build from the root of the `gh-pages` branch. After changes, repeat verification before updating that branch and check the result in a signed-out browser.
