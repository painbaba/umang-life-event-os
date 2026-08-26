"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import DeptChip from "@/components/ui/DeptChip";
import ProcessingButton, { ReuseDocChip } from "@/components/ui/ProcessingButton";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import ExplainStatus from "@/components/journey/ExplainStatus";
import { SERVICE_BY_ID } from "@/data/services";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";
import { JOURNEY_BY_ID } from "@/data/journeys";

const BANDS = [
  { id: "below10k", en: "Below ₹10,000/month", hi: "₹10,000/माह से कम" },
  { id: "10to25", en: "₹10,000–25,000", hi: "₹10,000–25,000" },
];

export default function Step3RationIncome({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "external_pending");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [showConsent, setShowConsent] = useState(true);
  const [band, setBand] = useState("below10k");
  const anim = reduceMotion ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.18, ease: "easeOut" as const } };

  if (done) {
    return (
      <section className="pb-8 pt-2">
        <motion.article
          {...anim}
          className="rounded-2xl border border-amber/30 bg-amber/5 p-5 text-center shadow-card"
        >
          <motion.span
            aria-hidden
            initial={reduceMotion ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.3 }}
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber text-2xl text-white"
          >
            ⏳
          </motion.span>
          <p className="mt-3 text-[0.9375rem] font-extrabold tracking-tight">{t.t("externalPendingNote")}</p>
          <p className="mt-1 text-xs font-semibold text-muted">{t.t("remindLine")}</p>
          <div className="mt-2"><ExplainStatus status="external_pending" deptShort="MP F&CS" slaDays={7} serviceEn="Ration Card Income Update" lang={t.lang} /></div>
        </motion.article>

        <div className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
          <p className="text-[0.8125rem] font-bold leading-relaxed">🏠 {t.t("offlineEscape")}</p>
          <ul className="mt-2 space-y-1.5 pl-1 text-[0.78125rem] font-semibold text-muted">
            <li className="flex items-start gap-2">
              <span aria-hidden>📄</span>
              {t.tx({ en: "Aadhaar copy", hi: "आधार की प्रति" })}
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden>🏦</span>
              {t.tx({ en: "Bank statement", hi: "बैंक स्टेटमेंट" })}
            </li>
          </ul>
        </div>

        <div className="mt-5 space-y-2">
          <button
            onClick={() => router.push("/status")}
            className="w-full rounded-2xl border border-line px-5 py-3 text-sm font-bold text-muted hover:bg-paper"
          >
            {t.tx({ en: "Timeline →", hi: "टाइमलाइन →" })}
          </button>
          <button
            onClick={() => router.push(`/journey/${jid}/complete`)}
            className="w-full rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card"
          >
            {t.t("continueLabel")}
          </button>
          <p className="mt-2 px-1 text-center text-[0.6875rem] font-semibold leading-relaxed text-muted">
            {nextSvc
              ? t.tx({
                  en: `Opens ${t.tx(nextSvc.name)} — your details travel with you.`,
                  hi: `${t.tx(nextSvc.name)} खोलता है — आपकी जानकारी साथ चलती है।`,
                })
              : t.tx({ en: "Opens your completion summary.", hi: "आपका पूर्णता सारांश खोलता है।" })}
          </p>
        </div>
        <UpNext jid={jid} order={order} />
      </section>
    );
  }

  return (
    <section className="pb-8 pt-2">
      {showConsent && (
        <ConsentDrawer
          jid={jid}
          order={order}
          docIds={[]}
          onAllowed={() => setShowConsent(false)}
        />
      )}

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">
            {t.tx(SERVICE_BY_ID["ration-income-update"].name)}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId="d_mp_fcs" />
            <span className="tnum text-[0.6875rem] font-bold text-muted">
              {t.tfmt("estMin", { min: 4 })}
            </span>
          </div>
        </div>
        <HelpButton
          title={{ en: "Ration income update help", hi: "राशन आय अपडेट सहायता" }}
          faqs={[
            {
              q: { en: "Why update income?", hi: "आय अपडेट क्यों?" },
              a: {
                en: "Your ration category depends on household income. After job loss you may be entitled to more support.",
                hi: "आपकी राशन श्रेणी घरेलू आय पर टिकी है। नौकरी जाने के बाद आपको ज़्यादा सहायता मिल सकती है।",
              },
            },
            {
              q: { en: "How long does it take?", hi: "कितना समय लगेगा?" },
              a: {
                en: "The MP Food & Civil Supplies office verifies manually — typically 7 days. We set a reminder for you.",
                hi: "मप्र खाद्य एवं आपूर्ति कार्यालय मैन्युअली जाँच करता है — आमतौर पर 7 दिन। हम रिमाइंडर सेट कर देंगे।",
              },
            },
          ]}
        />
      </header>

      <div className="mt-3">
        <ReuseDocChip docLabel={t.tx({ en: "Aadhaar XXXX XXXX 4321", hi: "आधार XXXX XXXX 4321" })} />
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <dl className="space-y-2.5 text-[0.8125rem]">
          <div className="flex items-center justify-between gap-3">
            <dt className="font-semibold text-muted">{t.tx({ en: "Ration card", hi: "राशन कार्ड" })}</dt>
            <dd className="tnum min-w-0 truncate font-extrabold">MP/RC/485001/**77</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="font-semibold text-muted">{t.tx({ en: "Family", hi: "परिवार" })}</dt>
            <dd className="font-extrabold">{t.tx({ en: "3 members", hi: "3 सदस्य" })}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="font-semibold text-muted">{t.tx({ en: "Employment status", hi: "रोज़गार स्थिति" })}</dt>
            <dd className="min-w-0 truncate font-extrabold">{t.tx({ en: "Updated: seeking work", hi: "अपडेट: काम ढूँढ रहे हैं" })}</dd>
          </div>
        </dl>
      </div>

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Household income band", hi: "घरेलू आय श्रेणी" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Household income band", hi: "घरेलू आय श्रेणी" })} className="mt-2 space-y-2">
          {BANDS.map((b) => {
            const active = band === b.id;
            return (
              <button
                key={b.id}
                role="radio"
                aria-checked={active}
                onClick={() => setBand(b.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.84375rem] font-bold shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 text-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span className="tnum">{t.tx(b)}</span>
                <span
                  aria-hidden
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                    active ? "border-indigo bg-indigo text-white" : "border-line"
                  }`}
                >
                  {active ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <p className="tnum mt-3 flex items-center gap-1.5 text-[0.75rem] font-semibold text-muted">
        <span aria-hidden>⏱️</span>
        {t.tfmt("slaDays", { d: 7 })}
      </p>

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          onDone={() =>
            useApp.getState().completeStep(jid, order, {
              finalStatus: "external_pending",
              reminderDays: 7,
              detail: {
                en: "Ration income update submitted · verification pending",
                hi: "राशन आय अपडेट जमा · सत्यापन लंबित",
              },
            })
          }
          label={t.t("submit")}
        />
      </div>
    </section>
  );
}
