"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import DeptChip from "@/components/ui/DeptChip";
import PrefillField, { PrefillNote } from "@/components/ui/PrefillField";
import ProcessingButton from "@/components/ui/ProcessingButton";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const DONE_MSG = {
  en: "Submitted · first credit in 45 days (mock)",
  hi: "जमा हो गया · पहली किस्त 45 दिनों में (मॉक)",
};

export default function Step1Pension({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const manual = useApp((s) => s.manualEntry[`${jid}:${order}`]);
  const consents = useApp((s) => s.consents);
  const citizenName = useApp((s) => s.citizenName);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "approved");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [consentOpen] = useState(true);
  const [declared, setDeclared] = useState(false);
  const [declErr, setDeclErr] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID["epfo-pension-10d"];
  const granted = ["d_aadhaar", "d_bank"].every((d) =>
    consents.some((c) => c.docId === d && c.serviceId === svc.id && !c.revokedAt)
  );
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
          <p className="mt-3 text-base font-extrabold tracking-tight">{t.tx(DONE_MSG)}</p>
          <p className="tnum mt-1 text-xs font-bold text-muted">{t.t("refId")}: EPF/10D/2026/**58</p>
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
      usedDocIds: granted ? ["d_aadhaar", "d_bank"] : [],
      detail: {
        en: "Pension application submitted · EPF/10D/2026/**58",
        hi: "पेंशन आवेदन जमा · EPF/10D/2026/**58",
      },
    });
  };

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
          title={{ en: "EPFO Form-10D help", hi: "ईपीएफओ फॉर्म-10D सहायता" }}
          faqs={[
            {
              q: { en: "How much pension will I get?", hi: "कितनी पेंशन मिलेगी?" },
              a: {
                en: "For 24+ years of service this demo shows ₹9,410 per month — credited straight to your bank account.",
                hi: "24+ साल की सेवा पर यह डेमो ₹9,410 प्रति माह दिखाता है — सीधे आपके बैंक खाते में।",
              },
            },
            {
              q: { en: "When does money start?", hi: "पैसा कब से आएगा?" },
              a: {
                en: "After approval, the first monthly credit lands in about 45 days and then every month.",
                hi: "स्वीकृति के बाद पहली मासिक किस्त लगभग 45 दिनों में आती है, फिर हर महीने।",
              },
            },
            {
              q: { en: "Is this real?", hi: "क्या यह असली है?" },
              a: {
                en: "No — a concept demo with mock data. Nothing is filed with EPFO and no real money moves.",
                hi: "नहीं — मॉक डेटा वाला कॉन्सेप्ट डेमो। ईपीएफओ में कुछ भरा नहीं जाता, कोई असली पैसा नहीं हिलता।",
              },
            },
          ]}
        />
      </header>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {manual ? (
          <>
            <PrefillField id="uan" formKey={`${jid}:${order}`} label={{ en: "UAN", hi: "यूएएन" }} initial="" />
            <PrefillField id="dob" formKey={`${jid}:${order}`} label={{ en: "Date of birth", hi: "जन्म तिथि" }} initial="" />
          </>
        ) : (
          <>
            <div className="min-w-0 rounded-xl border border-line bg-paper px-3.5 py-3">
              <p className="eyebrow text-muted">UAN</p>
              <p className="tnum mt-0.5 text-[0.875rem] font-bold">XXXX-XXXX-72</p>
            </div>
            <div className="min-w-0 rounded-xl border border-line bg-paper px-3.5 py-3">
              <p className="eyebrow text-muted">{t.tx({ en: "Member", hi: "सदस्य" })}</p>
              <p className="mt-0.5 break-words text-[0.78125rem] font-bold leading-snug">
                {citizenName} · <span className="tnum">DOB 1966-04-12 · Age 60 ✓</span>
              </p>
            </div>
          </>
        )}
      </div>
      {manual && <p className="mt-2 text-[0.6875rem] font-semibold text-indigo">✍️ {t.t("manualHint")}</p>}
      {!manual && <PrefillNote />}

      {!manual && (
        <section className="rounded-xl border border-line bg-paper px-4 py-3">
          <p className="eyebrow text-muted">{t.tx({ en: "Service history", hi: "सेवा इतिहास" })}</p>
          <ul className="tnum mt-1.5 space-y-1.5 text-[0.8125rem] font-semibold">
            <li className="flex items-center justify-between gap-3">
              <span>1990–2004</span>
              <span className="text-[0.75rem] font-bold text-leaf">✓ {t.tx({ en: "Contributor", hi: "योगदानकर्ता" })}</span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span>2004–2026</span>
              <span className="text-[0.75rem] font-bold text-leaf">✓ {t.tx({ en: "Contributor", hi: "योगदानकर्ता" })}</span>
            </li>
          </ul>
        </section>
      )}

      <div className="ticket-edge mt-5 rounded-2xl border border-line bg-card p-4 shadow-card stamp-seal">
        <p className="eyebrow text-marigold">{t.tx({ en: "Monthly pension", hi: "मासिक पेंशन" })}</p>
        <p className="tnum mt-1 text-[1.875rem] font-black leading-none tracking-tight">
          ₹9,410 <span className="text-sm font-bold text-muted">/ {t.tx({ en: "month", hi: "माह" })}</span>{" "}
          <span className="text-xs font-bold text-muted">{t.t("mockNote")}</span>
        </p>
      </div>

      <div className="mt-3 rounded-xl border border-line bg-card px-4 py-3 shadow-card">
        <p className="eyebrow text-muted">{t.t("bankTile")}</p>
        <p className="tnum mt-0.5 text-[0.84375rem] font-extrabold">→ A/c ****4321 · SBIN0004747</p>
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
