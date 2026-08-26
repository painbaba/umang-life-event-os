"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import DeptChip from "@/components/ui/DeptChip";
import PrefillField, { PrefillNote } from "@/components/ui/PrefillField";
import ProcessingButton from "@/components/ui/ProcessingButton";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { SERVICE_BY_ID } from "@/data/services";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";
import { JOURNEY_BY_ID } from "@/data/journeys";

const REASONS = [
  { id: "unemployment", en: "Unemployment > 2 months", hi: "बेरोज़गारी > 2 महीने" },
  { id: "retirement", en: "Retirement", hi: "सेवानिवृत्ति" },
  { id: "medical", en: "Medical grounds", hi: "चिकित्सा आधार" },
];

export default function Step1Epfo({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const manual = useApp((s) => s.manualEntry[`${jid}:${order}`]);
  const citizenName = useApp((s) => s.citizenName);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "approved");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [showConsent, setShowConsent] = useState(true);
  const [reason, setReason] = useState("unemployment");
  const [declared, setDeclared] = useState(false);
  const [declErr, setDeclErr] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const seed = useApp((s) => s.snapSeed);
  const [snap] = useState(() =>
    seed && seed.jid === jid
      ? {
          employer: seed.entities.employer_name,
          relieved: seed.entities.relieving_date,
        }
      : null
  );
  useEffect(() => {
    useApp.getState().clearSnapSeed();
  }, []);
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
          <p className="mt-3 text-base font-extrabold tracking-tight">{t.t("creditedCard")}</p>
          <p className="tnum mt-1 text-xs font-bold text-muted">
            {t.t("refId")}: EPF/F19/2026/88214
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

  const submit = () => {
    if (!declared) {
      setDeclErr(true);
      setShakeKey((k) => k + 1);
      return;
    }
    useApp.getState().completeStep(jid, order, {
      usedDocIds: ["d_aadhaar", "d_bank"],
      detail: {
        en: "EPF settlement approved · ₹4,68,250 credited (mock)",
        hi: "ईपीएफ निपटान स्वीकृत · ₹4,68,250 जमा (मॉक)",
      },
    });
  };

  return (
    <section className="pb-8 pt-2">
      {showConsent && (
        <ConsentDrawer
          jid={jid}
          order={order}
          docIds={["d_aadhaar", "d_bank"]}
          onAllowed={() => setShowConsent(false)}
        />
      )}

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">
            {t.tx(SERVICE_BY_ID["epfo-final-withdrawal"].name)}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId="d_epfo" />
            <span className="tnum text-[0.6875rem] font-bold text-muted">
              {t.tfmt("estMin", { min: 5 })}
            </span>
          </div>
        </div>
        <HelpButton
          title={{ en: "EPFO Form-19 help", hi: "ईपीएफओ फॉर्म-19 सहायता" }}
          faqs={[
            {
              q: { en: "Where will money land?", hi: "पैसा कहाँ आएगा?" },
              a: {
                en: "Straight into your SBI account ending 4321 — the bank linked to your UAN. No cheques, no agents.",
                hi: "सीधे आपके SBI खाते ****4321 में — वही बैंक जो आपकी यूएएन से जुड़ा है। न चेक, न एजेंट।",
              },
            },
            {
              q: { en: "Is this real?", hi: "क्या यह असली है?" },
              a: {
                en: "No — a concept demo with mock data. Nothing is filed with EPFO and no real money moves.",
                hi: "नहीं — मॉक डेटा वाला कॉन्सेप्ट डेमो। ईपीएफओ में कुछ भरा नहीं जाता, कोई असली पैसा नहीं हिलता।",
              },
            },
            {
              q: { en: "Why Form-19?", hi: "फॉर्म-19 ही क्यों?" },
              a: {
                en: "Form-19 is EPFO’s final withdrawal form — it settles your full PF balance after leaving the job.",
                hi: "फॉर्म-19 ईपीएफओ का अंतिम निर्वहन फॉर्म है — नौकरी छूटने के बाद पूरी पीएफ राशि इसी से निपटती है।",
              },
            },
          ]}
        />
      </header>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {manual ? (
          <>
            <PrefillField id="uan" formKey={`${jid}:${order}`} label={{ en: "UAN", hi: "यूएएन" }} initial="" />
            <PrefillField id="memberId" formKey={`${jid}:${order}`} label={{ en: "Member ID", hi: "सदस्य आईडी" }} initial="" />
          </>
        ) : (
          <>
            <div className="min-w-0 rounded-xl border border-line bg-paper px-3.5 py-3">
              <p className="eyebrow text-muted">UAN</p>
              <p className="tnum mt-0.5 text-[0.875rem] font-bold">XXXX-XXXX-72</p>
            </div>
            <div className="min-w-0 rounded-xl border border-line bg-paper px-3.5 py-3">
              <p className="eyebrow text-muted">{t.tx({ en: "Member", hi: "सदस्य" })}</p>
              <p className="tnum mt-0.5 truncate text-[0.8125rem] font-bold">
                {citizenName} · MP/SATNA/**4412
              </p>
              {snap?.employer && (
                <p className="mt-1 truncate text-[0.6875rem] font-semibold text-muted">
                  {t.lang === "hi" ? `नियोक्ता: ${snap.employer}` : `Employer: ${snap.employer}`}
                </p>
              )}
            </div>
          </>
        )}
      </div>
      {manual && <p className="mt-2 text-[0.6875rem] font-semibold text-indigo">✍️ {t.t("manualHint")}</p>}
      {!manual && <PrefillNote />}

      {snap?.relieved && (
        <p className="mt-4 flex items-start gap-1.5 rounded-lg bg-indigo/5 px-3 py-2 text-[0.75rem] font-semibold text-indigo">
          <span aria-hidden>📄</span>
          {t.lang === "hi" ? `नौकरी छूटी: ${snap.relieved}` : `Relieved: ${snap.relieved}`}
        </p>
      )}

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Reason for settlement", hi: "निपटान का कारण" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Reason for settlement", hi: "निपटान का कारण" })} className="mt-2 space-y-2">
          {REASONS.map((r) => {
            const active = reason === r.id;
            return (
              <button
                key={r.id}
                role="radio"
                aria-checked={active}
                onClick={() => setReason(r.id)}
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

      <div className="ticket-edge mt-5 rounded-2xl border border-line bg-card p-4 shadow-card stamp-seal">
        <p className="eyebrow text-marigold">{t.tx({ en: "Final settlement amount", hi: "अंतिम निपटान राशि" })}</p>
        <p className="tnum mt-1 text-[1.875rem] font-black leading-none tracking-tight">
          ₹4,68,250 <span className="text-xs font-bold text-muted">{t.t("mockNote")}</span>
        </p>
        <dl className="tnum mt-3 space-y-1.5 border-t border-dashed border-line pt-3 text-[0.78125rem] font-semibold text-muted">
          <div className="flex items-center justify-between">
            <dt>{t.tx({ en: "Employee share", hi: "कर्मचारी हिस्सा" })}</dt>
            <dd className="font-bold text-ink">₹2,91,406</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>{t.tx({ en: "Employer share", hi: "नियोक्ता हिस्सा" })}</dt>
            <dd className="font-bold text-ink">₹1,76,844</dd>
          </div>
        </dl>
      </div>

      <div
        key={shakeKey}
        className={`mt-5 rounded-xl border p-4 ${
          declErr && !declared ? "border-berry/50 bg-berry/5" : "border-line bg-card"
        } ${declErr && !declared && !reduceMotion ? "animate-shake" : ""}`}
      >
        <button
          role="checkbox"
          aria-checked={declared}
          onClick={() => {
            setDeclared(!declared);
            setDeclErr(false);
          }}
          className={`flex w-full items-start gap-3 rounded-xl text-left ${
            declErr && !declared ? "" : "hover:bg-paper"
          }`}
        >
          <span
            aria-hidden
            className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 text-[0.8125rem] font-black ${
              declared ? "border-indigo bg-indigo text-white" : "border-line bg-card text-transparent"
            }`}
          >
            ✓
          </span>
          <span className="text-[0.84375rem] font-semibold leading-relaxed">{t.t("declaration")}</span>
        </button>
        {declErr && !declared && (
          <p role="alert" className="mt-2 pl-9 text-xs font-bold text-berry">
            {t.t("declarationError")}
          </p>
        )}
      </div>

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton onDone={submit} label={t.t("submit")} />
      </div>
    </section>
  );
}
