# Shared guide character

The latest supplied assets are copied without changing their image pixels or transparency:

- `public/art/venture-guide-cutout.png`: clean character, 1216 × 1293, used for guide avatars and the HQ portrait.
- `public/art/venture-guide-hero.png`: full illustrated character scene, 1536 × 1024, used on the homepage.

`src/GuideCharacter.jsx` provides one shared image source for the homepage figure, Venture HQ portrait, and every guide avatar used in onboarding, curriculum, lessons, labs, missions, simulator, and practice pages.

`src/guide-character.css` displays face crops for small portraits and the complete transparent illustration on the homepage. The former polygon silhouette mask has been removed. Existing lesson text, guide naming, and interactions are retained. The target illustration in HQ is a separate asset and remains in place.

`src/landing-reference.css` follows the supplied homepage reference: serif title and working actions on the left, observatory and seated founder on the right, the original “Every great company starts with someone who notices a problem” quote, and a four-step journey footer. Compact and landscape layouts retain the one-screen arrangement.

The earlier `public/art/venture-guide.png` attachment is preserved as a prior asset and is no longer the active guide image.
