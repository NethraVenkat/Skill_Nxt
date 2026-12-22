# Approved Venture HQ design

The HQ page recreates the approved generated mockup as React components. Navigation, lesson checkpoints, next lesson, profile menu, and statistic cards remain functional. Progress and company values come from the existing saved state; the sample values in the mockup are not substituted for real data.

Assets:

- `public/art/hq-approved-reference.png`: approved mockup, also used as a CSS sprite for Nova and the target illustration. The interface itself is rendered in React.
- `public/art/hq-backdrop.png`: clean background generated with the built-in `image_gen.imagegen` tool using the approved mockup as its reference.
- `src/hq-mockup.css`: responsive styles scoped to Venture HQ.

Background generation prompt:

> Edit this approved website mockup into its clean BACKGROUND ART ASSET ONLY, for use behind a real coded interface. Remove every interface element: all text, sidebar icons and branding, headings, profile chip, the Nova portrait, progress strip and dots, every card, all buttons, the target-and-people illustration, all stat icons and numbers, all borders and the cursor. Inpaint the hidden backdrop naturally. PRESERVE the existing background composition, perspective, exact warm sunset palette, dark navy tint, soft defocus, brass globe frame near the upper center/right, windows at right, city lights and observatory floor. Keep the globe and architecture in their original positions. The left approximately 18% may remain a plain dark navy gradient, since the real sidebar will cover it. This is a precise UI-removal edit, not a redesigned scene. Full-bleed widescreen backdrop at the same aspect ratio as the input. Keep the existing dimness and blur, with understated golden lighting. Absolutely no text, no interface shapes, no portrait, no foreground icons, no watermark.

The desktop composition is designed around the approved 1672 × 941 reference. Subsequent requested refinements soften the highlights, use Plus Jakarta Sans for dashboard headings, and reuse the shared navigation styling, icon set, 288px sidebar, and alignment from the other pages. Small screens rearrange the controls to keep them usable. Extra scrolling may be needed with increased text size or unusually short windows.
