// src/app/components/LanguageSwitcher.client.tsx
"use client";

import { useTranslation } from "react-i18next";
import { Button } from "./ui/button";

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const switchTo = (lng: string) => () => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex gap-4">
      <Button
        variant="secondary"
        className="px-4 py-2"
        onClick={switchTo("en")}
      >
        Inglês
      </Button>
      <Button variant="secondary" onClick={switchTo("pt")}>
        Português
      </Button>
    </div>
  );
}
