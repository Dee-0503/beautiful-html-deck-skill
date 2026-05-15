# Output Contract

Create task-specific output folders outside the skill package. Recommended structure:

```text
<workspace>/beautiful-html-deck-output/
├── previews/
│   ├── 01-<template-slug>.html
│   ├── 02-<template-slug>.html
│   └── 03-<template-slug>.html
└── final/
    └── <deck-slug>/
        └── template.html
```

For every preview artifact:

1. Save a standalone HTML preview.
2. Include or copy any sibling assets required by the template.
3. Open the preview when possible.
4. Return the absolute path.

For the final deck:

1. Save the completed deck as local HTML.
2. Copy required sibling assets and runtime files.
3. Run `scripts/validate-deck.mjs <deck.html> --language=<target-language> --template=<template-slug>`.
4. Confirm validation covers HTML structure, slide sections, navigation, unresolved placeholders, local asset references, bundled template slug, and requested language markers.
5. Open the final HTML when possible.
6. Return the absolute path and one line explaining why the selected template fits the requested mood/occasion.

For PDF/PPTX requests:

1. Generate and validate the final HTML deck first.
2. Export PDF with `scripts/export-pdf.mjs <deck.html> --out <deck.pdf>` when Chrome/Chromium is available.
3. Treat missing Chrome/Chromium, Chrome export timeout, missing PDF output, or empty output as export failures; report the script error instead of claiming success.
4. Return the PDF path as the primary export artifact.
5. For PPTX, treat the PDF as the handoff artifact for a platform-specific converter unless the current environment already provides one. Do not promise editable PowerPoint structure.

Do not store generated previews, final decks, PDFs, or PPTX files inside `assets/`. Generated artifacts are runtime outputs, not skill assets.
