"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

export default function JobLossComplete() {
  const t = useT();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const course = useApp((s) => s.selectedCourse);
  const toast = useApp((s) => s.toast);

  const download = () => {
    const lines = [
      "Life Event OS — Journey summary (mock)",
      "Journey: Lost a job / नौकरी गई",
      `Generated: ${new Date().toLocaleString()}`,
      "",
      "1. EPFO — Final PF Settlement (Form-19)",
      "   Status: Approved · ₹4,68,250 credited (mock)",
      "   Reference: EPF/F19/2026/88214",
      "",
      "2. e-Shram — Skills Enrolment",
      `   Status: Approved · ${course || "Course"} (free, 3 months)`,
      "   Reference: ESH/SK/2026/**63",
      "",
      "3. MP Food & Civil Supplies — Ration Income Update",
      "   Status: External pending · verification typically 7 days",
      "   Reminder set for 7 days",
      "",
      "Concept demo — not an official government product.",
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "life-event-os-job-loss-summary.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast({ en: "Summary downloaded", hi: "सारांश डाउनलोड हुआ" });
  };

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
        <p className="eyebrow text-leaf">✅ {t.tx({ en: "JOURNEY COMPLETE", hi: "यात्रा पूरी" })}</p>
        <h1 className="mt-2 text-[24px] font-extrabold leading-tight tracking-tight">
          {t.tx({
            en: "Your records updated across 3 departments",
            hi: "आपके रिकॉर्ड 3 विभागों में अपडेट",
          })}
        </h1>

        <div className="mt-5 flex items-center justify-center gap-1.5 rounded-2xl border border-line bg-card p-4 shadow-card">
          <span
            role="img"
            aria-label={t.tx({ en: "Step 1 complete", hi: "चरण 1 पूरा" })}
            className="grid h-8 w-8 place-items-center rounded-full bg-leaf text-sm font-black text-white"
          >
            ✓
          </span>
          <span aria-hidden className="h-0.5 w-8 rounded bg-line" />
          <span
            role="img"
            aria-label={t.tx({ en: "Step 2 complete", hi: "चरण 2 पूरा" })}
            className="grid h-8 w-8 place-items-center rounded-full bg-leaf text-sm font-black text-white"
          >
            ✓
          </span>
          <span aria-hidden className="h-0.5 w-8 rounded bg-line" />
          <span
            role="img"
            aria-label={t.tx({ en: "Step 3 pending", hi: "चरण 3 लंबित" })}
            className="grid h-8 w-8 place-items-center rounded-full bg-amber text-sm font-black text-white"
          >
            ⏳
          </span>
        </div>

        <section className="mt-6">
          <p className="eyebrow text-muted">{t.t("whatChanged")}</p>
          <ul className="mt-2 space-y-2">
            <li className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold">{t.tx({ en: "EPFO", hi: "ईपीएफओ" })}</p>
                <p className="tnum mt-0.5 truncate text-xs font-semibold text-muted">
                  {t.tx({ en: "₹4,68,250 settled", hi: "₹4,68,250 निपटान" })}
                </p>
              </div>
              <span aria-hidden className="shrink-0 text-lg text-leaf">✓</span>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold">{t.tx({ en: "e-Shram", hi: "ई-श्रम" })}</p>
                <p className="mt-0.5 truncate text-xs font-semibold text-muted">
                  {t.tx({ en: course ? `Course enrolled: ${course}` : "Course enrolled", hi: course ? `कोर्स नामांकित: ${course}` : "कोर्स नामांकित" })}
                </p>
              </div>
              <span aria-hidden className="shrink-0 text-lg text-leaf">✓</span>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-extrabold">{t.tx({ en: "MP F&SC", hi: "मप्र खाद्य एवं आपूर्ति" })}</p>
                <p className="mt-0.5 truncate text-xs font-semibold text-muted">
                  {t.tx({ en: "Income update pending", hi: "आय अपडेट लंबित" })}
                </p>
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
          href="/journey/new-parent"
          className="mt-2 block w-full rounded-2xl bg-ink px-5 py-3.5 text-center text-[15px] font-extrabold text-white shadow-card"
        >
          {t.t("startHeroAgain")}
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
