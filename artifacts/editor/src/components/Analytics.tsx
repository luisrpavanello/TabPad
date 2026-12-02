import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  analyticsEnabled,
  initializeAnalytics,
  trackPageView,
} from "@/lib/analytics";
import type { Locale } from "@/i18n";

const consentKey = "tabpad.analytics-consent";

const copy: Record<
  Locale,
  { message: string; accept: string; decline: string }
> = {
  en: {
    message:
      "TabPad uses optional analytics to understand which features help people most. Your notes are never included.",
    accept: "Allow analytics",
    decline: "No thanks",
  },
  pt: {
    message:
      "O TabPad usa métricas opcionais para entender quais recursos ajudam mais. Suas notas nunca são incluídas.",
    accept: "Permitir métricas",
    decline: "Agora não",
  },
  es: {
    message:
      "TabPad usa analítica opcional para entender qué funciones ayudan más. Tus notas nunca se incluyen.",
    accept: "Permitir analítica",
    decline: "Ahora no",
  },
};

export function Analytics({ locale }: { locale: Locale }) {
  const location = useLocation();
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);

  useEffect(() => {
    if (!analyticsEnabled) return;
    const saved = window.localStorage.getItem(consentKey);
    if (saved === "granted" || saved === "denied") setConsent(saved);
  }, []);

  useEffect(() => {
    if (consent !== "granted") return;
    initializeAnalytics();
    trackPageView(`${location.pathname}${location.search}`);
  }, [consent, location.pathname, location.search]);

  if (!analyticsEnabled || consent !== null) return null;
  const t = copy[locale];

  const choose = (value: "granted" | "denied") => {
    window.localStorage.setItem(consentKey, value);
    setConsent(value);
  };

  return (
    <aside className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-lg border border-border bg-background p-3 shadow-lg sm:flex sm:items-center sm:gap-3">
      <p className="flex-1 text-xs leading-relaxed text-muted-foreground">
        {t.message}
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button
          onClick={() => choose("denied")}
          className="h-8 rounded-sm border px-2.5 text-xs font-medium"
        >
          {t.decline}
        </button>
        <button
          onClick={() => choose("granted")}
          className="h-8 rounded-sm bg-primary px-2.5 text-xs font-medium text-primary-foreground"
        >
          {t.accept}
        </button>
      </div>
    </aside>
  );
}
