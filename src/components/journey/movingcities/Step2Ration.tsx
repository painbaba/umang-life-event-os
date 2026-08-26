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
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const L = {
  requestSubmitted: { en: "Request submitted", hi: "अनुरोध जमा हो गया" },
  receipt: { en: "Aadhaar address-change receipt", hi: "आधार पता-परिवर्तन पावती" },
  rationCard: { en: "Ration card", hi: "राशन कार्ड" },
  family: { en: "Family of 3", hi: "3 का परिवार" },
  moveLine: { en: "Moving Satna → Bhopal", hi: "सतना → भोपाल स्थानांतरण" },
};

export default function Step2Ration({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  
  const [declared, setDeclared] = useState(false);
  const [error, setError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const done = status === "approved" || status === "external_pending";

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
          <h2 className="mt-3 text-[1.0625rem] font-extrabold tracking-tight">{t.tx(L.requestSubmitted)}</h2>
          <p className="tnum mt-2 inline-block rounded-lg bg-paper px-3 py-1.5 text-[0.8125rem] font-bold text-muted">
            {t.t("refId")}: RCTRF/2026/MP/**34
          </p>
        </motion.div>
        <button
          onClick={() => router.push(`/journey/${jid}/step/3`)}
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
          title={{ en: "Ration transfer help", hi: "राशन स्थानांतरण सहायता" }}
          faqs={[
            {
              q: { en: "Will my entitlement change?", hi: "क्या मेरी हकदारी बदलेगी?" },
              a: {
                en: "Your family of 3 keeps the same entitlement — only the city changes to Bhopal.",
                hi: "आपके 3 के परिवार की हकदारी वही रहेगी — केवल शहर भोपाल बदलेगा।",
              },
            },
            {
              q: { en: "Why no upload?", hi: "अपलोड क्यों नहीं?" },
              a: {
                en: "The Aadhaar address-change receipt from Step 1 is reused — nothing gets retyped.",
                hi: "चरण 1 की आधार पता-परिवर्तन पावती पुन:उपयोग होती है — कुछ दोबारा नहीं भरना।",
              },
            },
            {
              q: { en: "How long does verification take?", hi: "सत्यापन में कितना समय?" },
              a: {
                en: "Typically 15 days at MP Food & Civil Supplies.",
                hi: "आमतौर पर मप्र खाद्य एवं आपूर्ति में 15 दिन।",
              },
            },
          ]}
        />
      </header>

      <div className="flex flex-wrap gap-2">
        <ReuseDocChip docLabel={t.tx(L.receipt)} />
      </div>

      <section className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx(L.rationCard)}</p>
        <p className="tnum mt-1 text-[0.9375rem] font-extrabold tracking-tight">MP/RC/485001/**77</p>
        <div className="mt-2 space-y-1">
          <p className="text-[0.8125rem] font-semibold text-muted">👨‍👩‍👧 {t.tx(L.family)}</p>
          <p className="text-[0.8125rem] font-semibold text-muted">🏠 {t.tx(L.moveLine)}</p>
        </div>
      </section>

      <p className="tnum mt-3 px-1 text-center text-[0.75rem] font-bold text-muted">🗓️ {t.tfmt("slaDays", { d: 15 })}</p>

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
              usedDocIds: ["d_aadhaar_req_ack"],
              detail: {
                en: "Ration transfer submitted · RCTRF/2026/MP/**34",
                hi: "राशन स्थानांतरण जमा · RCTRF/2026/MP/**34",
              },
            });
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
