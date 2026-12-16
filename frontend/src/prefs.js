import { useEffect, useState } from "react";

// Reader preferences (theme, text size), saved in this browser only.
export function usePref(key, attr, fallback) {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    document.documentElement.dataset[attr] = value;
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage blocked: the setting still works for this visit */
    }
  }, [key, attr, value]);

  return [value, setValue];
}

export function systemTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
