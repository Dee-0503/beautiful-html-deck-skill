# Adaptation Rules

## Preserve

Preserve these parts of the chosen template because they define the design system:

- font imports and primary font families
- color palette and CSS variables
- layout grid and positioning model
- slide-level CSS classes
- decorative elements such as brackets, paper grain, geometric shapes, doodles, SVGs, and image treatments
- navigation behavior and runtime files
- spacing rhythm and component grammar
- chrome such as page numbers, section labels, top bars, bottom marks, and corner ornaments

Do not combine layouts or components from different templates.

## Replace

Replace all authored placeholder content with user-specific content:

- headlines
- body copy
- list items
- captions
- numbers and stats
- names, dates, author lines, and attribution lines
- section labels and placeholder tokens
- image placeholders, while preserving dimensions and framing

## Extend

When a required slide layout is missing, design the new layout inside the chosen template's design system:

- Use the same fonts and weights.
- Use existing colors and accents.
- Reuse the same grid and spacing rhythm.
- Reuse decorative vocabulary.
- Reuse existing component grammar for stats, cards, quotes, timelines, comparisons, and tables.
- Preserve the same navigation/chrome behavior.

A new slide should look like it belongs between two existing slides from the same template.

## Chinese Deck Adjustments

When Chinese text causes overflow:

1. Try shorter Chinese copy first.
2. Adjust line breaks within the existing layout.
3. Slightly reduce font size only within the template's established scale.
4. Add CJK fallback fonts without replacing the original font identity.
5. Do not remove decorations or redesign the slide unless necessary.
