# Verification record

Local run on December 22, 2026. Clearpath 1.0.0, custom registry 1.0.0, axe-core 4.14.1, Node.js 24 and Playwright 1.56.1. The evidence covers the packaged browser build. See the [GitHub Actions history](https://github.com/choux30/accessibility-audit-tool/actions) for hosted runs.

| Check | Observed result |
|---|---|
| TypeScript, ESLint, Vite build | Passed. Rollup skipped two optimization annotations in the Zod dependency. |
| Vitest | 79 passed across five files |
| Playwright | 38 passed, including 34 Chromium cases and four Firefox repeats |
| Core audit | Both browsers completed inspection, filtering, a failed keyboard note, comparison and JSON export. They also checked determinism, JSON imports and clearing previous state. |
| Chromium keyboard test | Ran the sample, opened and closed a finding, recorded a manual result, compared versions and downloaded HTML with the keyboard. Focus stayed outside the preview. |
| Chromium host interface | Zero axe violations across nine states using the default axe rules with nested frame scanning disabled. States covered summary, expanded finding, manual checks, comparison results, paste, file picker, export menu, guide and the zero-findings view. |
| Layout and preferences | No horizontal page overflow at 640, 390 or 320 CSS pixels in the three report sections. Forced colors and reduced motion emulation passed focus and animation assertions. |
| Privacy regression | Intercepted zero network requests during each hostile paste and file test. No test payload effects or writes to local or session storage were observed. |
| Measurement | 33/33 expected labels matched and 33/33 reported findings matched. All six fixed and near-miss pages returned zero findings. These are author-written fixtures and establish no real-world accuracy rate. |
| Readability | Advisory script completed. It estimates syllables and can misread code terms. |
| Local file | Chromium opened the packaged HTML offline, highlighted the search button, compared the fixed page and downloaded HTML, Markdown and JSON. Each export contained the limits statement, a manual item and the candidate label. |

## Review examples

- The search icon at `#go` has no name. The fixed control adds an accessible name of Search. The form field at `#catalog` gets an associated label.
- The small text at `#kicker` measured 2.53 to 1 against a required 4.5 to 1 in the broken page. The fixed page uses darker text. Axe left parts of the page unresolved for contrast, so the report calls for manual review.
- The events heading at `#events` jumps from h1 to h3. The fixed version uses h2. The original finding is labeled likely.
- A hand count for link-purpose gives one unclear link on broken-1, two matching names with different destinations on broken-4, an empty link on broken-5 and a bare URL on broken-6. The five matches give 5/5 precision and 5/5 recall on this corpus.

## Manual verification still pending

No VoiceOver or other live screen-reader pass has been performed. Narrow CSS viewports approximate reflow at 200% and 400% from a 1280-pixel window. They do not verify native zoom or real assistive technology.

On a Mac, open the build in Safari, enable keyboard navigation and start VoiceOver with Command-F5. Check the following and record the date, browser, OS, result and any issue for each task.

1. Navigate by headings and form controls. Confirm that the preview is skipped.
2. Run the broken sample. Listen for completion and the report title. Open a finding and read the issue, impact, confidence, example and copy confirmation.
3. Apply each filter. Confirm that the number shown changes and the hidden groups disappear from navigation.
4. Mark one check failed, enter a note, compare the fixed page and inspect the exported report.
5. Use native zoom at 200% and 400%. Inspect focus, readability and scrolling. Repeat with a real contrast theme and reduced motion.

The results above describe local testing. The published demo uses a static copy of the reviewed browser build.
