"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import TopBar from "./TopBar";
import SavedChip from "./SavedChip";
import DemoBanner from "./DemoBanner";
import BottomNav from "./BottomNav";
import Toasts from "./Toasts";
import A11yPanel from "./A11yPanel";
import HelpSheet from "@/components/journey/HelpSheet";
import { IconDocs, IconHelp, IconHome, IconJourneys } from "./navIcons";

const NAV = [
  { href: "/", key: "navHome" as const, icon: <IconHome /> },
  { href: "/journeys", key: "navJourneys" as const, icon: <IconJourneys /> },
  { href: "/documents", key: "navDocs" as const, icon: <IconDocs /> },
  { href: "/help", key: "navHelp" as const, icon: <IconHelp /> },
];

function Sidebar() {
  const pathname = usePathname();
  const t = useT();
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const setA11yOpen = useApp((s) => s.setA11yOpen);
  const citizenName = useApp((s) => s.citizenName);
  const activeProfile = useApp((s) => s.activeProfile);

  return (
    <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:flex-col lg:border-r lg:border-line lg:bg-card">
      <Link href="/" className="flex items-center gap-2 px-5 py-5" aria-label={t.t("appName")}>
        <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[0.8125rem] font-black text-marigold">
          LE
        </span>
        <span className="text-[0.9375rem] font-extrabold tracking-tight">
          Life <span className="text-indigo">Event</span> OS
        </span>
      </Link>
      <nav aria-label="Primary" className="mt-2 flex flex-col">
        {NAV.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 border-l-2 px-5 py-2.5 text-sm font-bold transition-colors ${
                active
                  ? "border-indigo bg-indigo/10 text-indigo"
                  : "border-transparent text-muted hover:bg-paper hover:text-ink"
              }`}
            >
              {item.icon}
              {t.t(item.key)}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-wrap items-center gap-2 px-5 pb-6 pt-4">
        <SavedChip />
        <div
          data-testid="sidebar-profile"
          title="Active profile"
          className="flex w-full items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1"
        >
          <span aria-hidden className="text-xs">👤</span>
          <span className="min-w-0 flex-1 truncate text-xs font-bold text-ink">{citizenName}</span>
          <span
            aria-hidden
            className={`rounded-full px-2 py-0.5 text-[0.625rem] font-black tracking-wide ${
              activeProfile === "demo" ? "bg-marigold/15 text-marigold" : "bg-leaf/15 text-leaf"
            }`}
          >
            {activeProfile === "demo" ? "DEMO" : "FRESH"}
          </span>
        </div>
        <div
          role="group"
          aria-label="Language"
          className="flex overflow-hidden rounded-full border border-line bg-paper"
        >
          {(["en", "hi"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`px-3 py-1.5 text-xs font-extrabold transition-colors ${
                lang === l ? "bg-ink text-white" : "text-muted hover:text-ink"
              }`}
            >
              {l === "en" ? "EN" : "हिं"}
            </button>
          ))}
        </div>
        <button
          onClick={() => setA11yOpen(true)}
          aria-label={t.t("a11yTitle")}
          aria-haspopup="dialog" title={t.t("a11yTitle")}
          className="h-9 w-9 rounded-full border border-line bg-paper text-sm font-black transition-colors hover:bg-card"
        >
          Aa
        </button>
      </div>
    </aside>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const lang = useApp((s) => s.lang);
  const a11y = useApp((s) => s.a11y);
  const loggedIn = useApp((s) => s.loggedIn);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const isLogin = pathname === "/login";
  const isAdmin = pathname === "/admin";
  const isOnboard = pathname === "/onboard";

  useEffect(() => {
    const unsub = useApp.persist.onFinishHydration(() => setHydrated(true));
    if (useApp.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = lang;
    document.documentElement.dataset.contrast = a11y.contrast ? "on" : "off";
    document.documentElement.dataset.dyslexia = a11y.dyslexia ? "on" : "off";
    document.documentElement.dataset.reduceMotion = a11y.reduceMotion ? "on" : "off";
    document.documentElement.style.fontSize = `${100 + a11y.textScale * 12.5}%`;
  }, [hydrated, lang, a11y]);

  useEffect(() => {
    if (!hydrated) return;
    if (!loggedIn && !isLogin && !isAdmin && !isOnboard) router.replace("/login");
    if (loggedIn && (isLogin || isOnboard)) router.replace("/");
  }, [hydrated, loggedIn, isLogin, isAdmin, router]);

  if (!hydrated) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-phone items-center justify-center px-6">
        <div className="text-center">
          <p className="eyebrow text-marigold">UMANG → LIFE EVENT OS</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink [text-wrap:balance]">Life Event OS</h1>
          <div className="mx-auto mt-4 h-1 w-16 overflow-hidden rounded-full bg-line">
            <div className="skeleton h-full w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      <div className="flex min-h-dvh">
        {!isLogin && <Sidebar />}
        <div className="relative mx-auto flex min-h-dvh w-full min-w-0 max-w-phone flex-1 flex-col bg-paper sm:my-4 sm:min-h-[calc(100dvh-2rem)] sm:rounded-3xl sm:border sm:border-line sm:shadow-pop lg:my-0 lg:max-w-none lg:min-h-dvh lg:rounded-none lg:border-0 lg:shadow-none">
          {!isLogin && <TopBar />}
          <DemoBanner />
          <main className={`flex-1 ${isLogin ? "" : "pb-24"}`}>
            {isLogin ? children : <div className="mx-auto w-full max-w-6xl lg:px-10">{children}</div>}
          </main>
          {!isLogin && <BottomNav />}
          <Toasts />
          <A11yPanel />
          <HelpSheet />
        </div>
      </div>
    </MotionConfig>
  );
}
