import { useEffect, useRef, useState } from "react";
import { THEMES, usePref } from "../prefs.js";

const SIZES = [
  { value: "normal", label: "Normal" },
  { value: "large", label: "Large" },
  { value: "xlarge", label: "Extra large" },
];

const THEME_INFO = {
  midnight: { label: "Midnight", hint: "Dark, for dim rooms" },
  light: { label: "Light", hint: "For bright rooms" },
  contrast: { label: "High contrast", hint: "Best on weak projectors" },
};

const MODES = [
  { value: "buggy", label: "Vibe-coded" },
  { value: "fixed", label: "Fixed" },
];

function ThemeSwitch() {
  const [theme, setTheme] = usePref("vc-theme", "theme", "midnight", THEMES);
  return (
    <fieldset className="theme-switch">
      <legend className="sr-only">Theme</legend>
      {THEMES.map((t) => (
        <label key={t} className="theme-option" title={THEME_INFO[t].hint}>
          <input type="radio" name="theme" value={t} checked={theme === t} onChange={() => setTheme(t)} />
          <span className="theme-option-text">
            <span className={`swatch swatch-${t}`} aria-hidden="true" />
            <span className="theme-name">{THEME_INFO[t].label}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function SizeMenu() {
  const [size, setSize] = usePref("vc-size", "size", "normal", SIZES.map((s) => s.value));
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
      <button ref={btnRef} type="button" className="nav-btn" aria-expanded={open}
        aria-controls="size-panel" onClick={() => setOpen(!open)}>
        <span aria-hidden="true" className="aa">Aa</span>
        Text size
      </button>
      {open && (
        <div className="menu-panel" id="size-panel">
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
    <header className="site-header">
      <div className="banner" role="note">
        <p>
          <span className={`banner-dot dot-${mode}`} aria-hidden="true" />
          {mode === "buggy"
            ? "You are running the Vibe-coded agent, the original version with its bugs."
            : "You are running the Fixed agent, the version after the fixes."}
        </p>
      </div>

      <div className="nav-wrap">
        <nav className="nav" aria-label="VibeCheck controls">
          <a className="wordmark" href="/" aria-label="VibeCheck home">
            <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
              <rect x="1" y="1" width="26" height="26" rx="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M8 14.5l4 4L20.5 10" fill="none" stroke="currentColor" strokeWidth="2.6"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            VibeCheck
          </a>

          <div className="nav-controls">
            <fieldset className="mode-switch">
              <legend className="sr-only">Agent version</legend>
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
            </fieldset>

            <ThemeSwitch />
            <SizeMenu />

            <button type="button" className="nav-btn" onClick={clear}>
              {cleared ? "History cleared" : "Clear history"}
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
