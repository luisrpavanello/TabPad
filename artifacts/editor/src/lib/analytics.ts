const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export const analyticsEnabled = Boolean(measurementId);

function setCollectionEnabled(enabled: boolean) {
  if (!measurementId) return;
  (window as unknown as Record<string, boolean | undefined>)[
    `ga-disable-${measurementId}`
  ] = !enabled;
}

export function initializeAnalytics() {
  if (!measurementId || initialized) return;

  setCollectionEnabled(true);
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = (...args) => window.dataLayer?.push(args);
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    anonymize_ip: true,
    send_page_view: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.append(script);
  initialized = true;
}

export function disableAnalytics() {
  setCollectionEnabled(false);
}

export function trackPageView(path: string) {
  if (!measurementId || !window.gtag) return;
  window.gtag("event", "page_view", {
    page_location: window.location.href,
    page_path: path,
    page_title: document.title,
  });
}

export function trackEvent(name: string, parameters?: Record<string, string>) {
  if (!measurementId || !window.gtag) return;
  window.gtag("event", name, parameters);
}
