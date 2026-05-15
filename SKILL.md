---
name: beautiful-html-deck
description: This skill should be used when the user asks to build a beautiful HTML slide deck, create an HTML presentation, generate a PPT-like browser deck, adapt beautiful-html-templates, make a polished presentation from content, or turn a topic into a template-based slide deck.
version: 0.1.0
---

# Beautiful HTML Deck

Build polished browser-native slide decks from the bundled `beautiful-html-templates` library.

## Default Language

Default to Simplified Chinese when the conversation is Chinese or the user does not specify another target language. Follow explicit user language requirements when provided.

Apply the target language to slide titles, body copy, captions, chart labels, preview text, metadata text, and generated summaries. Keep template slugs, file names, code identifiers, product names, brand names, and proper nouns unchanged unless translation is explicitly requested.

When generating Chinese slides, replace every English placeholder in the selected template. Add CJK fallback fonts when needed while preserving the original template font first in the stack.

See `references/language-policy.md`.

## Workflow

1. Identify the user's deck topic, audience, occasion, mood, required language, and any source content.
2. If occasion or mood is missing, ask the original two-question prompt unless the runtime is autonomous. In autonomous mode, make a reasonable assumption and state it briefly.
3. Read `assets/library/index.json` before reading template HTML.
4. Pick three candidate templates by matching `mood`, `tone`, `best_for`, `formality`, `density`, and `scheme`. Make the three candidates visually distinct.
5. Read only each candidate's `template.html` and `template.json` as needed.
6. Generate one real title-slide preview per candidate using the user's actual topic, subtitle, author/date if available, and the target language.
7. Save preview files into a runtime output folder, not inside this skill package.
8. Open previews when the current platform supports opening local HTML. If not supported, return absolute paths.
9. Ask the user to choose a template. In autonomous mode, select the strongest fit and state the assumption.
10. Copy the chosen template folder into the user's output workspace.
11. Replace placeholders with user-specific content while preserving the template's visual system.
12. If more slides are needed, duplicate existing layouts. If a needed layout is missing, extend the chosen template using the same fonts, palette, spacing, decorations, chrome, and navigation behavior.
13. Copy `assets/library/runtime/` only when the selected template references runtime files.
14. Run `scripts/validate-deck.mjs <deck.html> --language=<target-language> --template=<template-slug>` to validate HTML structure, slide sections, navigation, unresolved placeholders, local asset references, bundled template slug, and requested language markers.
15. If the user asks for PDF export, run `scripts/export-pdf.mjs <deck.html> --out <deck.pdf>` after validation. Treat PPTX requests as a post-processing step from the PDF unless a platform-specific converter is available.
16. Open the final deck when supported and return its absolute path.

## Required Preservation Rules

Preserve the selected template's fonts, color palette, layout grid, slide-level classes, decorative elements, and navigation runtime. Do not mix layouts or components from other templates.

Replace headlines, body copy, numbers, names, dates, section labels, image placeholders, and authored placeholder tokens with real deck content.

See `references/adaptation-rules.md`.

## Platform Neutrality

Implement the workflow with the current platform's equivalent file read, file write, copy, shell, and browser-open capabilities. Do not require Claude Code-specific tool names in generated instructions.

See `references/platform-adapters.md`.

## Output Contract

Every generated artifact must be saved as a local file. Return absolute paths for all previews and the final deck. Open generated HTML files when the platform supports it.

See `references/output-contract.md`.

## Bundled Resources

- `assets/library/index.json` — compact template matching index.
- `assets/library/templates/` — full source templates.
- `assets/library/runtime/` — shared deck runtime.
- `assets/library/screenshots/` — visual reference screenshots.
- `scripts/build-index.mjs` — maintenance script to rebuild `index.json` from `template.json` files.
- `scripts/validate-deck.mjs` — validation script for generated deck HTML.
- `scripts/export-pdf.mjs` — exports generated deck HTML to PDF via local Chrome/Chromium print output.
- `references/original-AGENTS.md` — original upstream operating manual.
- `references/original-README.md` — original upstream README/gallery.
