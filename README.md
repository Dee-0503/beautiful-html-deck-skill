# Beautiful HTML Deck Skill

Standalone Agent Skill for building polished browser-native HTML slide decks from a bundled template library.

## What it does

- Selects visually distinct templates from `assets/library/index.json`.
- Generates preview HTML files and final deck HTML files outside the skill package.
- Defaults to Simplified Chinese for Chinese conversations unless another language is requested.
- Validates generated deck HTML with `scripts/validate-deck.mjs`.
- Optionally exports final HTML decks to PDF with `scripts/export-pdf.mjs` when Chrome/Chromium is available.

## Install locally

Copy this directory to your skills folder:

```bash
mkdir -p ~/.claude/skills
cp -R . ~/.claude/skills/beautiful-html-deck
```

Restart Claude Code, then ask for a beautiful HTML presentation or template-based slide deck.

## Required runtime files

Keep these files in the installed skill package:

```text
SKILL.md
assets/
references/
scripts/
```

`tests/` is for development and does not need to be included in a minimal runtime package.

## Development checks

```bash
node --test "tests/e2e/validate-deck.test.mjs" "tests/e2e/export-pdf.test.mjs"
```
