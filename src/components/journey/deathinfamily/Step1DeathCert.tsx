"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { DEPT_BY_ID } from "@/data/departments";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import PrefillField, { PrefillNote } from "@/components/ui/PrefillField";
import ProcessingButton, { ReuseDocChip } from "@/components/ui/ProcessingButton";
import DeptChip from "@/components/ui/DeptChip";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const RELATIONS = [
  { id: "child", en: "Son/daughter", hi: "बेटा/बेटी" },
  { id: "spouse", en: "Spouse", hi: "जीवनसाथी" },
];

export default function Step1DeathCert({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();

  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [relation, setRelation] = useState("child");
  const formKey = `${jid}:1`;
  const consents = useApp((s) => s.consents);
  const manual = useApp((s) => s.manualEntry[formKey]);
  const deceasedName = useApp((s) => s.forms[formKey]?.deceasedName);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const granted = consents.some((c) => c.docId === "d_aadhaar");
  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const done = status === "approved" || status === "external_pending";
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;

  if (submitted || done) {
    return (
      <div className="pb-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-2xl border border-line bg-card p-5 text-center shadow-card"
        >
          <p className="eyebrow text-muted">{t.tx({ en: "CERTIFICATE OF DEATH", hi: "मृत्यु प्रमाणपत्र" })}</p>
          <h2 className="mt-1.5 break-words text-[1.5rem] font-extrabold leading-tight tracking-tight">
            {deceasedName || "Ramesh Sharma"}
          </h2>
          <p className="tnum mt-2 text-[0.8125rem] font-bold text-muted">
            {t.tx({ en: "Died", hi: "निधन" })} 10 Aug 2026 · {t.tx({ en: "Reg", hi: "पंजीयन" })}{" "}
            MP/SATNA/2026/DC/**09
          </p>
          <p className="mt-1 text-[0.75rem] font-semibold text-muted">
            {t.tx(DEPT_BY_ID["d_registrar"].name)}
          </p>
          <p className="mt-3 text-[0.625rem] font-bold uppercase tracking-widest text-muted">
            {t.t("mockNote")}
          </p>
        </motion.div>

        <div className="mt-4 space-y-2">
          {!saved ? (
            <button
              onClick={() => {
                setSaved(true);
                useApp.getState().toast({
                  en: "Saved · will be reusable in later steps",
                  hi: "सेव हुआ · आगे के चरणों में दोबारा उपयोग होगा",
                });
              }}
              className="w-full rounded-2xl border border-line bg-card px-5 py-3 text-[0.875rem] font-bold text-ink shadow-card transition-colors hover:bg-paper"
            >
              📥 {t.t("saveToDigiLocker")}
            </button>
          ) : (
            <button
              disabled
              className="w-full rounded-2xl border border-leaf/40 bg-leaf/10 px-5 py-3 text-[0.875rem] font-bold text-leaf"
            >
              ✓ Saved
            </button>
          )}
          <button
            onClick={() => router.push(`/journey/${jid}/step/2`)}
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
        <p className="mt-3 px-1 text-center text-[0.6875rem] font-semibold leading-relaxed text-muted">
          {t.tx({
            en: "This certificate now attaches itself to every next step — you won't need photocopies.",
            hi: "यह प्रमाणपत्र अब हर अगले चरण में अपने आप जुड़ जाता है — फोटोकॉपी की ज़रूरत नहीं।",
          })}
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
          title={{ en: "Death registration help", hi: "मृत्यु पंजीकरण सहायता" }}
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

      <p className="mb-3 text-[0.84375rem] font-semibold leading-relaxed text-muted">
        {t.tx({
          en: "We're sorry for your loss. This takes about five minutes.",
          hi: "हमारी सहानुभूति है। इसमें लगभग पाँच मिनट लगेंगे।",
        })}
      </p>

      {granted && !manual && <PrefillNote />}

      <div className="rounded-xl border border-line bg-paper px-3 py-2 text-[0.8125rem] font-bold text-muted">
        ✓ {t.tx({ en: "Municipal death record matched", hi: "नगर निगम मृत्यु रिकॉर्ड मिला" })}
      </div>

      <div className="mt-4 space-y-3">
        <PrefillField
          id="deceasedName"
          formKey={formKey}
          label={{ en: "Name of the deceased", hi: "स्वर्गीय का नाम" }}
          initial={granted && !manual ? "Ramesh Sharma" : ""}
        />
        {manual && <p className="-mt-2 text-[0.6875rem] font-semibold text-muted">{t.t("manualHint")}</p>}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line bg-paper px-4 py-3">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx({ en: "Date of death", hi: "मृत्यु तिथि" })}</p>
          <p className="tnum mt-0.5 text-[0.9375rem] font-bold">10 Aug 2026</p>
        </div>
        <div className="rounded-xl border border-line bg-paper px-4 py-3">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx({ en: "Place", hi: "स्थान" })}</p>
          <p className="mt-0.5 text-[0.9375rem] font-bold">{t.tx({ en: "District Hospital Satna", hi: "ज़िला अस्पताल सतना" })}</p>
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Informant relationship", hi: "सूचनादाता का संबंध" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Informant relationship", hi: "सूचनादाता का संबंध" })} className="mt-2 space-y-2">
          {RELATIONS.map((r) => {
            const active = relation === r.id;
            return (
              <button
                key={r.id}
                role="radio"
                aria-checked={active}
                onClick={() => setRelation(r.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.84375rem] font-bold shadow-card transition-colors ${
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

      {granted && !manual && (
        <div className="mt-4">
          <p className="mb-2 text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.t("usingDoc")}</p>
          <div className="flex flex-wrap gap-2">
            <ReuseDocChip docLabel="Aadhaar XXXX XXXX 4321" />
            <ReuseDocChip docLabel={t.tx({ en: "Address proof", hi: "पते का प्रमाण" })} />
          </div>
        </div>
      )}

      <WhatNext jid={jid} order={order} />

      <div className="mt-5">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() => {
            useApp.getState().completeStep(jid, order, {
              usedDocIds: granted ? ["d_aadhaar", "d_address"] : [],
              detail: {
                en: "Death certificate issued · MP/SATNA/2026/DC/**09",
                hi: "मृत्यु प्रमाणपत्र जारी · MP/SATNA/2026/DC/**09",
              },
            });
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
