import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  analyticsEnabled,
  disableAnalytics,
  initializeAnalytics,
  trackPageView,
} from "@/lib/analytics";
import type { Locale } from "@/i18n";

const consentKey = "tabpad.analytics-consent";

const copy: Record<
  Locale,
  {
    message: string;
    accept: string;
    decline: string;
    settings: string;
    settingsTitle: string;
    settingsDescription: string;
    enabled: string;
    disabled: string;
    askLater: string;
  }
> = {
  en: {
    message:
      "TabPad uses optional analytics to understand which features help people most. Your notes are never included.",
    accept: "Allow analytics",
    decline: "No thanks",
    settings: "Privacy & analytics",
    settingsTitle: "Privacy & analytics",
    settingsDescription:
      "Choose whether TabPad can use anonymous usage analytics. Your notes and editor content are never included.",
    enabled: "Allow analytics",
    disabled: "Disable analytics",
    askLater: "Ask me later",
  },
  pt: {
    message:
      "O TabPad usa métricas opcionais para entender quais recursos ajudam mais. Suas notas nunca são incluídas.",
    accept: "Permitir métricas",
    decline: "Agora não",
    settings: "Privacidade e métricas",
    settingsTitle: "Privacidade e métricas",
    settingsDescription:
      "Escolha se o TabPad pode usar métricas anônimas de uso. Suas notas e o conteúdo do editor nunca são incluídos.",
    enabled: "Permitir métricas",
    disabled: "Desativar métricas",
    askLater: "Perguntar depois",
  },
  es: {
    message:
      "TabPad usa analítica opcional para entender qué funciones ayudan más. Tus notas nunca se incluyen.",
    accept: "Permitir analítica",
    decline: "Ahora no",
    settings: "Privacidad y analítica",
    settingsTitle: "Privacidad y analítica",
    settingsDescription:
      "Elige si TabPad puede usar analítica anónima de uso. Tus notas y el contenido del editor nunca se incluyen.",
    enabled: "Permitir analítica",
    disabled: "Desactivar analítica",
    askLater: "Preguntar más tarde",
  },
};

export function Analytics({ locale }: { locale: Locale }) {
  const location = useLocation();
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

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

  const t = copy[locale];

  const choose = (value: "granted" | "denied") => {
    window.localStorage.setItem(consentKey, value);
    if (value === "denied") disableAnalytics();
    setConsent(value);
    setSettingsOpen(false);
  };

  const askLater = () => {
    window.localStorage.removeItem(consentKey);
    disableAnalytics();
    setConsent(null);
    setSettingsOpen(false);
  };

  if (!analyticsEnabled) return null;

  return (
    <>
      {consent === null && !settingsOpen && (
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
      )}

      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="fixed bottom-3 left-3 z-50 rounded-sm border border-border bg-background/95 px-2 py-1 text-xs text-muted-foreground shadow-sm hover:text-foreground"
      >
        {t.settings}
      </button>

      {settingsOpen && (
        <aside
          role="dialog"
          aria-modal="true"
          aria-labelledby="analytics-settings-title"
          className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-md rounded-lg border border-border bg-background p-4 shadow-lg"
        >
          <h2 id="analytics-settings-title" className="font-semibold">
            {t.settingsTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {t.settingsDescription}
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              onClick={askLater}
              className="h-8 rounded-sm border px-2.5 text-xs font-medium"
            >
              {t.askLater}
            </button>
            <button
              onClick={() => choose("denied")}
              className="h-8 rounded-sm border px-2.5 text-xs font-medium"
            >
              {t.disabled}
            </button>
            <button
              onClick={() => choose("granted")}
              className="h-8 rounded-sm bg-primary px-2.5 text-xs font-medium text-primary-foreground"
            >
              {t.enabled}
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
