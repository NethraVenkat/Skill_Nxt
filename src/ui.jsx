import React, { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { X, ArrowRight, Sparkles } from "lucide-react";
import { glossary } from "./data.js";
import GuideCharacter from "./GuideCharacter.jsx";
export function Brand({ landing = false }) {
  return (
    <Link className="brand" to="/" aria-label="VentureCraft home">
      <span className="brand-icon">
        <Sparkles size={23} />
      </span>
      <span>
        <strong>VENTURECRAFT</strong>
        <small>{landing ? "Free · no sign-up" : "Learn by building"}</small>
      </span>
    </Link>
  );
}
export function Nova({ children }) {
  return (
    <aside className="nova">
      <span className="nova-avatar">
        <GuideCharacter />
      </span>
      <div>
        <span className="eyebrow">NOVA SAYS</span>
        <p>{children}</p>
      </div>
    </aside>
  );
}
export function PageTitle({ eyebrow, title, children, action }) {
  return (
    <div className="page-title">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {children && <p className="muted">{children}</p>}
      </div>
      {action}
    </div>
  );
}
export function Card({ children, className = "", ...props }) {
  return (
    <section className={`card ${className}`} {...props}>
      {children}
    </section>
  );
}
export function Progress({ value, label }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}
export function Term({ children, term }) {
  const entry = glossary.find(
    (x) => x.term.toLowerCase() === (term || String(children)).toLowerCase(),
  );
  const id = useId();
  const popup = useRef();
  const trigger = useRef();
  const [open, setOpen] = useState(false);
  const show = () => {
    const panel = popup.current;
    if (!panel) return;
    if (panel.matches(":popover-open")) {
      panel.hidePopover();
      return;
    }
    panel.showPopover();
    const rect = trigger.current.getBoundingClientRect();
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    panel.style.left = `${Math.max(12, Math.min(rect.left, innerWidth - width - 12))}px`;
    panel.style.top = `${Math.max(12, Math.min(rect.bottom + 10 + height <= innerHeight - 12 ? rect.bottom + 10 : rect.top - height - 10, innerHeight - height - 12))}px`;
  };
  useEffect(() => {
    const dismiss = (event) => {
      if (event.target !== popup.current) popup.current?.hidePopover();
    };
    window.addEventListener("resize", dismiss);
    window.addEventListener("scroll", dismiss, true);
    return () => {
      window.removeEventListener("resize", dismiss);
      window.removeEventListener("scroll", dismiss, true);
    };
  }, []);
  return entry ? (
    <span className="term-wrap">
      <button
        ref={trigger}
        type="button"
        className="term"
        aria-controls={id}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={show}
      >
        {children}
      </button>
      <span
        ref={popup}
        popover="auto"
        className="term-popover"
        role="tooltip"
        id={id}
        onToggle={(event) => setOpen(event.newState === "open")}
      >
        <strong>{entry.term}</strong>
        <span>{entry.meaning}</span>
        <small>Example: {entry.example}</small>
        <small className="muted">Click outside or press Escape to close.</small>
      </span>
    </span>
  ) : (
    <>{children}</>
  );
}
export function SimpleText({ text }) {
  return (
    <>
      {String(text || "")
        .split(/(\[\[.*?\]\])/g)
        .map((part, i) =>
          part.startsWith("[[") ? (
            <Term key={i}>{part.slice(2, -2)}</Term>
          ) : (
            part
          ),
        )}
    </>
  );
}
export function Field({
  label,
  value,
  onChange,
  area = false,
  help,
  ...props
}) {
  const id = useId();
  const Component = area ? "textarea" : "input";
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Component
        id={id}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      {help && <small className="muted">{help}</small>}
    </div>
  );
}
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  format = String,
}) {
  const id = useId();
  return (
    <div className="slider-field">
      <div>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{format(value)}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
export function Tabs({ items, prefix }) {
  return (
    <nav className="subnav" aria-label={prefix === "/labs" ? "Labs" : "Arena"}>
      {items.map(([id, icon, name]) => (
        <Link
          key={id}
          to={`${prefix}/${id}`}
          className={location.pathname === `${prefix}/${id}` ? "active" : ""}
        >
          {icon} {name}
        </Link>
      ))}
    </nav>
  );
}
export function Modal({ title, children, onClose }) {
  const ref = useRef();
  const id = useId();
  useEffect(() => {
    const previous = document.activeElement;
    const dialog = ref.current;
    dialog.showModal();
    const close = (e) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", close);
    return () => {
      dialog.removeEventListener("cancel", close);
      if (dialog.open) dialog.close();
      previous?.focus?.();
    };
  }, []);
  return (
    <dialog ref={ref} className="modal" aria-labelledby={id}>
      <div className="modal-top">
        <h3 id={id}>{title}</h3>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Empty({ icon = "✦", title, children, link, label }) {
  return (
    <div className="empty">
      <span className="empty-icon">{icon}</span>
      <h3>{title}</h3>
      <p className="muted">{children}</p>
      {link && (
        <Link className="button primary" to={link}>
          {label || "Get started"} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
export function DownloadButton({
  name,
  data,
  children,
  className = "button secondary",
}) {
  return (
    <button
      className={className}
      onClick={() =>
        download(
          name,
          typeof data === "string" ? data : JSON.stringify(data, null, 2),
          "application/json",
        )
      }
    >
      {children}
    </button>
  );
}
export function download(name, data, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  throw Error(
    "Copy is unavailable here. Select the link and copy it manually.",
  );
}
export function Missing() {
  return (
    <Empty
      icon="🧭"
      title="This page is off the map"
      link="/hq"
      label="Go to Venture HQ"
    >
      Choose a page from your learning journey.
    </Empty>
  );
}
