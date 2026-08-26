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
import ExplainStatus from "@/components/journey/ExplainStatus";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const L = {
  applicant: { en: "Applicant", hi: "आवेदक" },
  newAddress: { en: "New address", hi: "नया पता" },
  family: { en: "Family size", hi: "परिवार" },
  services: { en: "Services being registered", hi: "पंजीकृत सेवाएँ" },
  water: { en: "Water", hi: "जल" },
  propertyTax: { en: "Property tax", hi: "संपत्ति कर" },
  wastePickup: { en: "Waste pickup", hi: "कचरा संग्रहण" },
  pendingCard: {
    en: "External pending · MP Urban Admin verification (typically 10 days)",
    hi: "बाहरी सत्यापन लंबित · मप्र शहरी प्रशासन (आमतौर पर 10 दिन)",
  },
  remindLine: { en: "We'll remind you in 10 days.", hi: "हम 10 दिन में आपको याद दिलाएँगे।" },
  offlineEscape: {
    en: "Prefer offline? Carry these 2 documents to the ward office:",
    hi: "ऑफलाइन पसंद है? ये 2 दस्तावेज़ लेकर वार्ड कार्यालय जाएँ:",
  },
  aadhaarCopy: { en: "Aadhaar copy", hi: "आधार की प्रति" },
  rationAck: { en: "Ration transfer ack", hi: "राशन स्थानांतरण पावती" },
};

export default function Step3Civic({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  
  const [submitted, setSubmitted] = useState(false);
  const forms = useApp((s) => s.forms);
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const done = status === "approved" || status === "external_pending";

  const f = forms[`${jid}:1`] ?? {};
  const newAddress = `${f.newLine1 || "HIG-24, Arera Colony"}, ${f.newCity || "Bhopal"} ${f.newPincode || "462016"}`;

  if (submitted || done) {
    return (
      <div className="pb-8">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-2xl border border-amber/40 bg-amber/10 p-5 text-center shadow-card"
        >
          <span aria-hidden className="text-3xl">
            ⏳
          </span>
          <h2 className="mt-2 text-[1rem] font-extrabold leading-snug tracking-tight text-amber">{t.tx(L.pendingCard)}</h2>
          <p className="mt-1 text-[0.8125rem] font-bold text-muted">{t.tx(L.remindLine)}</p>
          <div className="mt-2"><ExplainStatus status="external_pending" deptShort="MP Urban Admin" slaDays={10} serviceEn="New City — Civic Services Registry" lang={t.lang} /></div>
        </motion.div>

        <div className="mt-3 rounded-2xl border border-line bg-card p-4 shadow-card">
          <p className="text-[0.8125rem] font-extrabold">🏢 {t.tx(L.offlineEscape)}</p>
          <ul className="mt-2 space-y-1.5 pl-1">
            <li className="flex items-center gap-2 text-[0.8125rem] font-semibold text-muted">📄 {t.tx(L.aadhaarCopy)}</li>
            <li className="flex items-center gap-2 text-[0.8125rem] font-semibold text-muted">📄 {t.tx(L.rationAck)}</li>
          </ul>
        </div>

        <div className="mt-4 space-y-2">
          <button
            onClick={() => router.push("/status")}
            className="w-full rounded-2xl border border-line bg-card px-5 py-3 text-[0.875rem] font-bold text-ink shadow-card transition-colors hover:bg-paper"
          >
            {t.tx({ en: "Application timeline →", hi: "आवेदन टाइमलाइन →" })}
          </button>
          <button
            onClick={() => router.push(`/journey/${jid}/complete`)}
            className="w-full rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card"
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
        </div>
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
          title={{ en: "Civic registry help", hi: "नागरिक पंजी सहायता" }}
          faqs={[
            {
              q: { en: "What gets registered?", hi: "क्या-क्या पंजीकृत होता है?" },
              a: {
                en: "Water connection, property tax record and waste pickup — one submission, three services.",
                hi: "जल कनेक्शन, संपत्ति कर रिकॉर्ड और कचरा संग्रहण — एक जमा, तीन सेवाएँ।",
              },
            },
            {
              q: { en: "Why is it pending?", hi: "लंबित क्यों?" },
              a: {
                en: "MP Urban Administration verifies the registry at the ward office — typically within 10 days.",
                hi: "मप्र शहरी प्रशासन वार्ड कार्यालय में पंजी सत्यापित करता है — आमतौर पर 10 दिनों में।",
              },
            },
            {
              q: { en: "Do I need to visit anywhere?", hi: "कहीं जाना ज़रूरी है?" },
              a: {
                en: "No — only if you prefer offline. Then carry an Aadhaar copy and the ration transfer ack.",
                hi: "नहीं — केवल ऑफलाइन चुनने पर। तब आधार की प्रति और राशन स्थानांतरण पावती ले जाएँ।",
              },
            },
          ]}
        />
      </header>

      <section className="rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx(L.applicant)}</p>
        <p className="mt-1 text-[0.9375rem] font-extrabold tracking-tight">Priya Sharma</p>
        <p className="mt-0.5 break-words text-[0.8125rem] font-semibold text-muted">📍 {t.tx(L.newAddress)}: {newAddress}</p>
        <p className="mt-0.5 text-[0.8125rem] font-semibold text-muted">👨‍👩‍👧 {t.tx(L.family)}: 3</p>
      </section>

      <section className="mt-3 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx(L.services)}</p>
        <ul className="mt-2 space-y-2">
          {[L.water, L.propertyTax, L.wastePickup].map((r) => (
            <li key={r.en} className="flex items-center gap-2 text-[0.84375rem] font-bold">
              <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-leaf/10 text-[0.6875rem] text-leaf">
                ✓
              </span>
              {t.tx(r)}
            </li>
          ))}
        </ul>
      </section>

      <WhatNext jid={jid} order={order} />

      <div className="mt-5">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() => {
            useApp.getState().completeStep(jid, order, {
              finalStatus: "external_pending",
              reminderDays: 10,
              detail: {
                en: "Civic registry submitted · URB/NEW/2026/**71",
                hi: "नागरिक पंजी जमा · URB/NEW/2026/**71",
              },
            });
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
