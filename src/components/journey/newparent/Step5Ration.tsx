"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { DOC_BY_ID } from "@/data/documents";
import { DocInstance } from "@/data/types";
import { useApp } from "@/store/useApp";
import { UI, useT } from "@/lib/i18n";
import ProcessingButton from "@/components/ui/ProcessingButton";
import DeptChip from "@/components/ui/DeptChip";
import Sheet from "@/components/ui/Sheet";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import ExplainStatus from "@/components/journey/ExplainStatus";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const PICKER_IDS = ["d_birth_cert", "d_aadhaar", "d_address", "d_hospital_rec"];

function dateLabel(iso: string) {
  const [y, m, d] = iso.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mi = Number(m) - 1;
  return `${Number(d)} ${months[mi] ?? m} ${y}`;
}

export default function Step5Ration({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  
  const [docId, setDocId] = useState("d_birth_cert");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const done = status === "external_pending" || status === "approved" || status === "submitted";

  const doc: DocInstance = DOC_BY_ID[docId];
  const docDate =
    docId === "d_birth_cert"
      ? { en: "12 Aug 2026", hi: "12 अगस्त 2026" }
      : { en: dateLabel(doc.issuedOn), hi: dateLabel(doc.issuedOn) };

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
          <h2 className="mt-2 text-[1rem] font-extrabold leading-snug tracking-tight text-amber">{t.t("externalPendingNote")}</h2>
          <p className="mt-1 text-[0.8125rem] font-bold text-muted">{t.t("remindLine")}</p>
          <div className="mt-2"><ExplainStatus status="external_pending" deptShort="MP F&CS" slaDays={7} serviceEn="Ration Card — Add Family Member" lang={t.lang} /></div>
        </motion.div>

        <div className="mt-3 rounded-2xl border border-line bg-card p-4 shadow-card">
          <p className="text-[0.8125rem] font-extrabold">🏢 {t.t("offlineEscape")}</p>
          <ul className="mt-2 space-y-1.5 pl-1">
            <li className="flex items-center gap-2 text-[0.8125rem] font-semibold text-muted">📄 {t.tx({ en: "Birth Certificate", hi: "जन्म प्रमाणपत्र" })}</li>
            <li className="flex items-center gap-2 text-[0.8125rem] font-semibold text-muted">📄 {t.tx({ en: "Address proof", hi: "पते का प्रमाण" })}</li>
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
          title={{ en: "Ration card help", hi: "राशन कार्ड सहायता" }}
          faqs={[
            {
              q: { en: "How long does verification take?", hi: "सत्यापन में कितना समय?" },
              a: {
                en: "Typically 7 days at MP Food & Civil Supplies. We'll remind you.",
                hi: "आमतौर पर मप्र खाद्य एवं आपूर्ति में 7 दिन। हम आपको याद दिलाएँगे।",
              },
            },
            {
              q: { en: "Why the birth certificate again?", hi: "जन्म प्रमाणपत्र फिर क्यों?" },
              a: {
                en: "It's your proof of the new member — reused from Step 1, no upload needed.",
                hi: "यही नए सदस्य का प्रमाण है — चरण 1 से पुन:उपयोग, अपलोड ज़रूरी नहीं।",
              },
            },
          ]}
        />
      </header>

      <section className="rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.t("usingDoc")}</p>
            <p className="mt-0.5 truncate text-[0.875rem] font-extrabold tracking-tight">
              📄 {t.tx(doc.type)} · {t.t("issued")} <span className="tnum">{t.tx(docDate)}</span>
            </p>
          </div>
          <button
            onClick={() => setPickerOpen(true)}
            className="shrink-0 rounded-full border border-indigo/40 bg-indigo/5 px-3 py-1.5 text-[0.75rem] font-black text-indigo transition-colors hover:bg-indigo/10"
          >
            {t.t("change")}
          </button>
        </div>
      </section>

      <Sheet open={pickerOpen} onClose={() => setPickerOpen(false)} label={t.tx({ en: "Choose input document", hi: "इनपुट दस्तावेज़ चुनें" })}>
        <h2 className="text-lg font-extrabold tracking-tight">{t.tx({ en: "Choose input document", hi: "इनपुट दस्तावेज़ चुनें" })}</h2>
        <ul className="mt-3 space-y-2">
          {PICKER_IDS.map((id) => {
            const d = DOC_BY_ID[id];
            if (!d) return null;
            const active = id === docId;
            return (
              <li key={id}>
                <button
                  onClick={() => {
                    setDocId(id);
                    setPickerOpen(false);
                    useApp.getState().toast(UI.reusedToast);
                  }}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                    active ? "border-leaf bg-leaf/10" : "border-line bg-paper hover:bg-card"
                  }`}
                >
                  <span>
                    <span className="block text-sm font-bold">{t.tx(d.type)}</span>
                    <span className="tnum mt-0.5 block text-xs font-semibold text-muted">{d.numberMasked}</span>
                  </span>
                  {active && <span aria-hidden className="text-leaf font-black">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </Sheet>

      <section className="mt-3 rounded-xl border border-line bg-paper px-4 py-3">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx({ en: "Delivery address", hi: "पता" })}</p>
        <p className="mt-0.5 text-[0.9375rem] font-bold">Ward 12, Satna, Madhya Pradesh 485001 ✓</p>
      </section>

      <section className="mt-3 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-center text-[0.8125rem] font-extrabold">{t.tx({ en: "Family of 3 → 4", hi: "3 का परिवार → 4" })}</p>
        <p aria-hidden className="mt-2 text-center text-2xl tracking-wide">
          👨👩🧓 ➕👶
        </p>
      </section>

      <p className="tnum mt-3 px-1 text-center text-[0.75rem] font-bold text-muted">🗓️ {t.tfmt("slaDays", { d: 7 })}</p>

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() => {
            useApp.getState().completeStep(jid, order, {
              finalStatus: "external_pending",
              reminderDays: 7,
              usedDocIds: [docId],
              detail: {
                en: "Ration member-add submitted · MP F&SC verification pending",
                hi: "राशन परिवारीजन जोड़ जमा · मप्र खाद्य आपूर्ति सत्यापन लंबित",
              },
            });
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
