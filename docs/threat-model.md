# Threat model

The source page can contain scripts, requests, fake forms, misleading visuals or private values. Both source HTML and report files are untrusted. The app needs a readable document to measure layout without giving the page script privileges.

1. Zod checks the input. The limit is 512 KiB of UTF-8 HTML. Reject trees over 5,000 visited nodes or 75 levels. The JSON comparison picker limits files to 8 MiB, checks the report schema, validates the manual item order and recalculates summary totals.
2. parse5 tokenizes the page without a browser document. Only selected HTML tags and attributes survive. Script elements, event handlers, embedded documents, foreign markup, base URLs, refreshes and resource attributes are dropped. Destinations become local fragment tokens while retaining equality. Form values and textarea contents are removed with limited exceptions such as button labels.
3. The first head element receives a restrictive content security policy. It denies resources by default, allows inline CSS for layout, and disallows forms, objects and base URLs. A static style suppresses ordinary animations. The iframe grants only same-origin access for inspection. It has no script permission. The application runs the bundled axe code from the parent with the audited window as its context. The preview is inert, noninteractive and clipped.
4. Report snippets use an attribute allowlist and a 240-character cap. React renders plain text. The HTML exporter encodes dynamic text. The Markdown exporter escapes prose and lengthens code fences. Imported reports never become sandbox documents.
5. No page database, analytics, account, remote checking endpoint, local storage or service worker is used. A new audit replaces the previous report and sandbox. A refresh discards the current session. A comparison retains a second report in memory until cleared or replaced.

## Residual risk

Sanitizing a page changes its behavior and appearance. External CSS, images, custom elements, interaction states, dynamic content, shadow trees and nested pages can be lost. Test the original page. Selectors and before/after examples are hints. Do not paste credentials, patient data or confidential content. Reports can include headings, labels, IDs, notes, file names, snippets and selected findings from the second page. Review saved files before sharing them.

Size limits reduce resource use but cannot guarantee responsiveness for pathological styles or markup. The tool depends on browser isolation and does not protect against malicious extensions, a compromised browser, page recovery features or arbitrary local software. Development mode uses Vite's local development connection. Use the standalone build for offline audits.

## Evidence

The production browser tests intercept attempted network calls on paste and upload, check that navigation and script side effects did not occur, inspect the stripped preview, and check local and session storage. The sanitizer and export tests cover the corresponding transformations. These examples are regression checks, not a security assessment.
