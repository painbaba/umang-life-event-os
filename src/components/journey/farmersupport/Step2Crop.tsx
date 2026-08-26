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

const SEASONS = [
  { id: "kharif", en: "Kharif 2026", hi: "खरीफ़ 2026" },
  { id: "rabi", en: "Rabi 2026", hi: "रबी 2026" },
];

const CROPS = [
  { id: "soybean", icon: "🌱", en: "Soybean", hi: "सोयाबीन" },
  { id: "wheat", icon: "🌾", en: "Wheat", hi: "गेहूँ" },
  { id: "gram", icon: "🫘", en: "Gram", hi: "चना" },
  { id: "mustard", icon: "🌼", en: "Mustard", hi: "सरसों" },
];

export default function Step2Crop({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "external_pending");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [season, setSeason] = useState("kharif");
  const [crop, setCrop] = useState<string | null>(null);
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
              en: "External pending · PMFBY verification (typically 7 days)",
              hi: "बाहरी सत्यापन लंबित · पीएमएफबीवाई (आमतौर पर 7 दिन)",
            })}
          </p>
          <p className="mt-1 text-xs font-semibold text-muted">
            {t.tx({ en: "We'll remind you in 7 days.", hi: "हम 7 दिन में आपको याद दिलाएँगे।" })}
          </p>
        </motion.article>

        <div className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
          <p className="text-[0.8125rem] font-bold leading-relaxed">
            🏠{" "}
            {t.tx({
              en: "Prefer offline? Carry these 2 documents to the CSC:",
              hi: "ऑफलाइन पसंद है? ये 2 दस्तावेज़ लेकर सीएससी जाएँ:",
            })}
          </p>
          <ul className="mt-2 space-y-1.5 pl-1 text-[0.78125rem] font-semibold text-muted">
            <li className="flex items-start gap-2">
              <span aria-hidden>📄</span>
              {t.tx({ en: "Aadhaar copy", hi: "आधार की प्रति" })}
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden>🗺️</span>
              {t.tx({ en: "Land record", hi: "भू-अभिलेख" })}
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
            {t.tx(SERVICE_BY_ID["crop-insurance-enrol"].name)}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId="d_moafo" />
            <span className="tnum text-[0.6875rem] font-bold text-muted">
              {t.tfmt("estMin", { min: 4 })}
            </span>
          </div>
        </div>
        <HelpButton
          title={{ en: "Crop insurance help", hi: "फ़सल बीमा सहायता" }}
          faqs={[
            {
              q: { en: "What does PMFBY cover?", hi: "पीएमएफबीवाई क्या कवर करती है?" },
              a: {
                en: "Crop loss from drought, flood, pests and hail. Any payout lands directly in your account ****4321.",
                hi: "सूखा, बाढ़, कीट और ओलावृष्टि से फ़सल नुक़सान। भुगतान सीधे आपके खाते ****4321 में आता है।",
              },
            },
            {
              q: { en: "Why 7 days?", hi: "7 दिन क्यों?" },
              a: {
                en: "The Agriculture ministry verifies land records manually before enrolment is confirmed. We set a reminder for you.",
                hi: "नामांकन पक्का होने से पहले कृषि मंत्रालय भू-अभिलेख मैन्युअली जाँचता है। हम रिमाइंडर सेट कर देंगे।",
              },
            },
          ]}
        />
      </header>

      <div className="mt-3">
        <ReuseDocChip docLabel={t.tx({ en: "Solar sanction — reused", hi: "सोलर स्वीकृति — पुन:उपयोग" })} />
      </div>

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Season", hi: "मौसम" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Season", hi: "मौसम" })} className="mt-2 grid grid-cols-2 gap-2">
          {SEASONS.map((s) => {
            const active = season === s.id;
            return (
              <button
                key={s.id}
                role="radio"
                aria-checked={active}
                onClick={() => setSeason(s.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-[0.8125rem] font-bold shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 text-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span>{t.tx(s)}</span>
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
        <legend className="eyebrow text-muted">{t.tx({ en: "Pick your crop", hi: "अपनी फ़सल चुनें" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Pick your crop", hi: "अपनी फ़सल चुनें" })} className="mt-2 grid grid-cols-2 gap-2">
          {CROPS.map((c) => {
            const active = crop === c.id;
            return (
              <button
                key={c.id}
                role="radio"
                aria-checked={active}
                onClick={() => setCrop(c.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-3 text-left shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 ring-1 ring-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-paper text-base">
                  {c.icon}
                </span>
                <span className={`min-w-0 flex-1 truncate text-[0.8125rem] font-extrabold ${active ? "text-indigo" : ""}`}>
                  {t.tx(c)}
                </span>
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

      <div className="mt-5 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="eyebrow text-leaf">{t.tx({ en: "Insured value", hi: "बीमित राशि" })}</p>
        <p className="tnum mt-1 text-[1.625rem] font-black leading-none tracking-tight">
          ₹2,00,000 <span className="text-xs font-bold text-muted">{t.t("mockNote")}</span>
        </p>
        <dl className="tnum mt-3 space-y-1.5 border-t border-dashed border-line pt-3 text-[0.78125rem] font-semibold text-muted">
          <div className="flex items-center justify-between">
            <dt>{t.tx({ en: "Premium · 2% of sum insured", hi: "प्रीमियम · बीमित राशि का 2%" })}</dt>
            <dd className="font-bold text-ink">₹4,000</dd>
          </div>
        </dl>
      </div>

      <WhatNext jid={jid} order={order} />

      <div className="mt-4">
        <ProcessingButton
          onDone={() => {
            if (!crop) {
              useApp.getState().toast({
                en: "Pick a crop to continue",
                hi: "आगे बढ़ने के लिए फ़सल चुनें",
              });
              return;
            }
            useApp.getState().completeStep(jid, order, {
              finalStatus: "external_pending",
              reminderDays: 7,
              usedDocIds: ["d_solar_sanction"],
              detail: {
                en: "Crop insurance enrolment submitted · PMFBY/2026/MP/**47",
                hi: "फ़सल बीमा नामांकन जमा · PMFBY/2026/MP/**47",
              },
            });
          }}
          label={t.t("submit")}
        />
      </div>
    </section>
  );
}
