"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import AckLink from "@/components/journey/AckLink";

export default function DeathInFamilyComplete() {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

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
        <p className="eyebrow text-muted">{t.tx({ en: "JOURNEY COMPLETE", hi: "यात्रा पूरी" })}</p>
        <h1 className="mt-2 text-[1.5rem] font-extrabold leading-tight tracking-tight">
          {t.tx({
            en: "The paperwork is handled.",
            hi: "कागज़ी कार्य पूरा हुआ।",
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
                <p className="truncate text-[0.84375rem] font-extrabold">
                  {t.tx({ en: "Registrar Satna", hi: "पंजीयक सतना" })}
                </p>
                <p className="tnum mt-0.5 truncate text-xs font-semibold text-muted">
                  {t.tx({ en: "Certificate issued · MP/SATNA/2026/DC/**09", hi: "प्रमाणपत्र जारी · MP/SATNA/2026/DC/**09" })}
                </p>
              </div>
              <span aria-hidden className="shrink-0 text-lg text-leaf">✓</span>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="min-w-0">
                <p className="truncate text-[0.84375rem] font-extrabold">{t.tx({ en: "MP F&CS", hi: "मप्र खाद्य एवं आपूर्ति" })}</p>
                <p className="tnum mt-0.5 truncate text-xs font-semibold text-muted">
                  {t.tx({ en: "Family record updated · RCUPD/2026/MP/**42", hi: "परिवार रिकॉर्ड अपडेट · RCUPD/2026/MP/**42" })}
                </p>
              </div>
              <span aria-hidden className="shrink-0 text-lg text-leaf">✓</span>
            </li>
            <li className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
              <div className="min-w-0">
                <p className="truncate text-[0.84375rem] font-extrabold">{t.tx({ en: "EPFO", hi: "ईपीएफओ" })}</p>
                <p className="tnum mt-0.5 truncate text-xs font-semibold text-muted">
                  {t.tx({ en: "Pension claim pending · EPF/F20/2026/**95", hi: "पेंशन दावा लंबित · EPF/F20/2026/**95" })}
                </p>
              </div>
              <span aria-hidden className="shrink-0 text-lg text-amber">⏳</span>
            </li>
          </ul>
        </section>

        <div className="mt-5">
          <AckLink jid="death-in-family" />
        </div>
        <Link
          href="/"
          className="mt-2 block w-full rounded-2xl bg-ink px-5 py-3.5 text-center text-[0.9375rem] font-extrabold text-white shadow-card"
        >
          {t.t("backHome")}
        </Link>
        <Link
          href="/status"
          className="mt-2 block w-full rounded-2xl border border-line px-5 py-3 text-center text-sm font-bold text-muted hover:bg-paper"
        >
          {t.tx({ en: "Timeline →", hi: "टाइमलाइन →" })}
        </Link>
        <button
          type="button"
          data-testid="new-run-complete"
          onClick={() => {
            useApp.getState().resetJourney("death-in-family");
            useApp.getState().toast({
              en: "New run started — your baby's past records stay in Documents & Timeline.",
              hi: "नई रन शुरू — पुराने रिकॉर्ड दस्तावेज़ व टाइमलाइन में सुरक्षित।",
            });
            router.push("/journey/death-in-family");
          }}
          className="mt-2 w-full rounded-2xl border border-line px-5 py-3 text-[0.84375rem] font-bold text-muted transition-colors hover:bg-paper"
        >
          ＋ {t.tx({ en: "Start a new run", hi: "नई रन शुरू करें" })}
        </button>
      </motion.div>
    </div>
  );
}
