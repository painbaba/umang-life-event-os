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
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";
import { SERVICE_BY_ID } from "@/data/services";
import { JOURNEY_BY_ID } from "@/data/journeys";

const PUMPS = [
  { id: "hp3", en: "3 HP AC", hi: "3 HP AC" },
  { id: "hp5", en: "5 HP AC", hi: "5 HP AC" },
  { id: "dc", en: "Solar DC", hi: "सोलर DC" },
];

export default function Step1Solar({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "approved");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const granted = useApp((s) =>
    ["d_aadhaar", "d_bank"].every((d) =>
      s.consents.some((c) => c.docId === d && !c.revokedAt)
    )
  );
  const [pump, setPump] = useState("hp3");
  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const anim = reduceMotion ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.18, ease: "easeOut" as const } };

  if (done) {
    return (
      <section className="pb-8 pt-2">
        <motion.article
          {...anim}
          className="rounded-2xl border border-marigold/40 bg-marigold/10 p-5 text-center shadow-card"
        >
          <motion.span
            aria-hidden
            initial={reduceMotion ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.3 }}
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-marigold text-2xl text-white"
          >
            ☀️
          </motion.span>
          <p className="mt-3 text-base font-extrabold tracking-tight">
            {t.tx({ en: "Sanction letter issued", hi: "स्वीकृति पत्र जारी" })}
          </p>
          <p className="tnum mt-1 text-xs font-bold text-muted">
            {t.t("refId")}: MNRE/KUSUM/2026/**12
          </p>
          <p className="tnum mt-3 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-bold">
            {t.tx({ en: "60% subsidy · ₹1,80,000", hi: "60% सब्सिडी · ₹1,80,000" })}{" "}
            <span className="text-xs font-bold text-muted">{t.t("mockNote")}</span>
          </p>
          <button
            onClick={() => router.push(`/journey/${jid}/step/2`)}
            className="mt-4 w-full rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card"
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
        </motion.article>
        <UpNext jid={jid} order={order} />
      </section>
    );
  }

  return (
    <section className="pb-8 pt-2">
      <ConsentDrawer
        jid={jid}
        order={order}
        docIds={stepCfg?.consentDocIds ?? []}
        onAllowed={() => {}}
      />

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">
            {t.tx(SERVICE_BY_ID["solar-pump-subsidy"].name)}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId="d_mnre" />
            <span className="tnum text-[0.6875rem] font-bold text-muted">
              {t.tfmt("estMin", { min: 6 })}
            </span>
          </div>
        </div>
        <HelpButton
          title={{ en: "Solar pump subsidy help", hi: "सोलर पंप सब्सिडी सहायता" }}
          faqs={[
            {
              q: { en: "Where does the money go?", hi: "पैसा कहाँ जाता है?" },
              a: {
                en: "No cash to you — the 60% subsidy is paid directly to your pump supplier after installation.",
                hi: "आपको नकद नहीं — 60% सब्सिडी पंप लगने के बाद सीधे सप्लायर को जाती है।",
              },
            },
            {
              q: { en: "Is this real?", hi: "क्या यह असली है?" },
              a: {
                en: "No — a concept demo with mock data. Nothing is filed with MNRE and no real money moves.",
                hi: "नहीं — मॉक डेटा वाला कॉन्सेप्ट डेमो। एमएनआरई में कुछ भरा नहीं जाता, कोई असली पैसा नहीं हिलता।",
              },
            },
          ]}
        />
      </header>

      <div className="mt-3 flex flex-wrap gap-2">
        <ReuseDocChip docLabel={t.tx({ en: "Aadhaar XXXX XXXX 4321", hi: "आधार XXXX XXXX 4321" })} />
        <ReuseDocChip docLabel={t.tx({ en: "Bank passbook ****4321", hi: "बैंक पासबुक ****4321" })} />
      </div>

      <div className="mt-4 rounded-xl border border-line bg-paper px-4 py-3 shadow-card">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">
          {t.tx({ en: "Land record (confirmed)", hi: "भू-अभिलेख (पुष्ट)" })}
        </p>
        <p className="tnum mt-0.5 text-[0.9375rem] font-bold">
          {t.tx({ en: "Khasra **214 · 2.4 hectare · Satna", hi: "खसरा **214 · 2.4 हेक्टेयर · सतना" })}
        </p>
      </div>

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Pump type", hi: "पंप का प्रकार" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Pump type", hi: "पंप का प्रकार" })} className="mt-2 space-y-2">
          {PUMPS.map((p) => {
            const active = pump === p.id;
            return (
              <button
                key={p.id}
                role="radio"
                aria-checked={active}
                onClick={() => setPump(p.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.84375rem] font-bold shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 text-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span>{t.tx(p)}</span>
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

      <div className="mt-5 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="eyebrow text-marigold">{t.tx({ en: "Central subsidy (PM-KUSUM)", hi: "केंद्रीय सब्सिडी (पीएम-कुसुम)" })}</p>
        <p className="tnum mt-1 text-[1.625rem] font-black leading-none tracking-tight">
          60% · ₹1,80,000 <span className="text-xs font-bold text-muted">{t.t("mockNote")}</span>
        </p>
      </div>

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          onDone={() =>
            useApp.getState().completeStep(jid, order, {
              usedDocIds: granted ? ["d_aadhaar", "d_bank"] : [],
              detail: {
                en: "Solar pump sanctioned · MNRE/KUSUM/2026/**12",
                hi: "सोलर पंप स्वीकृत · MNRE/KUSUM/2026/**12",
              },
            })
          }
          label={t.t("submit")}
        />
      </div>
    </section>
  );
}
