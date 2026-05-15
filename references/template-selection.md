# Template Selection

Read `assets/library/index.json` before opening template HTML files. Use the index as the primary matching surface to keep context usage low.

Match candidates by:

1. `mood` — emotional fit such as confident, quiet, playful, editorial, warm, dramatic.
2. `tone` — voice/personality such as graphic, literary, polished, rebellious.
3. `best_for` — strongest descriptive fit for the user's occasion and taste.
4. `formality` — sanity-check against audience and stakes.
5. `density` — match slide content volume.
6. `scheme` — respect explicit light/dark preferences.
7. `avoid_for` — treat as a soft warning, not a hard veto.

Pick three candidates that are genuinely different enough to compare. Avoid three near-identical editorial or corporate options unless the user explicitly asks for a narrow style range.

Default Chinese context does not imply Chinese visual style. Still match the user's occasion and mood first.

Generate title-slide previews with real topic content in the target language. Do not show generic lorem ipsum or untranslated template placeholder text.

In autonomous mode, still produce three previews, then select the strongest match automatically and state the assumption briefly.
