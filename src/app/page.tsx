"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT, UI } from "@/lib/i18n";
import { JOURNEYS, TRENDING } from "@/data/journeys";
import { Bi, StepStatus } from "@/data/types";
import SnapClassify, { SnapSuggestion } from "@/components/home/SnapClassify";
import VoiceSaarthi from "@/components/home/VoiceSaarthi";

const DONE: StepStatus[] = ["approved", "submitted", "external_pending"];

const NAMASTE_PREFIX: Bi = { en: "👋 Namaste,", hi: "👋 नमस्ते," };

const DL_COACH_TITLE: Bi = {
  en: "Link your DigiLocker first",
  hi: "पहले अपना डिजिलॉकर लिंक करें",
};

const DL_COACH_BODY: Bi = {
  en: "Pull your Aadhaar, address proof and bank once — every form then pre-fills itself.",
  hi: "आधार, पता और बैंक एक बार खींचें — फिर हर फ़ॉर्म अपने आप भरेगा।",
};

const DL_COACH_CTA: Bi = {
  en: "Set up DigiLocker →",
  hi: "डिजिलॉकर सेट करें →",
};

const SUGGESTED_CHIP: Bi = {
  en: "📸 Suggested by your letter",
  hi: "📸 आपके पत्र से सुझाया",
};

const MOCK_SUFFIX: Bi = { en: " · mock", hi: " · मॉक" };

const COACH_TITLE: Bi = {
  en: "First time here? Everything is ready.",
  hi: "पहली बार? सब कुछ तैयार है।",
};

const COACH_BODY: Bi = {
  en: "You're signed in as Priya Sharma (demo). Pick any life event — forms come pre-filled from the mock DigiLocker and your progress saves on this device.",
  hi: "आप प्रिया शर्मा (डेमो) के रूप में हैं। कोई भी जीवन-घटना चुनें — फ़ॉर्म मॉक डिजिलॉकर से पहले से भरे हैं और प्रगति इसी डिवाइस पर सेव होती है।",
};

const COACH_CTA: Bi = {
  en: "Start 👶 Had a baby",
  hi: "👶 बच्चा हुआ शुरू करें",
};

const COACH_DISMISS: Bi = { en: "Dismiss", hi: "बंद करें" };

const HANDOFF_TITLE: Bi = { en: "Different situation?", hi: "कोई और स्थिति?" };

const HANDOFF_ROWS = [
  {
    href: "/journey/farmer-support",
    icon: "🌾",
    title: { en: "Farmer support", hi: "किसान सहायता" },
    sub: { en: "Solar pump + crop insurance", hi: "सोलर पंप + फ़सल बीमा" },
  },
  {
    href: "/journey/small-business",
    icon: "🏪",
    title: { en: "Small business", hi: "छोटा कारोबार" },
    sub: { en: "SVANidhi loan + Udyam registration", hi: "स्वनिधि ऋण + उद्यम पंजीकरण" },
  },
];

const MYSCHEME_ARIA: Bi = {
  en: "Official scheme finder — opens myscheme.gov.in in a new tab",
  hi: "आधिकारिक योजना खोज — myscheme.gov.in नए टैब में खुलेगा",
};

const MYSCHEME_COPY: Bi = {
  en: "Official scheme finder — we don't invent journeys.",
  hi: "आधिकारिक योजना खोज — हम यात्राएँ नहीं गढ़ते।",
};

export default function Home() {
  const router = useRouter();
  const { t, tx } = useT();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const stepMap = useApp((s) => s.steps);
  const events = useApp((s) => s.events);
  const citizenName = useApp((s) => s.citizenName);
  const activeProfile = useApp((s) => s.activeProfile);
  const docsCount = useApp((s) => s.docs.length);
  const [suggestion, setSuggestion] = useState<SnapSuggestion | null>(null);
  const [coachOpen, setCoachOpen] = useState(true);

  useEffect(() => {
    if (!suggestion) return;
    const t = setTimeout(() => {
      document
        .querySelector(`[data-event="${suggestion.cardKey}"]`)
        ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }, 420);
    return () => clearTimeout(t);
  }, [suggestion, reduceMotion]);

  const sugFor = (key: string) => (suggestion?.cardKey === key ? suggestion : null);

  const isFresh =
    Object.values(stepMap).every(
      (s) => s.status === "not_started" || s.status === "locked"
    ) && events.length <= 1;
  const needsDl = activeProfile === "fresh" && docsCount === 0;
  const showCoach = isFresh && coachOpen;

  const tap = reduceMotion ? {} : { whileTap: { scale: 0.98 } };

  return (
    <div className="px-4 pt-5 pb-8">
      <motion.div
        {...(reduceMotion
          ? {}
          : {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.18, ease: "easeOut" },
            })}
      >
        <span className="inline-flex items-center rounded-full border border-line bg-card px-3 py-1 text-xs font-bold text-ink shadow-card">
          {tx({ en: `${NAMASTE_PREFIX.en} ${citizenName}`, hi: `${NAMASTE_PREFIX.hi} ${citizenName}` })}
        </span>
        <h1 className="mt-4 text-balance text-[27px] font-extrabold leading-tight tracking-tight text-ink">
          {t("homeHero")}
        </h1>
        <p className="mt-1.5 text-sm text-muted">{t("homeHeroSub")}</p>

        <SnapClassify onSuggest={setSuggestion} />

        <VoiceSaarthi />

        {showCoach && (
          <div
            data-testid="coach-card"
            className="relative mt-5 rounded-2xl border border-marigold/60 bg-card p-4 pr-10 shadow-card"
          >
            <button
              type="button"
              onClick={() => setCoachOpen(false)}
              data-testid="coach-dismiss"
              aria-label={tx(COACH_DISMISS)}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper"
            >
              <span aria-hidden className="text-base leading-none">×</span>
            </button>
            <p className="text-sm font-extrabold leading-snug text-ink">
              {needsDl ? "" : "✨ "}
              {tx(needsDl ? DL_COACH_TITLE : COACH_TITLE)}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              {tx(needsDl ? DL_COACH_BODY : COACH_BODY)}
            </p>
            <button
              type="button"
              onClick={() => router.push(needsDl ? "/digilocker-setup" : "/journey/new-parent")}
              data-testid={needsDl ? "coach-dl-btn" : "coach-start"}
              {...tap}
              className="mt-3 w-full rounded-xl bg-ink py-2.5 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
            >
              {tx(needsDl ? DL_COACH_CTA : COACH_CTA)}
            </button>
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {JOURNEYS.map((j) => {
            const statuses = j.steps.map(
              (st) => stepMap[`${j.id}:${st.order}`]?.status ?? ("locked" as StepStatus)
            );
            const doneCount = statuses.filter((s) => DONE.includes(s)).length;
            const allDone =
              statuses.length > 0 && statuses.every((s) => DONE.includes(s));
            const underway =
              !allDone &&
              statuses.some((s, i) =>
                i === 0 ? s !== "not_started" && s !== "locked" : s !== "locked"
              );
            const pct = Math.round((doneCount / j.steps.length) * 100);
            const chip = allDone
              ? { label: t("viewPlan"), cls: "bg-leaf text-white" }
              : underway
                ? { label: t("resume"), cls: "bg-marigold text-ink" }
                : { label: t("start"), cls: "bg-ink text-white" };
            const sug = sugFor(j.id);
            return (
              <motion.button
                key={j.id}
                type="button"
                data-event={j.id}
                onClick={() => router.push(`/journey/${j.id}`)}
                {...tap}
                className={`relative flex w-full items-center gap-3.5 rounded-2xl border border-line bg-card p-4 text-left shadow-card transition-colors hover:border-indigo/40 ${
                  sug ? "ring-2 ring-marigold border-marigold" : ""
                }`}
              >
                {sug && (
                  <span className="absolute -top-2.5 right-3 z-10 max-w-[92%] truncate rounded-full bg-marigold px-2 py-0.5 text-[9px] font-black tracking-wide text-ink shadow-card">
                    {tx(SUGGESTED_CHIP)} · {Math.round(sug.confidence * 100)}%
                    {sug.mock ? tx(MOCK_SUFFIX) : ""}
                  </span>
                )}
                <span
                  aria-hidden
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-paper text-3xl"
                >
                  {j.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-bold text-ink">
                    {tx(j.cardTitle)}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted">
                    {tx(j.subtitle)}
                  </span>
                  <span className="mt-2 flex items-center gap-2">
                    <span aria-hidden className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-paper">
                      <span
                        className={`absolute inset-0 origin-left rounded-full ${
                          allDone ? "bg-leaf" : underway ? "bg-marigold" : "bg-line"
                        } ${reduceMotion ? "" : "transition-transform duration-200"}`}
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </span>
                    <span className="tnum shrink-0 text-[10px] font-bold text-muted">
                      {doneCount}/{j.steps.length}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black tracking-widest ${chip.cls}`}
                    >
                      {chip.label}
                    </span>
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>

        <div data-testid="handoff-panel" className="mt-5 rounded-2xl border border-line bg-card p-4 shadow-card">
          <p className="eyebrow text-muted">{tx(HANDOFF_TITLE)}</p>
          <div className="mt-2 space-y-2">
            {HANDOFF_ROWS.map((r) => (
              <button
                key={r.href}
                type="button"
                onClick={() => router.push(r.href)}
                className="flex w-full items-center gap-3 rounded-xl border border-line bg-paper px-3.5 py-2.5 text-left transition-colors hover:border-indigo/40"
              >
                <span aria-hidden className="text-lg">{r.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-bold text-ink">{tx(r.title)}</span>
                  <span className="mt-0.5 block truncate text-[11.5px] text-muted">{tx(r.sub)}</span>
                </span>
                <span aria-hidden className="shrink-0 text-muted">→</span>
              </button>
            ))}
          </div>
          <a
            data-testid="myscheme-link"
            href="https://myscheme.gov.in"
            target="_blank"
            rel="noreferrer"
            aria-label={tx(MYSCHEME_ARIA)}
            className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-dashed border-line px-3.5 py-2.5 transition-colors hover:border-indigo/40"
          >
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-bold text-indigo">↗ myscheme.gov.in</span>
              <span className="mt-0.5 block truncate text-[11.5px] text-muted">{tx(MYSCHEME_COPY)}</span>
            </span>
            <span aria-hidden className="shrink-0 text-sm font-black text-indigo">↗</span>
          </a>
        </div>
      </motion.div>

      <motion.section
        {...(reduceMotion
          ? {}
          : {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.18, ease: "easeOut", delay: 0.12 },
            })}
        className="mt-7"
      >
        <h2 className="eyebrow text-marigold">{t("trendingTitle")}</h2>
        <p className="mt-1 text-xs italic leading-relaxed text-muted">{t("trendingSub")}</p>
        <div className="no-scrollbar -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
          {TRENDING.map((tr) => (
            <motion.button
              key={tr.name.en}
              type="button"
              onClick={() => useApp.getState().toast(UI.trendingSub)}
              {...tap}
              className="relative min-w-[150px] max-w-[230px] shrink-0 rounded-xl border border-line bg-card p-3 pr-8 text-left shadow-card transition-colors hover:border-indigo/40 lg:min-w-0 lg:max-w-none"
            >
              <span aria-hidden className="block text-xl">
                {tr.icon}
              </span>
              <span className="mt-1 block truncate text-sm font-bold text-ink">{tx(tr.name)}</span>
              <span className="mt-0.5 block truncate text-xs text-muted">{tx(tr.sub)}</span>
              <span className="absolute right-2 top-2 rounded-full bg-paper px-1.5 py-0.5 text-[9px] font-black tracking-widest text-muted">
                {t("trendingInfo")}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
