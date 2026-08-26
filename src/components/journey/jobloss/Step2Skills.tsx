"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import DeptChip from "@/components/ui/DeptChip";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { SERVICE_BY_ID } from "@/data/services";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";
import { JOURNEY_BY_ID } from "@/data/journeys";

const COURSES = [
  { id: "retail", icon: "🛍️", en: "Retail Sales Associate", hi: "रिटेल सेल्स एसोसिएट" },
  { id: "solar", icon: "☀️", en: "Field Technician — Solar", hi: "फ़ील्ड तकनीशियन — सौर ऊर्जा" },
  { id: "beauty", icon: "💇", en: "Beauty & Wellness", hi: "ब्यूटी एवं वेलनेस" },
  { id: "driver", icon: "🚕", en: "Driver-Cum-Owner (Commercial)", hi: "वाणिज्यिक चालक-स्वामी" },
  { id: "tailor", icon: "🧵", en: "Tailoring & Garment", hi: "सिलाई एवं परिधान" },
  { id: "deo", icon: "⌨️", en: "Data Entry Operator", hi: "डेटा एंट्री ऑपरेटर" },
];

const SUB = { en: "3-month certificate · free", hi: "3 महीने का प्रमाणपत्र · मुफ़्त" };

export default function Step2Skills({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const done = useApp((s) => s.steps[`${jid}:${order}`]?.status === "approved");
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const [showConsent, setShowConsent] = useState(true);
  const [picked, setPicked] = useState<(typeof COURSES)[number] | null>(null);
  const [busy, setBusy] = useState(false);
  const anim = reduceMotion ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.18, ease: "easeOut" as const } };

  if (done) {
    const course =
      COURSES.find((c) => c.en === useApp.getState().selectedCourse) ?? null;
    return (
      <section className="pb-8 pt-2">
        <motion.article
          {...anim}
          className="rounded-2xl border border-indigo/30 bg-indigo/5 p-5 text-center shadow-card"
        >
          <motion.span
            aria-hidden
            initial={reduceMotion ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.3 }}
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-indigo text-2xl text-white"
          >
            🎓
          </motion.span>
          <p className="mt-3 text-base font-extrabold tracking-tight">
            {t.tx({ en: "Enrolled!", hi: "नामांकन हो गया!" })}
          </p>
          <p className="mt-1 text-[0.9375rem] font-bold">
            {course ? t.tx(course) : useApp.getState().selectedCourse}
          </p>
          <p className="tnum mt-1 text-xs font-bold text-muted">ESH/SK/2026/**63</p>
          <button
            onClick={() => router.push(`/journey/${jid}/step/3`)}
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
    if (!picked) {
      useApp.getState().toast({
        en: "Pick a course to continue",
        hi: "आगे बढ़ने के लिए कोर्स चुनें",
      });
      return;
    }
    if (busy) return;
    setBusy(true);
    window.setTimeout(() => {
      useApp.getState().setSelectedCourse(picked.en);
      useApp.getState().completeStep(jid, order, {
        detail: {
          en: `Enrolled: ${picked.en} (free, 3 months)`,
          hi: `नामांकन: ${picked.hi} (मुफ़्त, 3 महीने)`,
        },
      });
      setBusy(false);
    }, reduceMotion ? 120 : 900);
  };

  return (
    <section className="pb-8 pt-2">
      {showConsent && (
        <ConsentDrawer
          jid={jid}
          order={order}
          docIds={[]}
          onAllowed={() => setShowConsent(false)}
        />
      )}

      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[1.25rem] font-extrabold leading-tight tracking-tight">
            {t.tx(SERVICE_BY_ID["eshram-skills"].name)}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <DeptChip deptId="d_eshram" />
            <span className="tnum text-[0.6875rem] font-bold text-muted">
              {t.tfmt("estMin", { min: 3 })}
            </span>
          </div>
        </div>
        <HelpButton
          title={{ en: "Skills enrolment help", hi: "कौशल नामांकन सहायता" }}
          faqs={[
            {
              q: { en: "What do I get?", hi: "मुझे क्या मिलेगा?" },
              a: {
                en: "A free 3-month government certificate in the course you pick — useful for reemployment.",
                hi: "आपके चुने कोर्स में मुफ़्त 3-महीने का सरकारी प्रमाणपत्र — दोबारा रोज़गार के काम आएगा।",
              },
            },
            {
              q: { en: "Can I change later?", hi: "बाद में बदल सकते हैं?" },
              a: {
                en: "Yes — enrolment is free and you can pick another course after this one ends (mock).",
                hi: "हाँ — नामांकन मुफ़्त है; यह पूरा होने पर दूसरा कोर्स चुन सकते हैं (मॉक)।",
              },
            },
          ]}
        />
      </header>

      <p className="mt-3 rounded-xl border border-line bg-card px-4 py-3 text-[0.84375rem] font-semibold shadow-card">
        ✅ {t.tx({ en: "PF settled. What’s next?", hi: "भविष्य निधि निपट गई। आगे क्या?" })}
      </p>

      <fieldset className="mt-5">
        <legend className="eyebrow text-muted">{t.tx({ en: "Pick a course", hi: "कोर्स चुनें" })}</legend>
        <div role="radiogroup" aria-label={t.tx({ en: "Pick a course", hi: "कोर्स चुनें" })} className="mt-2 space-y-2">
          {COURSES.map((c) => {
            const active = picked?.id === c.id;
            return (
              <button
                key={c.id}
                role="radio"
                aria-checked={active}
                onClick={() => setPicked(c)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left shadow-card transition-colors ${
                  active ? "border-indigo bg-indigo/5 ring-1 ring-indigo" : "border-line bg-card hover:border-indigo/40"
                }`}
              >
                <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-paper text-lg">
                  {c.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-[0.84375rem] font-extrabold ${active ? "text-indigo" : ""}`}>
                    {t.tx(c)}
                  </span>
                  <span className="tnum mt-0.5 block truncate text-[0.71875rem] font-semibold text-muted">
                    {t.tx(SUB)}
                  </span>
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

      <WhatNext jid={jid} order={order} />

      <button
        onClick={submit}
        disabled={busy}
        aria-busy={busy}
        className="mt-5 w-full rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card disabled:opacity-80"
      >
        {busy ? t.t("processing") : t.t("confirmEnrol")}
      </button>
    </section>
  );
}
