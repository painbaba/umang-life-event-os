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
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";

const BENEFITS = [
  { icon: "🏥", en: "Priority healthcare queues", hi: "स्वास्थ्य केंद्रों में प्राथमिकता कतार" },
  { icon: "🚌", en: "50% bus fare discount", hi: "बस किराये में 50% छूट" },
  { icon: "🏠", en: "Pension doorstep delivery", hi: "पेंशन दरवाज़े पर डिलीवरी" },
];

const CONFIRM_ROWS = [
  { label: { en: "Name", hi: "नाम" }, value: "Priya Sharma" },
  { label: { en: "Date of birth", hi: "जन्म तिथि" }, value: "1966-04-12" },
  { label: { en: "Address", hi: "पता" }, value: "Ward 12, Satna" },
];

export default function Step2SeniorCard({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "approved");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [consentOpen] = useState(true);
  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID["senior-citizen-enrolment"];
  const anim = reduceMotion ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.18, ease: "easeOut" as const } };

  if (done) {
    return (
      <section className="pb-8 pt-2">
        <motion.article
          {...anim}
          className="rounded-2xl border border-indigo/30 bg-indigo/5 p-5 text-center shadow-card"
        >
          <motion.span
            aria-hidden
            initial={reduceMotion ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.3 }}
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-indigo text-2xl text-white"
          >
            🎖️
          </motion.span>
          <p className="mt-3 text-base font-extrabold tracking-tight">
            {t.tx({ en: "Senior Citizen Card issued", hi: "वरिष्ठ नागरिक कार्ड जारी" })}
          </p>
          <p className="tnum mt-1 text-xs font-bold text-muted">{t.t("refId")}: SCC/MP/2026/**26</p>
          <button
            onClick={() => router.push(`/journey/${jid}/step/3`)}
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
      {consentOpen && (
        <ConsentDrawer
          jid={jid}
          order={order}
          docIds={stepCfg?.consentDocIds ?? []}
          onAllowed={() => {}}
        />
      )}

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">{t.tx(svc.name)}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId={svc.deptId} />
            <span className="tnum text-[0.6875rem] font-bold text-muted">{t.tfmt("estMin", { min: svc.estMin })}</span>
          </div>
        </div>
        <HelpButton
          title={{ en: "Senior Citizen Card help", hi: "वरिष्ठ नागरिक कार्ड सहायता" }}
          faqs={[
            {
              q: { en: "What is this card for?", hi: "यह कार्ड किस काम आता है?" },
              a: {
                en: "One MP state card unlocks senior benefits — hospital priority, bus discounts and doorstep pension.",
                hi: "एक मप्र राज्य कार्ड से वरिष्ठ लाभ खुलते हैं — अस्पताल प्राथमिकता, बस छूट और दरवाज़े पर पेंशन।",
              },
            },
            {
              q: { en: "Do I upload anything?", hi: "कुछ अपलोड करना पड़ेगा?" },
              a: {
                en: "No — your Aadhaar and EPFO service record from Step 1 travel with you. Nothing gets retyped.",
                hi: "नहीं — आपका आधार और चरण 1 का ईपीएफओ सेवा रिकॉर्ड साथ आता है। कुछ दोबारा नहीं भरना।",
              },
            },
            {
              q: { en: "Is this real?", hi: "क्या यह असली है?" },
              a: {
                en: "No — a concept demo with mock data. Nothing is filed with the MP Social Justice Dept.",
                hi: "नहीं — मॉक डेटा वाला कॉन्सेप्ट डेमो। मप्र सामाजिक न्याय विभाग में कुछ भरा नहीं जाता।",
              },
            },
          ]}
        />
      </header>

      <div className="mt-4">
        <ReuseDocChip docLabel={t.tx({ en: "Aadhaar XXXX XXXX 4321", hi: "आधार XXXX XXXX 4321" })} />
      </div>

      <section className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="eyebrow text-muted">{t.tx({ en: "Confirm your details", hi: "अपनी जानकारी पक्की करें" })}</p>
        <dl className="mt-2 space-y-2.5 text-[0.8125rem]">
          {CONFIRM_ROWS.map((r) => (
            <div key={r.label.en} className="flex items-center justify-between gap-3">
              <dt className="font-semibold text-muted">{t.tx(r.label)}</dt>
              <dd className={`min-w-0 truncate font-extrabold ${r.label.en === "Date of birth" ? "tnum" : ""}`}>
                {r.value} <span aria-hidden className="text-leaf">✓</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="eyebrow text-marigold">{t.t("benefitsList")}</p>
        <ul className="mt-2 space-y-2">
          {BENEFITS.map((b) => (
            <li key={b.en} className="flex items-center gap-2.5 text-[0.84375rem] font-semibold">
              <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-paper text-base">
                {b.icon}
              </span>
              {t.tx(b)}
            </li>
          ))}
        </ul>
      </section>

      <WhatNext jid={jid} order={order} />

      <div className="mt-5">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() =>
            useApp.getState().completeStep(jid, order, {
              detail: {
                en: "Senior Citizen Card issued · SCC/MP/2026/**26",
                hi: "वरिष्ठ नागरिक कार्ड जारी · SCC/MP/2026/**26",
              },
            })
          }
        />
      </div>
    </section>
  );
}
