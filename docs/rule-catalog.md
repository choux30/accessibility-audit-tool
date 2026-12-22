# Rule catalog

The registry in `src/engine/rules` adds ten detectors to thirteen selected axe checks. Mappings point to related WCAG criteria. A positive match alone cannot decide conformance. Use a WCAG 2.1 AA baseline except for the labeled target-size check.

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

## axe-core configuration

The allowlist in `src/engine/axeRunner.ts` keeps each check paired with a specific explanation. External preload and nested frame traversal are disabled. The tool uses references to the actual elements. It keeps incomplete rule names separate from findings.

| axe IDs | Criterion | How findings appear |
|---|---|---|
| color-contrast | 1.4.3 | Measured ratio, threshold and colors where available |
| aria-roles, aria-valid-attr, aria-valid-attr-value, aria-required-attr | 4.1.2 | Role, spelling, value or missing state |
| button-name | 4.1.2 | Unnamed button |
| link-name | 2.4.4 | link-purpose |
| image-alt | 1.1.1 | alt-quality |
| label, select-name | 1.3.1 | form-labels |
| html-has-lang, html-lang-valid | 3.1.1 | page-language-title or invalid language code |
| document-title | 2.4.2 | page-language-title |

The normalized rule names may cover more than one check. The reported count includes configured checks, even when a page contains no applicable nodes. Each finding has its own impact and confidence. Axe failures are certain observations about the static copy. Incomplete results require manual inspection and never add to the certain count.

## Maintenance

Add a typed detector and register it, write a template, add a positive and a near miss to the tests, and label the fixture independently. Increase the registry version for changed behavior. Review changes to the manifest against the HTML before accepting new numbers.
