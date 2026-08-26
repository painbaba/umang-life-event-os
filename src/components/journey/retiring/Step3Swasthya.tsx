"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import DeptChip from "@/components/ui/DeptChip";
import ProcessingButton from "@/components/ui/ProcessingButton";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import ExplainStatus from "@/components/journey/ExplainStatus";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";

const MEMBERS = [
  { icon: "🧓", name: "Priya" },
  { icon: "👨", name: "Rohan" },
  { icon: "👦", name: "Aarav" },
];

const COVER_OPTIONS = [
  { id: "none", en: "No other health insurance", hi: "कोई दूसरा स्वास्थ्य बीमा नहीं" },
  { id: "topup", en: "Cover exists — top-up only", hi: "बीमा है — केवल टॉप-अप" },
];

const PENDING_MSG = {
  en: "External pending · MoHFW verification (typically 7 days)",
  hi: "बाहरी सत्यापन लंबित · स्वास्थ्य मंत्रालय (आमतौर पर 7 दिन)",
};

export default function Step3Swasthya({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "external_pending");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [consentOpen] = useState(true);
  const [cover, setCover] = useState("none");
  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID["swasthya-enrolment"];
  const anim = reduceMotion ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.18, ease: "easeOut" as const } };

  if (done) {
    return (
      <section className="pb-8 pt-2">
        <motion.article
          {...anim}
          className="rounded-2xl border border-amber/30 bg-amber/5 p-5 text-center shadow-card"
        >
          <motion.span
            aria-hidden
            initial={reduceMotion ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.3 }}
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-amber text-2xl text-white"
          >
            ⏳
          </motion.span>
          <p className="mt-3 text-[0.9375rem] font-extrabold tracking-tight">{t.tx(PENDING_MSG)}</p>
          <p className="mt-1 text-xs font-semibold text-muted">{t.t("remindLine")}</p>
          <div className="mt-2"><ExplainStatus status="external_pending" deptShort="MoHFW" slaDays={7} serviceEn="Swasthya Health Cover Enrolment" lang={t.lang} /></div>
        </motion.article>

        <div className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
          <p className="text-[0.8125rem] font-bold leading-relaxed">
            🏢 {t.tx({ en: "Carry these 2 documents to the CSC centre:", hi: "इन 2 दस्तावेज़ों के साथ सीएससी केंद्र जाएँ:" })}
          </p>
          <ul className="mt-2 space-y-1.5 pl-1 text-[0.78125rem] font-semibold text-muted">
            <li className="flex items-start gap-2">
              <span aria-hidden>📄</span>
              {t.tx({ en: "Aadhaar copy", hi: "आधार की प्रति" })}
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden>🧾</span>
              {t.tx({ en: "Pension submission receipt", hi: "पेंशन जमा पावती" })}
            </li>
          </ul>
        </div>

        <div className="mt-5 space-y-2">
          <button
            onClick={() => router.push("/status")}
            className="w-full rounded-2xl border border-line px-5 py-3 text-sm font-bold text-muted hover:bg-paper"
          >
            {t.tx({ en: "Timeline →", hi: "टाइमलाइन →" })}
          </button>
          <button
            onClick={() => router.push(`/journey/${jid}/complete`)}
            className="w-full rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card"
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
        </div>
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
          title={{ en: "Swasthya health cover help", hi: "स्वास्थ्य कवच सहायता" }}
          faqs={[
            {
              q: { en: "Who is covered?", hi: "कौन-कौन शामिल है?" },
              a: {
                en: "Your family of 3 — Priya, Rohan and Aarav — under one shared yearly cover.",
                hi: "आपका 3-सदस्यीय परिवार — प्रिया, रोहन और आरव — एक साझा सालाना कवच में।",
              },
            },
            {
              q: { en: "I already have insurance?", hi: "मेरे पास पहले से बीमा है?" },
              a: {
                en: "Pick “Cover exists — top-up only” in the last question. The cover still applies.",
                hi: "आख़िरी सवाल में “बीमा है — केवल टॉप-अप” चुनें। कवच फिर भी लागू रहेगा।",
              },
            },
            {
              q: { en: "Why is verification pending?", hi: "सत्यापन क्यों लंबित है?" },
              a: {
                en: "MoHFW checks your details manually — typically 7 days. We'll remind you, and a CSC centre can help offline.",
                hi: "स्वास्थ्य मंत्रालय जानकारी मैन्युअली जाँचता है — आमतौर पर 7 दिन। हम याद दिलाएँगे; सीएससी केंद्र ऑफलाइन मदद कर सकता है।",
              },
            },
          ]}
        />
      </header>

      <section className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-center text-[0.8125rem] font-extrabold">{t.tx({ en: "Family cover · 3 members", hi: "परिवार कवच · 3 सदस्य" })}</p>
        <ul aria-label={t.tx({ en: "Covered members", hi: "शामिल सदस्य" })} className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {MEMBERS.map((m) => (
            <li
              key={m.name}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-[0.78125rem] font-bold"
            >
              <span aria-hidden>{m.icon}</span> {m.name} ✓
            </li>
          ))}
        </ul>
      </section>

      <div className="ticket-edge mt-4 rounded-2xl border border-line bg-card p-4 text-center shadow-card stamp-seal">
        <p className="eyebrow text-marigold">{t.tx({ en: "Coverage", hi: "कवच" })}</p>
        <p className="tnum mt-1 text-[1.75rem] font-black leading-none tracking-tight">
          ₹5,00,000 <span className="text-sm font-bold text-muted">/ {t.tx({ en: "year family cover", hi: "वर्ष परिवार कवच" })}</span>{" "}
          <span className="text-xs font-bold text-muted">{t.t("mockNote")}</span>
        </p>
      </div>

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Existing health cover", hi: "मौजूदा स्वास्थ्य बीमा" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Existing health cover", hi: "मौजूदा स्वास्थ्य बीमा" })} className="mt-2 space-y-2">
          {COVER_OPTIONS.map((o) => {
            const active = cover === o.id;
            return (
              <button
                key={o.id}
                role="radio"
                aria-checked={active}
                onClick={() => setCover(o.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.84375rem] font-bold shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 text-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span>{t.tx(o)}</span>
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

      <p className="tnum mt-3 flex items-center gap-1.5 px-1 text-[0.75rem] font-semibold text-muted">
        <span aria-hidden>⏱️</span>
        {t.tfmt("slaDays", { d: svc.slaDays ?? 7 })}
      </p>

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() =>
            useApp.getState().completeStep(jid, order, {
              finalStatus: "external_pending",
              reminderDays: 7,
              detail: {
                en: "Health cover enrolment submitted · verification pending",
                hi: "स्वास्थ्य कवच नामांकन जमा · सत्यापन लंबित",
              },
            })
          }
        />
      </div>
    </section>
  );
}
