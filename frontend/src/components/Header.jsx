import { useEffect, useRef, useState } from "react";
import { systemTheme, usePref } from "../prefs.js";

const SIZES = [
  { value: "normal", label: "Normal" },
  { value: "large", label: "Large" },
  { value: "xlarge", label: "Extra large" },
];

const MODES = [
  { value: "buggy", label: "Vibe-coded" },
  { value: "fixed", label: "Fixed" },
];

function DisplayMenu() {
  const [theme, setTheme] = usePref("vc-theme", "theme", systemTheme());
  const [size, setSize] = usePref("vc-size", "size", "normal");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="menu" ref={wrapRef}>
      <button
        ref={btnRef}
        type="button"
        className="bar-btn"
        aria-expanded={open}
        aria-controls="display-panel"
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <path d="M3 16 7.5 4h1L13 16M4.6 12h7.3M14 16l2.2-6h.6L19 16m-4.2-2h3.4" fill="none"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Display
      </button>

      {open && (
        <div className="menu-panel" id="display-panel" role="group" aria-label="Display settings">
          <fieldset className="menu-group">
            <legend>Text size</legend>
            {SIZES.map((s) => (
              <label key={s.value} className="menu-option">
                <input type="radio" name="size" value={s.value} checked={size === s.value}
                  onChange={() => setSize(s.value)} />
                <span className={`size-sample size-${s.value}`} aria-hidden="true">Aa</span>
                {s.label}
              </label>
            ))}
          </fieldset>
          <fieldset className="menu-group">
            <legend>Theme</legend>
            {["light", "dark"].map((t) => (
              <label key={t} className="menu-option">
                <input type="radio" name="theme" value={t} checked={theme === t}
                  onChange={() => setTheme(t)} />
                <span className={`theme-swatch theme-${t}`} aria-hidden="true" />
                {t === "light" ? "Light" : "Dark"}
              </label>
            ))}
          </fieldset>
        </div>
      )}
    </div>
  );
}

export default function Header({ mode, onModeChange, onClearHistory }) {
  const [cleared, setCleared] = useState(false);

  const clear = async () => {
    if (await onClearHistory()) {
      setCleared(true);
      setTimeout(() => setCleared(false), 2000);
    }
  };

  return (
    <header className="appbar">
      <div className="appbar-inner">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="3.2"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div className="brand-text">
            <h1>VibeCheck</h1>
            <p>Understand the code AI wrote for you</p>
          </div>
        </div>

        <div className="appbar-actions">
          <fieldset className="mode-switch">
            <legend className="sr-only">Agent version</legend>
            <span className="mode-switch-label" aria-hidden="true">Agent</span>
            <div className="mode-track">
              {MODES.map((m) => (
                <label key={m.value} className={`mode-option mode-${m.value}`}>
                  <input type="radio" name="mode" value={m.value} checked={mode === m.value}
                    onChange={() => onModeChange(m.value)} />
                  <span className="mode-option-text">
                    <span className="mode-dot" aria-hidden="true" />
                    {m.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <DisplayMenu />

          <button type="button" className="bar-btn" onClick={clear}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5v3.2h3.2" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {cleared ? "History cleared" : "Clear history"}
          </button>
        </div>
      </div>
    </header>
  );
}
