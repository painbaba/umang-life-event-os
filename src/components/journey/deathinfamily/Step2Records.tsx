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
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

export default function Step2Records({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();

  const [submitted, setSubmitted] = useState(false);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const done = status === "approved" || status === "external_pending";

  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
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
          <span
            aria-hidden
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf/15 text-xl font-black text-leaf"
          >
            ✓
          </span>
          <h2 className="mt-3 text-[1.0625rem] font-extrabold tracking-tight">
            {t.tx({ en: "Family record updated", hi: "परिवार रिकॉर्ड अपडेट हुआ" })}
          </h2>
          <p className="tnum mt-2 inline-block rounded-lg bg-paper px-3 py-1.5 text-[0.8125rem] font-bold text-muted">
            {t.t("refId")}: RCUPD/2026/MP/**42
          </p>
          <p className="mt-2 text-[0.625rem] font-bold uppercase tracking-widest text-muted">
            {t.t("mockNote")}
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
      <header className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">{t.tx(svc.name)}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId={svc.deptId} />
            <span className="tnum text-[0.6875rem] font-bold text-muted">{t.tfmt("estMin", { min: svc.estMin })}</span>
          </div>
        </div>
        <HelpButton
          title={{ en: "Family record update help", hi: "परिवार रिकॉर्ड अपडेट सहायता" }}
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
        <ReuseDocChip
          docLabel={t.tx({ en: "Death certificate · 10 Aug 2026", hi: "मृत्यु प्रमाणपत्र · 10 अगस्त 2026" })}
        />
      </div>

      <section className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <dl className="space-y-2.5 text-[0.8125rem]">
          <div className="flex items-center justify-between gap-3">
            <dt className="font-semibold text-muted">{t.tx({ en: "Ration card", hi: "राशन कार्ड" })}</dt>
            <dd className="tnum min-w-0 truncate font-extrabold">MP/RC/485001/**77</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="font-semibold text-muted">{t.tx({ en: "Family", hi: "परिवार" })}</dt>
            <dd className="tnum font-extrabold">{t.tx({ en: "3 → 2 members", hi: "3 → 2 सदस्य" })}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="font-semibold text-muted">{t.tx({ en: "Member removed", hi: "हटाया सदस्य" })}</dt>
            <dd className="min-w-0 truncate font-extrabold">Ramesh Sharma</dd>
          </div>
        </dl>
      </section>

      <p className="mt-3 px-1 text-[0.78125rem] font-semibold leading-relaxed text-muted">
        {t.tx({
          en: "This keeps the family's food entitlements accurate.",
          hi: "इससे परिवार के राशन के हक सही रहते हैं।",
        })}
      </p>

      <WhatNext jid={jid} order={order} />

      <div className="mt-5">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() => {
            useApp.getState().completeStep(jid, order, {
              usedDocIds: ["d_death_cert"],
              detail: {
                en: "Family record updated · RCUPD/2026/MP/**42",
                hi: "परिवार रिकॉर्ड अपडेट · RCUPD/2026/MP/**42",
              },
            });
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
