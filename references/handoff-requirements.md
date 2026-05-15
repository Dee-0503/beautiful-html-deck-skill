# Handoff Requirements

## Goal

Convert the original `beautiful-html-templates` agent manual into a reusable skill package that works across Claude Code, Codex, and OpenClaw.

## Chosen Architecture: Option A

Keep original assets bundled in the skill handoff package for stable offline use.

Retain:

- `assets/library/index.json`
- `assets/library/templates/`
- `assets/library/runtime/`
- `assets/library/screenshots/`
- `scripts/build-index.mjs`
- `references/original-AGENTS.md`
- `references/original-README.md`

Do not retain generated `previews/` or `decks/` from individual runs.

## Required Developer Work

1. Review `SKILL.md` and references.
2. Convert this handoff folder into the target plugin/skill location.
3. Add a lightweight `scripts/validate-deck.mjs` if deterministic validation is desired.
4. Ensure the skill can locate bundled assets relative to its own directory.
5. Test in Claude Code.
6. Test with Codex/OpenClaw-equivalent file read/write and shell operations.
7. Verify Chinese-default behavior:
   - Chinese conversation with no language override produces Chinese deck content.
   - Explicit English request produces English deck content.
   - Template slugs and file names remain unchanged.
8. Verify browser fallback behavior when local HTML cannot be opened automatically.

## Important Product Decision

Default language is Simplified Chinese in Chinese/default context. User-specified language overrides the default.

## Notes

The original `AGENTS.md` is preserved as `references/original-AGENTS.md` for traceability. The new `SKILL.md` is not a verbatim rename; it restructures the workflow into skill architecture with progressive disclosure.
