import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const A11yCtx = createContext(null);

export function AccessibilityProvider({ children }) {
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem("a11y_hc") === "1");
  const [fontScale, setFontScale] = useState(() => Number(localStorage.getItem("a11y_scale") || 1));
  const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem("a11y_rm") === "1");
  const [language, setLanguage] = useState(() => localStorage.getItem("a11y_lang") || "en");

  useEffect(() => {
    document.documentElement.classList.toggle("hc-mode", highContrast);
    document.documentElement.style.fontSize = `${16 * fontScale}px`;
    localStorage.setItem("a11y_hc", highContrast ? "1" : "0");
    localStorage.setItem("a11y_scale", String(fontScale));
    localStorage.setItem("a11y_rm", reduceMotion ? "1" : "0");
    localStorage.setItem("a11y_lang", language);
  }, [highContrast, fontScale, reduceMotion, language]);

  const value = useMemo(() => ({
    highContrast, setHighContrast, fontScale, setFontScale,
    reduceMotion, setReduceMotion, language, setLanguage,
  }), [highContrast, fontScale, reduceMotion, language]);

  return <A11yCtx.Provider value={value}>{children}</A11yCtx.Provider>;
}

export const useA11y = () => useContext(A11yCtx);

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "pt", label: "Português" },
  { code: "ar", label: "العربية" },
  { code: "de", label: "Deutsch" },
  { code: "ja", label: "日本語" },
  { code: "hi", label: "हिन्दी" },
];
