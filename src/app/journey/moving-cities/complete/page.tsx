"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

const L = {
  eyebrow: { en: "JOURNEY COMPLETE", hi: "यात्रा पूरी" },
  title: { en: "Your records moved with you", hi: "आपके रिकॉर्ड आपके साथ आए" },
  step1Done: { en: "Step 1 complete", hi: "चरण 1 पूरा" },
  step2Done: { en: "Step 2 complete", hi: "चरण 2 पूरा" },
  step3Pending: { en: "Step 3 pending", hi: "चरण 3 लंबित" },
  uidai: { en: "UIDAI", hi: "यूआईडीएआई" },
  uidaiLine: { en: "Address update requested", hi: "पता अपडेट अनुरोधित" },
  fcs: { en: "MP F&CS", hi: "मप्र खाद्य एवं आपूर्ति" },
  fcsLine: { en: "Ration transfer submitted", hi: "राशन स्थानांतरण जमा" },
  urban: { en: "MP Urban", hi: "मप्र शहरी प्रशासन" },
  urbanLine: { en: "Civic registry pending", hi: "नागरिक पंजी लंबित" },
  startRetiring: { en: "Start ‘Retiring’", hi: "‘सेवानिवृत्ति’ शुरू करें" },
};

export default function MovingCitiesComplete() {
  const t = useT();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const toast = useApp((s) => s.toast);

  const download = () => {
    const lines = [
      "Life Event OS — Journey summary (mock)",
      "Journey: Moving cities / शहर बदलना",
      `Generated: ${new Date().toLocaleString()}`,
      "",
      "1. UIDAI — Aadhaar Address Update Request",
      "   Status: Requested · updates in ~30 days (mock)",
      "   Reference: UIDAI/ADR/2026/**19",
      "",
      "2. MP Food & Civil Supplies — Ration Card City Transfer",
      "   Status: Submitted",
      "   Reference: RCTRF/2026/MP/**34",
      "",
      "3. MP Urban Administration — Civic Services Registry",
      "   Status: External pending · verification typically 10 days",
      "   Reference: URB/NEW/2026/**71",
      "",
      "Concept demo — not an official government product.",
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "life-event-os-moving-cities-summary.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast({ en: "Summary downloaded", hi: "सारांश डाउनलोड हुआ" });
  };

  const dots = [
    { label: L.step1Done, glyph: "✓", cls: "bg-leaf", delay: 0 },
    { label: L.step2Done, glyph: "✓", cls: "bg-leaf", delay: 0.06 },
    { label: L.step3Pending, glyph: "⏳", cls: "bg-amber", delay: 0.12 },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-5 pb-8">
      <motion.div
        {...(reduceMotion
          ? {}
          : {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.18, ease: "easeOut" },
            })}
      >
        <p className="eyebrow text-leaf">✅ {t.tx(L.eyebrow)}</p>
        <h1 className="mt-2 text-[24px] font-extrabold leading-tight tracking-tight">{t.tx(L.title)}</h1>

        <div className="mt-5 flex items-center justify-center gap-1.5 rounded-2xl border border-line bg-card p-4 shadow-card">
          {dots.map((d, i) => (
            <span key={d.label.en} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="h-0.5 w-8 rounded bg-line" />}
              <motion.span
                role="img"
                aria-label={t.tx(d.label)}
                initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.15, ease: "easeOut", delay: d.delay }}
                className={`grid h-8 w-8 place-items-center rounded-full text-sm font-black text-white ${d.cls}`}
              >
                {d.glyph}
              </motion.span>
            </span>
          ))}
        </div>

        <section className="mt-6">
          <p className="eyebrow text-muted">{t.t("whatChanged")}</p>
          <ul className="mt-2 space-y-2">
            <li className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold">{t.tx(L.uidai)}</p>
                <p className="tnum mt-0.5 truncate text-xs font-semibold text-muted">UIDAI/ADR/2026/**19 · {t.tx(L.uidaiLine)}</p>
              </div>
              <span aria-hidden className="shrink-0 text-lg text-leaf">✓</span>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold">{t.tx(L.fcs)}</p>
                <p className="tnum mt-0.5 truncate text-xs font-semibold text-muted">RCTRF/2026/MP/**34 · {t.tx(L.fcsLine)}</p>
              </div>
              <span aria-hidden className="shrink-0 text-lg text-leaf">✓</span>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold">{t.tx(L.urban)}</p>
                <p className="tnum mt-0.5 truncate text-xs font-semibold text-muted">URB/NEW/2026/**71 · {t.tx(L.urbanLine)}</p>
              </div>
              <span aria-hidden className="shrink-0 text-lg text-amber">⏳</span>
            </li>
          </ul>
        </section>

        <button
          onClick={download}
          className="mt-5 w-full rounded-2xl border border-line px-5 py-3 text-sm font-bold text-muted hover:bg-paper"
        >
          ⬇️ {t.t("downloadSummary")}
        </button>
        <Link
          href="/journey/retiring"
          className="mt-2 block w-full rounded-2xl bg-ink px-5 py-3.5 text-center text-[15px] font-extrabold text-white shadow-card"
        >
          {t.tx(L.startRetiring)}
        </Link>
        <div className="mt-5 text-center">
          <Link href="/" className="text-[13px] font-bold text-muted underline underline-offset-4 hover:text-ink">
            ← {t.t("backHome")}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
