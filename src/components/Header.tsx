import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { buildPath, switchLangPath, withBasePath, type Lang, type Dictionary } from "../i18n/config";
import { siteConfig } from "../config/site";

type Props = {
  lang: Lang;
  dict: Dictionary;
  currentPath: string;
};

export default function Header({ lang, dict, currentPath }: Props) {
  const defaultCalendarUrl = "https://api.leadconnectorhq.com/widget/booking/CWM0RlLewtyYCSPAtRA8";
  const ghlEmbedScriptUrl = "https://api.leadconnectorhq.com/js/form_embed.js";
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const mobileNavRef = useRef<HTMLDivElement | null>(null);
  const calendarRef = useRef<HTMLDivElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const calendarUrl = String(import.meta.env.PUBLIC_GHL_CALENDAR_URL ?? defaultCalendarUrl).trim();
  const otherLang: Lang = lang === "en" ? "es" : "en";
  const nextPath = switchLangPath(currentPath, otherLang);
  const onToggle = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      localStorage.setItem("prefLang", otherLang);
    } catch {}
    window.location.assign(nextPath);
  };

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("prefLang", lang);
    } catch {}
  }, [lang]);

  useEffect(() => {
    if (!isOpen && !isCalendarOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        if (isCalendarOpen) {
          closeCalendarModal("escape");
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, isCalendarOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const container = mobileNavRef.current;
    if (!container) return;
    const focusable = Array.from(
      container.querySelectorAll<HTMLElement>("a, button")
    ).filter((el) => !el.hasAttribute("disabled"));
    if (focusable.length) {
      focusable[0].focus();
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isCalendarOpen) return;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";
    const container = calendarRef.current;
    const focusable = container
      ? Array.from(container.querySelectorAll<HTMLElement>('a, button, iframe, [tabindex]:not([tabindex="-1"])')).filter(
          (el) => !el.hasAttribute("disabled")
        )
      : [];
    (focusable[0] ?? container)?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      lastFocusedRef.current?.focus();
      lastFocusedRef.current = null;
    };
  }, [isCalendarOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const scriptId = "ghl-form-embed-script";
    const existing = document.getElementById(scriptId);
    if (existing) return;
    const script = document.createElement("script");
    script.id = scriptId;
    script.src = ghlEmbedScriptUrl;
    script.type = "text/javascript";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const navLinks = useMemo(() => {
    const home = buildPath(lang, "home");
    return [
      { label: dict.common.nav.home, href: home },
      { label: dict.common.nav.services, href: buildPath(lang, "services") },
      { label: dict.common.nav.industrial, href: buildPath(lang, "industrial") },
      { label: dict.common.nav.projects, href: buildPath(lang, "projects") },
      { label: dict.common.nav.about, href: buildPath(lang, "about") },
      { label: dict.common.nav.contact, href: buildPath(lang, "contact") },
    ];
  }, [dict, lang]);

  const normalizePath = (value: string) => {
    const [raw] = value.split("?");
    const trimmed = raw.replace(/\/+$/, "");
    return trimmed === "" ? "/" : trimmed;
  };

  const currentNormalizedPath = normalizePath(currentPath);
  const isLinkActive = (href: string) => {
    const normalizedHref = normalizePath(href);
    return currentNormalizedPath === normalizedHref;
  };

  const trackScheduleEvent = (eventName: string, extra: Record<string, string> = {}) => {
    if (typeof window === "undefined") return;
    const payload = {
      event: eventName,
      source: "header",
      lang,
      page_path: currentPath,
      ...extra,
    };

    const win = window as Window & {
      dataLayer?: Array<Record<string, unknown>>;
      gtag?: (...args: unknown[]) => void;
      fbq?: (...args: unknown[]) => void;
    };

    if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push(payload);
    }
    if (typeof win.gtag === "function") {
      win.gtag("event", eventName, payload);
    }
    if (typeof win.fbq === "function") {
      win.fbq("trackCustom", eventName, payload);
    }
  };

  const closeCalendarModal = (reason: string) => {
    setIsCalendarOpen(false);
    trackScheduleEvent("schedule_modal_closed", { reason });
  };

  const openCalendarModal = () => {
    if (!calendarUrl) {
      window.location.assign(buildPath(lang, "contact"));
      return;
    }
    if (typeof document !== "undefined") {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
    }
    setIsCalendarOpen(true);
    trackScheduleEvent("schedule_cta_clicked");
    trackScheduleEvent("schedule_modal_opened");
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b border-white/25 bg-bw-navy text-white ${
        isScrolled ? "shadow-[0_14px_34px_rgba(3,25,52,0.35)]" : "shadow-none"
      }`}
    >
      <div className="relative flex w-full items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <a href={buildPath(lang, "home")} className="flex items-center" aria-label={dict.common.brand}>
            <img src={withBasePath("/images/logo.png")} alt={dict.common.brand} className="h-12 w-auto object-contain brightness-0 invert" />
          </a>
          <nav aria-label="Primary" className="hidden items-center gap-3 xl:flex">
            {navLinks.map(link => {
              const isActive = isLinkActive(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-full px-3 py-1.5 text-sm font-medium transition motion-safe:duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    isActive
                      ? "bg-white text-bw-navy shadow-sm"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>
        <div className="hidden items-center gap-3 xl:flex">
          <button
            type="button"
            onClick={openCalendarModal}
            className="inline-flex items-center rounded-full border border-red-300/40 bg-red-500/95 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            {dict.common.cta.scheduleAppointment}
          </button>
          <a
            href={siteConfig.phoneHref}
            className="inline-flex items-center rounded-full border border-white/45 bg-white/15 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            {dict.common.cta.call}
          </a>
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            aria-label={
              lang === "en"
                ? dict.common.language.switchTo.replace("{{lang}}", dict.common.language.es)
                : dict.common.language.switchTo.replace("{{lang}}", dict.common.language.en)
            }
            aria-pressed="false"
            data-current-lang={lang}
          >
            <span className="sr-only">{dict.common.accessibility.languageLabel}</span>
            <span>{lang.toUpperCase()}</span>
          </button>
        </div>
        <div className="flex items-center gap-2 xl:hidden">
          <button
            type="button"
            onClick={() => setIsOpen(prev => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/45 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            aria-label={isOpen ? dict.common.accessibility.closeMenu : dict.common.accessibility.openMenu}
          >
            <span className="sr-only">{dict.common.accessibility.menuLabel}</span>
            <div className="flex flex-col gap-1.5">
              <span className={`h-0.5 w-5 bg-white transition ${isOpen ? "translate-y-2 rotate-45" : ""}`}></span>
              <span className={`h-0.5 w-5 bg-white transition ${isOpen ? "opacity-0" : ""}`}></span>
              <span className={`h-0.5 w-5 bg-white transition ${isOpen ? "-translate-y-2 -rotate-45" : ""}`}></span>
            </div>
          </button>
          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            aria-label={
              lang === "en"
                ? dict.common.language.switchTo.replace("{{lang}}", dict.common.language.es)
                : dict.common.language.switchTo.replace("{{lang}}", dict.common.language.en)
            }
            aria-pressed="false"
            data-current-lang={lang}
          >
            <span>{lang.toUpperCase()}</span>
          </button>
        </div>
      </div>
      <div
        id="mobile-nav"
        className={`xl:hidden overflow-hidden transition-all duration-200 motion-reduce:transition-none ${
          isOpen ? "max-h-[520px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"
        }`}
      >
        <div
          ref={mobileNavRef}
          className="w-full border-t border-white/25 px-4 py-4 sm:px-6 lg:px-8 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-4">
            {navLinks.map(link => {
              const isActive = isLinkActive(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    isActive
                      ? "bg-white text-bw-navy"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openCalendarModal();
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-red-300/40 bg-red-500/95 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              {dict.common.cta.scheduleAppointment}
            </button>
            <a
              href={siteConfig.phoneHref}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/45 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              {dict.common.cta.call}
            </a>
            <button
              type="button"
              onClick={onToggle}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/45 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              aria-label={
                lang === "en"
                  ? dict.common.language.switchTo.replace("{{lang}}", dict.common.language.es)
                  : dict.common.language.switchTo.replace("{{lang}}", dict.common.language.en)
              }
              aria-pressed="false"
              data-current-lang={lang}
            >
              {lang.toUpperCase()}
            </button>
          </div>
        </div>
      </div>

      {isCalendarOpen ? (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-bw-navy/70 p-4"
          onClick={() => closeCalendarModal("backdrop")}
        >
          <div
            ref={calendarRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="schedule-modal-title"
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/25 bg-white shadow-2xl focus:outline-none"
          >
            <div className="flex items-center justify-between border-b border-bw-lightgray px-4 py-3">
              <h2 id="schedule-modal-title" className="text-base font-semibold text-bw-navy">{dict.common.cta.scheduleAppointment}</h2>
              <button
                type="button"
                onClick={() => closeCalendarModal("close_button")}
                className="inline-flex items-center rounded-full border border-bw-lightgray px-3 py-1 text-sm font-medium text-bw-navy hover:bg-bw-lightblue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bw-primary/60"
              >
                {dict.home.quoteRouter.close}
              </button>
            </div>
            <iframe
              src={calendarUrl}
              id="CWM0RlLewtyYCSPAtRA8_1775585803293"
              title={dict.common.cta.scheduleAppointment}
              className="h-[75vh] w-full bg-white"
              style={{ border: "none", overflow: "hidden", width: "100%" }}
              scrolling="no"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      ) : null}
    </header>
  );
}
