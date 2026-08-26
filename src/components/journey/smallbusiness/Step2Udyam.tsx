"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import DeptChip from "@/components/ui/DeptChip";
import PrefillField from "@/components/ui/PrefillField";
import ProcessingButton, { ReuseDocChip } from "@/components/ui/ProcessingButton";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";
import { SERVICE_BY_ID } from "@/data/services";
import { JOURNEY_BY_ID } from "@/data/journeys";

const TYPES = [
  { id: "prop", en: "Proprietorship", hi: "एकल स्वामित्व" },
  { id: "partner", en: "Partnership", hi: "साझेदारी" },
];

const BANDS = [
  { id: "lt5", en: "Below ₹5 lakh", hi: "₹5 लाख से कम" },
  { id: "5to50", en: "₹5–50 lakh", hi: "₹5–50 लाख" },
];

export default function Step2Udyam({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "external_pending");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [type, setType] = useState("prop");
  const [band, setBand] = useState("lt5");
  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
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
          <p className="mt-3 text-[0.9375rem] font-extrabold tracking-tight">
            {t.tx({
              en: "External pending · MSME verification (typically 2 days)",
              hi: "बाहरी सत्यापन लंबित · एमएसएमई (आमतौर पर 2 दिन)",
            })}
          </p>
          <p className="mt-1 text-xs font-semibold text-muted">
            {t.tx({ en: "We'll remind you in 2 days.", hi: "हम 2 दिन में आपको याद दिलाएँगे।" })}
          </p>
        </motion.article>

        <div className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
          <p className="text-[0.8125rem] font-bold leading-relaxed">
            🏠{" "}
            {t.tx({
              en: "Prefer offline? Carry these 2 documents to the nearest CSC:",
              hi: "ऑफलाइन पसंद है? ये 2 दस्तावेज़ लेकर नज़दीकी सीएससी जाएँ:",
            })}
          </p>
          <ul className="mt-2 space-y-1.5 pl-1 text-[0.78125rem] font-semibold text-muted">
            <li className="flex items-start gap-2">
              <span aria-hidden>📄</span>
              {t.tx({ en: "Aadhaar copy", hi: "आधार की प्रति" })}
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden>🧾</span>
              {t.tx({ en: "SVANidhi ack", hi: "स्वनिधि पावती" })}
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
      <ConsentDrawer
        jid={jid}
        order={order}
        docIds={stepCfg?.consentDocIds ?? []}
        onAllowed={() => {}}
      />

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">
            {t.tx(SERVICE_BY_ID["udyam-registration"].name)}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId="d_msme" />
            <span className="tnum text-[0.6875rem] font-bold text-muted">
              {t.tfmt("estMin", { min: 3 })}
            </span>
          </div>
        </div>
        <HelpButton
          title={{ en: "Udyam registration help", hi: "उद्यम पंजीकरण सहायता" }}
          faqs={[
            {
              q: { en: "Why register on Udyam?", hi: "उद्यम पर पंजीकरण क्यों?" },
              a: {
                en: "The Udyam certificate unlocks delayed-payment protection and priority-sector loans for your store.",
                hi: "उद्यम प्रमाणपत्र से भुगतान-विलंब सुरक्षा और आपकी दुकान हेतु प्राथमिकता-ऋण मिलते हैं।",
              },
            },
            {
              q: { en: "How long does it take?", hi: "कितना समय लगेगा?" },
              a: {
                en: "MSME verification typically finishes in 2 days. We set a reminder for you.",
                hi: "एमएसएमई सत्यापन आमतौर पर 2 दिन में पूरा होता है। हम रिमाइंडर सेट कर देंगे।",
              },
            },
          ]}
        />
      </header>

      <div className="mt-3">
        <ReuseDocChip docLabel={t.tx({ en: "SVANidhi ack — reused", hi: "स्वनिधि पावती — पुन:उपयोग" })} />
      </div>

      <div className="mt-4">
        <PrefillField
          id="businessName"
          formKey={`${jid}:${order}`}
          label={{ en: "Business name", hi: "व्यापार का नाम" }}
          initial="Sharma General Store"
        />
      </div>

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Business type", hi: "व्यापार का प्रकार" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Business type", hi: "व्यापार का प्रकार" })} className="mt-2 space-y-2">
          {TYPES.map((ty) => {
            const active = type === ty.id;
            return (
              <button
                key={ty.id}
                role="radio"
                aria-checked={active}
                onClick={() => setType(ty.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.84375rem] font-bold shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 text-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span>{t.tx(ty)}</span>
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

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Annual turnover band", hi: "वार्षिक कारोबार श्रेणी" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Annual turnover band", hi: "वार्षिक कारोबार श्रेणी" })} className="mt-2 space-y-2">
          {BANDS.map((b) => {
            const active = band === b.id;
            return (
              <button
                key={b.id}
                role="radio"
                aria-checked={active}
                onClick={() => setBand(b.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[0.84375rem] font-bold shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 text-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span className="tnum">{t.tx(b)}</span>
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

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          onDone={() =>
            useApp.getState().completeStep(jid, order, {
              finalStatus: "external_pending",
              reminderDays: 2,
              usedDocIds: ["d_svanidhi_ack"],
              detail: {
                en: "Udyam registration submitted · UDYAM/MP/2026/**88",
                hi: "उद्यम पंजीकरण जमा · UDYAM/MP/2026/**88",
              },
            })
          }
          label={t.t("submit")}
        />
      </div>
    </section>
  );
}
