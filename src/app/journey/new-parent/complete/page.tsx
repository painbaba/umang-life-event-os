"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

const ROWS = [
  {
    dept: { en: "Registrar", hi: "पंजीयक" },
    what: { en: "Birth Certificate issued", hi: "जन्म प्रमाणपत्र जारी" },
    ok: true,
  },
  {
    dept: { en: "WCD Central", hi: "महिला-बाल विकास (केंद्र)" },
    what: { en: "₹5,000 instalment initiated", hi: "₹5,000 किस्त शुरू" },
    ok: true,
  },
  {
    dept: { en: "Health", hi: "स्वास्थ्य" },
    what: { en: "Child Health Card issued", hi: "बाल स्वास्थ्य कार्ड जारी" },
    ok: true,
  },
  {
    dept: { en: "MP WCD", hi: "मप्र महिला-बाल विकास" },
    what: { en: "Anganwadi enrolled", hi: "आंगनवाड़ी नामांकन हुआ" },
    ok: true,
  },
  {
    dept: { en: "MP F&SC", hi: "मप्र खाद्य एवं आपूर्ति" },
    what: { en: "Member-add pending ⏳", hi: "परिवारीजन-जोड़ लंबित ⏳" },
    ok: false,
  },
];

export default function CompletePage() {
  const t = useT();
  const router = useRouter();
  const lang = useApp((s) => s.lang);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const downloadSummary = () => {
    const lines = [
      "Life Event OS — Journey Summary",
      lang === "hi" ? "यात्रा सारांश — लाइफ इवेंट OS" : "Journey Summary — Life Event OS",
      "",
      lang === "hi" ? "नागरिक: प्रिया शर्मा (डेमो)" : "Citizen: Priya Sharma (demo)",
      lang === "hi" ? "घटना: बच्चा हुआ · सतना, मध्य प्रदेश" : "Event: Had a baby · Satna, Madhya Pradesh",
      "",
      ...ROWS.map(
        (r, i) =>
          `${i + 1}. ${r.dept[lang]} — ${r.what[lang].replace(" ⏳", "")} ${r.ok ? "[✓]" : "[⏳ pending]"}`
      ),
      "",
      lang === "hi"
        ? "लंबित: राशन परिवारीजन-जोड़ सत्यापन मप्र खाद्य एवं आपूर्ति में — आमतौर पर 7 दिन।"
        : "Pending: Ration member-add verification at MP F&SC — typically 7 days.",
      lang === "hi" ? "(कॉन्सेप्ट डेमो · मॉक डेटा)" : "(Concept demo · mock data)",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "life-event-summary.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    useApp.getState().toast({ en: "Summary downloaded", hi: "सारांश डाउनलोड हुआ" });
  };

  return (
    <div className="px-4 pt-6 pb-10">
      <header className="text-center">
        <p className="eyebrow text-marigold">🎉 {t.tx({ en: "Journey complete", hi: "यात्रा पूरी" })}</p>
        <h1 className="mt-1.5 text-balance text-[22px] font-extrabold leading-tight tracking-tight">{t.t("completeLedger")}</h1>
      </header>

      <div className="mt-6 flex items-center px-2">
        {Array.from({ length: 5 }).map((_, i) => {
          const last = i === 4;
          return (
            <div key={i} className="flex flex-1 items-center last:flex-none">
              <motion.span
                initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18, ease: "easeOut", delay: reduceMotion ? 0 : i * 0.05 }}
                role="img"
                aria-label={last ? "Step 5 pending" : `Step ${i + 1} done`}
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-black ${
                  last
                    ? "border border-amber/40 bg-amber/10 text-amber"
                    : "bg-leaf text-white"
                }`}
              >
                {last ? "⏳" : "✓"}
              </motion.span>
              {!last && (
                <motion.span
                  initial={reduceMotion ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.15, ease: "easeOut", delay: reduceMotion ? 0 : i * 0.05 + 0.04 }}
                  className={`h-0.5 flex-1 origin-left rounded ${i < 3 ? "bg-leaf" : "bg-line"}`}
                />
              )}
            </div>
          );
        })}
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{t.t("whatChanged")}</p>
        <ul className="mt-2 divide-y divide-line">
          {ROWS.map((r) => (
            <li key={r.dept.en} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-[13.5px] font-extrabold tracking-tight">{t.tx(r.dept)}</p>
                <p className="mt-0.5 text-[12.5px] font-semibold text-muted">
                  {t.tx(r.what)}
                </p>
              </div>
              <span
                aria-hidden
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-black ${
                  r.ok ? "bg-leaf/10 text-leaf" : "bg-amber/10 text-amber"
                }`}
              >
                {r.ok ? "✓" : "⏳"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-5 space-y-2">
        <button
          onClick={downloadSummary}
          className="w-full rounded-2xl border border-line bg-card px-5 py-3 text-[14px] font-bold text-ink shadow-card transition-colors hover:bg-paper"
        >
          ⬇️ {t.t("downloadSummary")}
        </button>
        <button
          onClick={() => router.push("/journey/job-loss")}
          className="w-full rounded-2xl bg-ink px-5 py-3.5 text-[15px] font-extrabold text-white shadow-card"
        >
          {t.t("startOtherJourney")} →
        </button>
        <button
          onClick={() => router.push("/")}
          className="block w-full py-1 text-center text-[12.5px] font-bold text-muted underline-offset-2 transition-colors hover:text-ink hover:underline"
        >
          ← {t.t("backHome")}
        </button>
      </div>
    </div>
  );
}
