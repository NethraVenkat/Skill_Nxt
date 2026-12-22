import React from "react";

export const GUIDE_IMAGE = "/art/venture-guide-cutout.png";
export const GUIDE_HERO_IMAGE = "/art/venture-guide-hero.png";

// Display crops use the unchanged source pixels; no regenerated character art.
export default function GuideCharacter({ variant = "avatar" }) {
  if (variant === "avatar")
    return (
      <img
        className="guide-character-avatar"
        src={GUIDE_IMAGE}
        alt="Nova, your venture guide"
        decoding="async"
      />
    );
  return (
    <span className={`guide-character-crop guide-character-crop--${variant}`}>
      <img
        src={variant === "hero" ? GUIDE_HERO_IMAGE : GUIDE_IMAGE}
        alt={
          variant === "hero"
            ? "Your venture guide seated beside a laptop, books, and holographic startup boards"
            : ""
        }
        decoding="async"
      />
    </span>
  );
}
