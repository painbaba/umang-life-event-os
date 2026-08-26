"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import ProcessingButton, { ReuseDocChip } from "@/components/ui/ProcessingButton";
import DeptChip from "@/components/ui/DeptChip";
import { HelpButton } from "@/components/journey/HelpSheet";
import ExplainStatus from "@/components/journey/ExplainStatus";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const RELATIONS = [
  { id: "spouse", en: "Spouse", hi: "जीवनसाथी" },
  { id: "child", en: "Dependent child", hi: "आश्रित संतान" },
];

export default function Step3Pension({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "external_pending");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [relation, setRelation] = useState("spouse");

  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];

  if (done) {
    return (
      <section className="pb-8 pt-2">
        <motion.article
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-2xl border border-amber/30 bg-amber/5 p-5 text-center shadow-card"
        >
          <span
            aria-hidden
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber text-2xl text-white"
          >
            ⏳
          </span>
          <p className="mt-3 text-[0.9375rem] font-extrabold tracking-tight">
            {t.tx({
              en: "External pending · EPFO verification (typically 30 days)",
              hi: "बाहरी सत्यापन लंबित · ईपीएफओ सत्यापन (आमतौर पर 30 दिन)",
            })}
          </p>
          <p className="mt-1 text-xs font-semibold text-muted">
            {t.tx({ en: "We'll remind you in 30 days.", hi: "हम 30 दिन में आपको याद दिलाएँगे।" })}
          </p>
          <div className="mt-2"><ExplainStatus status="external_pending" deptShort="EPFO" slaDays={30} serviceEn="Family Pension Claim Intimation" lang={t.lang} /></div>
          <p className="tnum mt-2 inline-block rounded-lg bg-paper px-3 py-1.5 text-[0.8125rem] font-bold text-muted">
            EPF/F20/2026/**95
          </p>
        </motion.article>

        <div className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
          <p className="text-[0.8125rem] font-bold leading-relaxed">
            {t.tx({
              en: "Prefer offline? Carry these 2 documents to the EPFO office:",
              hi: "ऑफलाइन पसंद है? ईपीएफओ कार्यालय जाएँ तो ये 2 दस्तावेज़ लेकर जाएँ:",
            })}
          </p>
          <ul className="mt-2 space-y-1.5 pl-1 text-[0.78125rem] font-semibold text-muted">
            <li className="flex items-start gap-2">
              <span aria-hidden>📄</span>
              {t.tx({ en: "Death certificate · 10 Aug 2026", hi: "मृत्यु प्रमाणपत्र · 10 अगस्त 2026" })}
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden>📄</span>
              {t.tx({ en: "Aadhaar copy", hi: "आधार की प्रति" })}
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
      <header className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">{t.tx(svc.name)}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId={svc.deptId} />
            <span className="tnum text-[0.6875rem] font-bold text-muted">{t.tfmt("estMin", { min: svc.estMin })}</span>
          </div>
        </div>
        <HelpButton
          title={{ en: "Family pension help", hi: "परिवार पेंशन सहायता" }}
          faqs={[
            {
              q: { en: "Is this mandatory?", hi: "क्या यह अनिवार्य है?" },
              a: {
                en: "No. Each step is optional and can be done later at the office.",
                hi: "नहीं। हर चरण वैकल्पिक है — बाद में दफ़्तर में भी किया जा सकता है।",
              },
            },
            {
              q: { en: "Is the data real?", hi: "क्या डेटा असली है?" },
              a: {
                en: "No — this demo runs on mock data. Nothing is filed with any office.",
                hi: "नहीं — यह डेमो मॉक डेटा पर चलता है। किसी दफ़्तर में कुछ भी जमा नहीं होता।",
              },
            },
            {
              q: { en: "What if I make a mistake?", hi: "अगर गलती हो जाए तो?" },
              a: {
                en: "Tap any field to correct before submitting.",
                hi: "जमा करने से पहले किसी भी खाने पर टैप करके ठीक करें।",
              },
            },
          ]}
        />
      </header>

      <div className="flex flex-wrap gap-2">
        <ReuseDocChip docLabel={t.tx({ en: "Death certificate", hi: "मृत्यु प्रमाणपत्र" })} />
      </div>

      <section className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <dl className="space-y-2.5 text-[0.8125rem]">
          <div className="flex items-center justify-between gap-3">
            <dt className="font-semibold text-muted">{t.tx({ en: "Claimant", hi: "दावेदार" })}</dt>
            <dd className="min-w-0 truncate font-extrabold">Priya Sharma</dd>
          </div>
        </dl>

        <fieldset className="mt-3">
          <legend className="eyebrow text-muted">{t.tx({ en: "Relation to the deceased", hi: "स्वर्गीय से संबंध" })}</legend>
          <div role="radiogroup" aria-label={t.tx({ en: "Relation to the deceased", hi: "स्वर्गीय से संबंध" })} className="mt-2 space-y-2">
            {RELATIONS.map((r) => {
              const active = relation === r.id;
              return (
                <button
                  key={r.id}
                  role="radio"
                  aria-checked={active}
                  onClick={() => setRelation(r.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.84375rem] font-bold transition-colors ${
                    active ? "border-indigo bg-indigo/5 text-indigo" : "border-line bg-card hover:border-indigo/40"
                  }`}
                >
                  <span>{t.tx(r)}</span>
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
      </section>

      <section className="mt-3 rounded-2xl border border-line bg-card p-4 text-center shadow-card">
        <p className="tnum mt-1 text-[2.125rem] font-black leading-none tracking-tight">₹9,410</p>
        <p className="tnum mt-1 text-[0.78125rem] font-bold text-muted">
          {t.tx({ en: "/ month family pension (mock)", hi: "/ माह परिवार पेंशन (मॉक)" })}
        </p>
      </section>

      <p className="tnum mt-3 flex items-center gap-1.5 text-[0.75rem] font-semibold text-muted">
        <span aria-hidden>⏱️</span>
        {t.tfmt("slaDays", { d: 30 })}
      </p>

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() => {
            useApp.getState().completeStep(jid, order, {
              finalStatus: "external_pending",
              reminderDays: 30,
              detail: {
                en: "Family pension claim submitted · EPF/F20/2026/**95",
                hi: "परिवार पेंशन दावा जमा · EPF/F20/2026/**95",
              },
            });
          }}
        />
      </div>
    </section>
  );
}
