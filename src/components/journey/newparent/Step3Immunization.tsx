"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { useApp } from "@/store/useApp";
import { UI, useT } from "@/lib/i18n";
import ProcessingButton, { ReuseDocChip } from "@/components/ui/ProcessingButton";
import DeptChip from "@/components/ui/DeptChip";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const CENTRES = [
  { name: { en: "CHC Satna", hi: "सीएचसी सतना" }, dist: "1.2 km" },
  { name: { en: "District Hospital Satna", hi: "ज़िला अस्पताल सतना" }, dist: "2.4 km" },
  { name: { en: "PHC Ramgarh", hi: "पीएचसी रामगढ़" }, dist: "4.8 km" },
];

const SCHEDULE = [
  { v: "BCG", due: { en: "At birth", hi: "जन्म के समय" } },
  { v: "Hep-B", due: { en: "At birth", hi: "जन्म के समय" } },
  { v: "OPV-1", due: { en: "6 weeks", hi: "6 सप्ताह" } },
  { v: "Pentavalent-1", due: { en: "6 weeks", hi: "6 सप्ताह" } },
];

export default function Step3Immunization({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  
  const [centre, setCentre] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const babyName = useApp((s) => s.babyName || "Aarav");
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const done = status === "approved" || status === "external_pending";

  if (submitted || done) {
    return (
      <div className="pb-8">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-2xl border border-line bg-card p-5 shadow-card"
        >
          <p className="eyebrow text-indigo">🏥 {t.tx({ en: "Child Health Card", hi: "बाल स्वास्थ्य कार्ड" })}</p>
          <h2 className="mt-1 break-words text-[1.25rem] font-extrabold tracking-tight">{babyName}</h2>
          <p className="mt-1 text-[0.8125rem] font-semibold text-muted">{t.t("nearestCentre")}: {t.tx(CENTRES[centre].name)}</p>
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
          title={{ en: "Immunization help", hi: "टीकाकरण सहायता" }}
          faqs={[
            {
              q: { en: "Are vaccines free?", hi: "क्या टीके मुफ़्त हैं?" },
              a: {
                en: "Yes — all vaccines in this schedule are free at government centres.",
                hi: "हाँ — इस कार्यक्रम के सभी टीके सरकारी केंद्रों पर मुफ़्त हैं।",
              },
            },
            {
              q: { en: "Why the birth certificate?", hi: "जन्म प्रमाणपत्र क्यों?" },
              a: {
                en: "It carries baby's verified details — no retyping needed.",
                hi: "इसमें शिशु की सत्यापित जानकारी है — कुछ दोबारा भरना नहीं पड़ता।",
              },
            },
          ]}
        />
      </header>

      <section className="rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <ReuseDocChip docLabel={`${t.tx({ en: "Birth Certificate · 12 Aug 2026", hi: "जन्म प्रमाणपत्र · 12 अगस्त 2026" })}`} />
          <button
            onClick={() => useApp.getState().toast(UI.reusedToast)}
            className="max-w-full truncate rounded-full border border-line bg-paper px-3 py-1 text-[0.6875rem] font-bold text-muted transition-colors hover:text-ink"
          >
            👶 {babyName}
          </button>
          <button
            onClick={() => useApp.getState().toast(UI.reusedToast)}
            className="tnum rounded-full border border-line bg-paper px-3 py-1 text-[0.6875rem] font-bold text-muted transition-colors hover:text-ink"
          >
            DOB 12 Aug 2026
          </button>
        </div>
      </section>

      <section className="mt-3">
        <p className="mb-2 text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.t("nearestCentre")}</p>
        <div role="radiogroup" aria-label={t.t("nearestCentre")} className="space-y-2">
          {CENTRES.map((c, i) => (
            <button
              key={c.name.en}
              role="radio"
              aria-checked={centre === i}
              onClick={() => setCentre(i)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left shadow-card transition-colors ${
                centre === i ? "border-indigo bg-indigo/5" : "border-line bg-card hover:border-indigo/40"
              }`}
            >
              <span>
                <span className="block text-[0.875rem] font-extrabold tracking-tight">{t.tx(c.name)}</span>
                <span className="tnum mt-0.5 block text-[0.75rem] font-bold text-muted">{c.dist}</span>
              </span>
              <span
                aria-hidden
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                  centre === i ? "border-indigo bg-indigo text-[0.625rem] font-black text-white" : "border-line bg-card text-transparent"
                }`}
              >
                ✓
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-card px-4 shadow-card">
        <p className="border-b border-line py-3 text-[0.6875rem] font-bold uppercase tracking-wider text-muted">
          💉 {t.t("schedule")}
        </p>
        <ul className="divide-y divide-line">
          {SCHEDULE.map((r) => (
            <li key={r.v} className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-[0.84375rem] font-bold">{r.v}</span>
              <span className="tnum text-[0.78125rem] font-semibold text-muted">{t.tx(r.due)}</span>
            </li>
          ))}
        </ul>
      </section>

      <WhatNext jid={jid} order={order} />

      <div className="mt-5">
        <ProcessingButton
          label={t.t("confirmEnrol")}
          onDone={() => {
            useApp.getState().completeStep(jid, order, {
              usedDocIds: ["d_birth_cert"],
              detail: {
                en: "Child Health Card generated · immunization scheduled",
                hi: "बाल स्वास्थ्य कार्ड बना · टीकाकरण निर्धारित",
              },
            });
            useApp.getState().toast(UI.addedToDocs);
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
