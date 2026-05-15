# Language Policy

Default to Simplified Chinese when the conversation is Chinese, when the user does not specify another target language, or when the surrounding working context is Chinese.

Use another language only when the user explicitly requests it or when supplied source material clearly requires it.

Apply the target language to:

- slide titles
- body copy
- captions
- chart labels
- section labels
- preview slide text
- generated speaker-facing summaries
- generated metadata such as date labels and author/context lines

Keep these unchanged unless translation is explicitly requested:

- template slugs
- file names
- code identifiers
- product names
- brand names
- proper nouns where translation would be unnatural

When generating Chinese decks:

- Replace every English placeholder in the template.
- Preserve the original template font first in each font stack.
- Add CJK fallback fonts after the original font.
- Prefer `Noto Sans SC` for sans-serif templates.
- Prefer `Noto Serif SC` for serif/editorial templates.
- Prefer `Noto Sans Mono CJK SC` or `Noto Sans Mono` fallback for mono/chrome labels when needed.
- Avoid rewriting the visual identity just to support Chinese; only adjust font stacks and text sizing when needed to prevent overflow.
