"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

const RAIL = [
  {
    label: { en: "Step 1 complete", hi: "चरण 1 पूरा" },
    glyph: "✓",
    cls: "bg-leaf text-white",
    line: "bg-leaf",
  },
  {
    label: { en: "Step 2 complete", hi: "चरण 2 पूरा" },
    glyph: "✓",
    cls: "bg-leaf text-white",
    line: "bg-leaf",
  },
  {
    label: { en: "Step 3 pending", hi: "चरण 3 लंबित" },
    glyph: "⏳",
    cls: "bg-amber text-white",
    line: "",
  },
];

const ROWS = [
  {
    dept: { en: "EPFO", hi: "ईपीएफओ" },
    what: { en: "Pension submitted · EPF/10D/2026/**58", hi: "पेंशन जमा · EPF/10D/2026/**58" },
    ok: true,
  },
  {
    dept: { en: "MP Social Justice", hi: "मप्र सामाजिक न्याय" },
    what: { en: "Senior card issued · SCC/MP/2026/**26", hi: "वरिष्ठ कार्ड जारी · SCC/MP/2026/**26" },
    ok: true,
  },
  {
    dept: { en: "MoHFW", hi: "स्वास्थ्य मंत्रालय" },
    what: { en: "Health cover pending", hi: "स्वास्थ्य कवच लंबित" },
    ok: false,
  },
];

export default function RetiringComplete() {
  const t = useT();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const download = () => {
    const lang = useApp.getState().lang;
    const lines = [
      "Life Event OS — Journey summary (mock)",
      lang === "hi" ? "यात्रा सारांश — सेवानिवृत्ति" : "Journey: Retiring",
      `Generated: ${new Date().toLocaleString()}`,
      "",
      ...ROWS.map(
        (r, i) =>
          `${i + 1}. ${r.dept[lang]} — ${r.what[lang]} ${r.ok ? "[✓]" : "[⏳ pending]"}`
      ),
      "",
      lang === "hi"
        ? "लंबित: स्वास्थ्य कवच सत्यापन में — आमतौर पर 7 दिन।"
        : "Pending: health cover verification at MoHFW — typically 7 days.",
      "Concept demo — not an official government product.",
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "life-event-os-retiring-summary.txt";
    a.click();
    URL.revokeObjectURL(url);
    useApp.getState().toast({ en: "Summary downloaded", hi: "सारांश डाउनलोड हुआ" });
  };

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
        <p className="eyebrow text-leaf">✅ {t.tx({ en: "JOURNEY COMPLETE", hi: "यात्रा पूरी" })}</p>
        <h1 className="mt-2 text-[24px] font-extrabold leading-tight tracking-tight">
          {t.tx({ en: "Your retirement is registered", hi: "आपकी सेवानिवृत्ति दर्ज है" })}
        </h1>

        <div className="mt-5 flex items-center justify-center gap-1.5 rounded-2xl border border-line bg-card p-4 shadow-card">
          {RAIL.map((s, i) => (
            <div key={i} className="flex flex-1 items-center last:flex-none">
              <motion.span
                initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18, ease: "easeOut", delay: reduceMotion ? 0 : i * 0.06 }}
                role="img"
                aria-label={t.tx(s.label)}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-black ${s.cls}`}
              >
                {s.glyph}
              </motion.span>
              {i < RAIL.length - 1 && (
                <motion.span
                  aria-hidden
                  initial={reduceMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.15, ease: "easeOut", delay: reduceMotion ? 0 : i * 0.06 + 0.04 }}
                  className={`h-0.5 flex-1 origin-left rounded ${s.line}`}
                />
              )}
            </div>
          ))}
        </div>

        <section className="mt-6">
          <p className="eyebrow text-muted">{t.t("whatChanged")}</p>
          <ul className="mt-2 space-y-2">
            {ROWS.map((r) => (
              <li key={r.dept.en} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-extrabold">{t.tx(r.dept)}</p>
                  <p className="tnum mt-0.5 truncate text-xs font-semibold text-muted">{t.tx(r.what)}</p>
                </div>
                <span aria-hidden className={`shrink-0 text-lg ${r.ok ? "text-leaf" : "text-amber"}`}>
                  {r.ok ? "✓" : "⏳"}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <button
          onClick={download}
          className="mt-5 w-full rounded-2xl border border-line px-5 py-3 text-sm font-bold text-muted hover:bg-paper"
        >
          ⬇️ {t.t("downloadSummary")}
        </button>
        <Link
          href="/journey/moving-cities"
          className="mt-2 block w-full rounded-2xl bg-ink px-5 py-3.5 text-center text-[15px] font-extrabold text-white shadow-card"
        >
          {t.tx({ en: "Start ‘Moving cities’", hi: "‘शहर बदलना’ शुरू करें" })}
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
