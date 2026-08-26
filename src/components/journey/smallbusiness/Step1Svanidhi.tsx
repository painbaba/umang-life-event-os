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

const TIERS = [
  { id: "10k", en: "₹10,000", hi: "₹10,000" },
  { id: "20k", en: "₹20,000", hi: "₹20,000" },
  { id: "50k", en: "₹50,000", hi: "₹50,000" },
];

export default function Step1Svanidhi({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "approved");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const granted = useApp((s) =>
    ["d_aadhaar", "d_address"].every((d) =>
      s.consents.some((c) => c.docId === d && !c.revokedAt)
    )
  );
  const [tier, setTier] = useState("10k");
  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const anim = reduceMotion ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.18, ease: "easeOut" as const } };

  if (done) {
    return (
      <section className="pb-8 pt-2">
        <motion.article
          {...anim}
          className="rounded-2xl border border-leaf/30 bg-leaf/5 p-5 text-center shadow-card"
        >
          <motion.span
            aria-hidden
            initial={reduceMotion ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.3 }}
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf text-2xl font-black text-white"
          >
            ✓
          </motion.span>
          <p className="mt-3 text-base font-extrabold tracking-tight">
            {t.tx({ en: "Application submitted", hi: "आवेदन जमा हो गया" })}
          </p>
          <p className="tnum mt-1 text-xs font-bold text-muted">
            {t.t("refId")}: SVAN/2026/MP/**29
          </p>
          <p className="tnum mt-3 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-bold">
            → A/c ****4321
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
            {t.tx(SERVICE_BY_ID["svanidhi-loan"].name)}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId="d_mohua" />
            <span className="tnum text-[0.6875rem] font-bold text-muted">
              {t.tfmt("estMin", { min: 5 })}
            </span>
          </div>
        </div>
        <HelpButton
          title={{ en: "SVANidhi loan help", hi: "स्वनिधि ऋण सहायता" }}
          faqs={[
            {
              q: { en: "Do I need collateral?", hi: "गारंटी चाहिए?" },
              a: {
                en: "No collateral for the first ₹10,000 loan under PM SVANidhi — your street-vendor record is enough.",
                hi: "पीएम स्वनिधि में पहले ₹10,000 ऋण पर कोई गारंटी नहीं — आपका रेहड़ी-पत्री रिकॉर्ड काफ़ी है।",
              },
            },
            {
              q: { en: "Is this real?", hi: "क्या यह असली है?" },
              a: {
                en: "No — a concept demo with mock data. Nothing is filed with MoHUA and no real money moves.",
                hi: "नहीं — मॉक डेटा वाला कॉन्सेप्ट डेमो। एमओएचयूए में कुछ भरा नहीं जाता, कोई असली पैसा नहीं हिलता।",
              },
            },
          ]}
        />
      </header>

      <div className="mt-3 flex flex-wrap gap-2">
        <ReuseDocChip docLabel={t.tx({ en: "Aadhaar XXXX XXXX 4321", hi: "आधार XXXX XXXX 4321" })} />
        <ReuseDocChip docLabel={t.tx({ en: "Address proof", hi: "पते का प्रमाण" })} />
      </div>

      <div className="mt-4 rounded-xl border border-line bg-paper px-4 py-3 shadow-card">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">
          {t.tx({ en: "Vendor record (confirmed)", hi: "वेंडर रिकॉर्ड (पुष्ट)" })}
        </p>
        <p className="tnum mt-0.5 text-[0.9375rem] font-bold">
          {t.tx({ en: "Street vendor · Ward 12, Satna", hi: "रेहड़ी-पत्री विक्रेता · वार्ड 12, सतना" })}
        </p>
      </div>

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Loan tier", hi: "ऋण राशि" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Loan tier", hi: "ऋण राशि" })} className="mt-2 space-y-2">
          {TIERS.map((tr) => {
            const active = tier === tr.id;
            return (
              <button
                key={tr.id}
                role="radio"
                aria-checked={active}
                onClick={() => setTier(tr.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.84375rem] font-bold shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 text-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span className="tnum">{t.tx(tr)}</span>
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

      <p className="tnum mt-3 flex items-center gap-1.5 text-[0.75rem] font-semibold text-muted">
        <span aria-hidden>🏦</span>
        {t.tx({
          en: "Interest 7% · subsidy on timely repayment",
          hi: "ब्याज 7% · समय पर भुगतान पर सब्सिडी",
        })}{" "}
        {t.t("mockNote")}
      </p>

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          onDone={() =>
            useApp.getState().completeStep(jid, order, {
              usedDocIds: granted ? ["d_aadhaar", "d_address"] : [],
              detail: {
                en: "SVANidhi application submitted · SVAN/2026/MP/**29",
                hi: "स्वनिधि आवेदन जमा · SVAN/2026/MP/**29",
              },
            })
          }
          label={t.t("submit")}
        />
      </div>
    </section>
  );
}
