"use client";

import { ReactNode, useEffect, useState } from "react";
import i18n from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import translations from "../translations.json";

export default function I18nProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const browserLang = navigator.languages?.[0] || navigator.language || "en";

    i18n
      .use(initReactI18next)
      .init({
        resources: translations,
        lng: browserLang.slice(0, 2),
        fallbackLng: "en",
        interpolation: { escapeValue: false },
      })
      .then(() => setReady(true));
  }, []);

  if (!ready) return null;

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
