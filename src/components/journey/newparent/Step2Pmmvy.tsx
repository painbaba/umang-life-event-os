"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

import ProcessingButton from "@/components/ui/ProcessingButton";
import DeptChip from "@/components/ui/DeptChip";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

export default function Step2Pmmvy({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  
  const [declared, setDeclared] = useState(false);
  const [error, setError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const forms = useApp((s) => s.forms);
  const babyName = useApp((s) => s.babyName);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const done = status === "approved" || status === "external_pending";

  const f = forms[`${jid}:1`] ?? {};
  const mother = f.mother || "Priya Sharma";
  const baby = f.baby || babyName || "Aarav";

  if (submitted || done) {
    return (
      <div className="pb-8">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-2xl border border-line bg-card p-5 text-center shadow-card"
        >
          <span
            aria-hidden
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf text-2xl font-black text-white"
          >
            ✓
          </span>
          <h2 className="mt-3 text-[1.0625rem] font-extrabold tracking-tight">{t.t("approvedCard")}</h2>
          <p className="tnum mt-2 inline-block rounded-lg bg-paper px-3 py-1.5 text-[0.8125rem] font-bold text-muted">
            {t.t("refId")}: PMMVY/2026/MP04471
          </p>
        </motion.div>
        <button
          onClick={() => router.push(`/journey/${jid}/step/${order + 1}`)}
          className="mt-4 w-full rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card"
        >
          {t.t("continueLabel")} →
        </button>
        <p className="mt-2 px-1 text-center text-[0.6875rem] font-semibold leading-relaxed text-muted">
          {nextSvc
            ? t.tx({
                en: `Opens ${t.tx(nextSvc.name)} — your details travel with you.`,
                hi: `${t.tx(nextSvc.name)} खोलता है — आपकी जानकारी साथ चलती है।`,
              })
            : t.tx({ en: "Opens your completion summary.", hi: "आपका पूर्णता सारांश खोलता है।" })}
        </p>
        <UpNext jid={jid} order={order} />
      </div>
    );
  }

  return (
    <div className="pb-8">
      <ConsentDrawer jid={jid} order={order} docIds={stepCfg?.consentDocIds ?? []} onAllowed={() => {}} />

      <header className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">{t.tx(svc.name)}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId={svc.deptId} />
            <span className="tnum text-[0.6875rem] font-bold text-muted">{t.tfmt("estMin", { min: svc.estMin })}</span>
          </div>
        </div>
        <HelpButton
          title={{ en: "PMMVY help", hi: "पीएमएमवीवाई सहायता" }}
          faqs={[
            {
              q: { en: "Is ₹5,000 real?", hi: "क्या ₹5,000 असली है?" },
              a: {
                en: "This demo simulates the real scheme — no money moves.",
                hi: "यह डेमो असली योजना का अनुकरण करता है — कोई पैसा नहीं जाता।",
              },
            },
            {
              q: { en: "Who gets this benefit?", hi: "इस लाभ के हकदार कौन?" },
              a: {
                en: "Mothers above 19 with an Aadhaar-linked account, for their first living child.",
                hi: "19 से ऊपर की माताएँ, जिनका खाता आधार से जुड़ा है — पहले संतान हेतु।",
              },
            },
          ]}
        />
      </header>

      <section className="rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx({ en: "Applicant", hi: "आवेदक" })}</p>
        <p className="mt-1 break-words text-[0.9375rem] font-extrabold tracking-tight">{mother}</p>
        <p className="mt-0.5 break-words text-[0.8125rem] font-semibold text-muted">👶 {baby}</p>
        <p className="tnum mt-1 text-[0.78125rem] font-semibold text-muted">Ward 12, Satna, MP 485001</p>
      </section>

      <section className="mt-3 rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[0.8125rem] font-bold">💰 {t.t("bankTile")}</p>
            <p className="tnum mt-1 text-[0.8125rem] font-semibold text-muted">A/c ****4321 · IFSC SBIN0004747</p>
          </div>
          <span className="shrink-0 rounded-full bg-indigo/10 px-2.5 py-1 text-[0.65625rem] font-black tracking-wide text-indigo">
            DigiLocker
          </span>
        </div>
      </section>

      <section className="mt-3 rounded-2xl border border-line bg-card p-4 shadow-card">
        <ul className="space-y-2">
          {[
            { en: "Age above 19", hi: "उम्र 19 से ऊपर" },
            { en: "Aadhaar-linked account", hi: "आधार से जुड़ा खाता" },
            { en: "Mother identity verified", hi: "माता की पहचान सत्यापित" },
          ].map((r) => (
            <li key={r.en} className="flex items-center gap-2 text-[0.84375rem] font-bold">
              <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-leaf/10 text-[0.6875rem] text-leaf">
                ✓
              </span>
              {t.tx(r)}
            </li>
          ))}
        </ul>
        <p className="mt-3 rounded-lg bg-leaf/10 px-3 py-2 text-[0.78125rem] font-bold text-leaf">✓ {t.t("eligibilityOk")}</p>
      </section>

      <section className="mt-3 rounded-2xl border border-line bg-card p-4 text-center shadow-card">
        <p className="eyebrow text-marigold">{t.tx({ en: "Instalment", hi: "किस्त" })}</p>
        <p className="tnum mt-1 text-[2.125rem] font-black leading-none tracking-tight">₹5,000</p>
        <p className="mt-1 text-[0.625rem] font-bold uppercase tracking-widest text-muted">{t.t("mockNote")}</p>
      </section>

      <div key={shakeKey} className={`mt-4 ${shakeKey > 0 ? "animate-shake" : ""}`}>
        <button
          role="checkbox"
          aria-checked={declared}
          onClick={() => {
            setDeclared(!declared);
            setError(false);
          }}
          className="flex w-full items-start gap-3 rounded-xl border border-line bg-paper px-4 py-3 text-left transition-colors hover:bg-card"
        >
          <span
            aria-hidden
            className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 text-[0.8125rem] font-black ${
              declared ? "border-indigo bg-indigo text-white" : "border-line bg-card text-transparent"
            }`}
          >
            ✓
          </span>
          <span className="text-[0.8125rem] font-semibold leading-snug">{t.t("declaration")}</span>
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[0.78125rem] font-bold text-berry">
          {t.t("declarationError")}
        </p>
      )}

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() => {
            if (!declared) {
              setError(true);
              setShakeKey((k) => k + 1);
              return;
            }
            useApp.getState().completeStep(jid, order, {
              usedDocIds: ["d_bank"],
              detail: {
                en: "PMMVY approved · ₹5,000 instalment initiated (mock)",
                hi: "पीएमएमवीवाई स्वीकृत · ₹5,000 किस्त शुरू (मॉक)",
              },
            });
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
