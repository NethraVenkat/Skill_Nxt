import React, { useEffect, useRef } from "react";

export function sceneForPath(path) {
  if (
    path.startsWith("/curriculum") ||
    path.startsWith("/lessons") ||
    path.startsWith("/passport") ||
    path.startsWith("/glossary")
  )
    return "studio";
  if (path.startsWith("/simulator") || path.startsWith("/labs"))
    return "laboratory";
  if (path.startsWith("/roleplay")) return "arena";
  if (path.startsWith("/missions")) return "validation";
  if (path.startsWith("/cohort") || path.startsWith("/demo-day"))
    return "auction";
  return "observatory";
}

export default function SceneBackground({
  scene = "observatory",
  variant = "app",
}) {
  const ref = useRef(null);
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !matchMedia("(pointer: fine)").matches
    )
      return;
    let frame = 0;
    const move = (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        ref.current?.style.setProperty(
          "--depth-x",
          String((event.clientX / innerWidth - 0.5) * 2),
        );
        ref.current?.style.setProperty(
          "--depth-y",
          String((event.clientY / innerHeight - 0.5) * 2),
        );
      });
    };
    const leave = () => {
      ref.current?.style.setProperty("--depth-x", "0");
      ref.current?.style.setProperty("--depth-y", "0");
    };
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);
  const image =
    variant === "hq" ? "/art/hq-backdrop.png" : `/art/${scene}.webp`;
  return (
    <div
      className={`scene-bg${variant === "hq" ? " scene-bg--hq" : variant === "home" ? " scene-bg--home" : ""}`}
      ref={ref}
      aria-hidden="true"
    >
      <img
        key={image}
        className="scene-plate"
        src={image}
        alt=""
        fetchPriority="high"
      />
      <div
        className="scene-light scene-light--city"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div
        className="scene-light scene-light--core"
        style={{ backgroundImage: `url(${image})` }}
      />
      {variant === "home" && (
        <svg
          className="scene-route"
          viewBox="0 0 1600 900"
          preserveAspectRatio="none"
        >
          <path d="M835 484 Q1100 130 1335 405 Q1230 650 954 480" />
        </svg>
      )}
      <div
        className={`scene-shade ${variant === "home" ? "" : "scene-shade--app"}`}
      />
      <div className="scene-reflection" />
    </div>
  );
}
