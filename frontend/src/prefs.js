import { useEffect, useState } from "react";

export const THEMES = ["midnight", "light", "contrast"];

// Reader preferences (theme, text size), saved in this browser only.
export function usePref(key, attr, fallback, allowed) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved && (!allowed || allowed.includes(saved))) return saved;
    } catch {
      /* storage blocked */
    }
    return fallback;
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
