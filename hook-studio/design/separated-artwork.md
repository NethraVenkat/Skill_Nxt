# Separated artwork

Created with the built-in image-generation tool using the original Hook Studio design images as edit references.

- coach.png extracts the curly-haired coach, book, microphone, and desk as a transparent cutout.
- characters.png extracts the puppy, crow, and cat in three equal columns, with transparency.
- guides.png extracts six guide portraits in a three-column, two-row sheet.
- props.png extracts the schoolbag, moon and lunchbox, pencil and sharpener, and empty theater in a two-column, two-row sheet.
- backdrop.png is the theater environment with all UI, characters, and foreground props removed.

Prompts preserve the characters' identity, warm animated-feature rendering, poses, materials, and lighting. Each extraction requests the removal of all text, cards, controls, and frames. Foreground cutouts request genuine transparency. The backdrop requests dark emerald curtains, warm brass light, and a walnut floor with quiet space for live page content.

The application places these assets individually using Art.jsx. Generated full-page images are retained as references in the gallery.
