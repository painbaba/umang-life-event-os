"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import DeptChip from "@/components/ui/DeptChip";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const ALTERNATES = [
  { code: "052", name: { en: "Anganwadi 052 · Ward 9", hi: "आंगनवाड़ी 052 · वार्ड 9" }, dist: "0.6 km" },
  { code: "118", name: { en: "Anganwadi 118 · Ward 21", hi: "आंगनवाड़ी 118 · वार्ड 21" }, dist: "1.1 km" },
];

export default function Step4Anganwadi({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  
  const [expanded, setExpanded] = useState(false);
  const [result, setResult] = useState<{ titleEn: string; titleHi: string; ref: string } | null>(null);
  const forms = useApp((s) => s.forms);
  const babyName = useApp((s) => s.babyName);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const done = status === "approved" || status === "external_pending";

  const f1 = forms[`${jid}:1`] ?? {};
  const mother = f1.mother || "Priya Sharma";
  const baby = f1.baby || babyName || "Aarav";

  if ((result || done) && result !== null) {
    return (
      <div className="pb-8">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="stamp-seal rounded-2xl border border-line bg-card p-5 text-center shadow-card"
        >
          <span aria-hidden className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf text-2xl font-black text-white">
            ✓
          </span>
          <h2 className="mt-3 text-[1.0625rem] font-extrabold tracking-tight">{t.tx({ en: result.titleEn, hi: result.titleHi })}</h2>
          <p className="tnum mt-2 inline-block rounded-lg bg-paper px-3 py-1.5 text-[0.8125rem] font-bold text-muted">{result.ref}</p>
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

  if (done && result === null) {
    return (
      <div className="pb-8">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="stamp-seal rounded-2xl border border-line bg-card p-5 text-center shadow-card"
        >
          <span aria-hidden className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf text-2xl font-black text-white">
            ✓
          </span>
          <h2 className="mt-3 text-[1.0625rem] font-extrabold tracking-tight">{t.tx({ en: "Anganwadi enrolment done", hi: "आंगनवाड़ी नामांकन हुआ" })}</h2>
          <p className="tnum mt-2 inline-block rounded-lg bg-paper px-3 py-1.5 text-[0.8125rem] font-bold text-muted">AWW/047/2026/**08</p>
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

  const finish = (titleEn: string, titleHi: string, detailEn: string, detailHi: string, ref: string) => {
    useApp.getState().completeStep(jid, order, {
      detail: { en: detailEn, hi: detailHi },
    });
    setResult({ titleEn, titleHi, ref });
  };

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
          title={{ en: "Anganwadi help", hi: "आंगनवाड़ी सहायता" }}
          faqs={[
            {
              q: { en: "Centre full — am I stuck?", hi: "केंद्र पूरा — क्या मैं अटक गई?" },
              a: {
                en: "Never. Try nearby centres or get notified.",
                hi: "कभी नहीं। नज़दीकी केंद्र आज़माएँ या सूचना पाएँ।",
              },
            },
            {
              q: { en: "What does Anganwadi give?", hi: "आंगनवाड़ी क्या देती है?" },
              a: {
                en: "Supplementary nutrition, growth tracking and immunization support for your child.",
                hi: "आपके शिशु के लिए पूरक पोषण, वृद्धि ट्रैकिंग और टीकाकरण सहायता।",
              },
            },
          ]}
        />
      </header>

      <section className="rounded-2xl border border-line bg-card p-4 shadow-card">
        <ul className="space-y-3">
          {[
            { k: { en: "Child", hi: "शिशु" }, v: baby },
            { k: { en: "Mother", hi: "माता" }, v: mother },
            { k: { en: "Address", hi: "पता" }, v: "Ward 12, Satna, MP 485001" },
          ].map((r) => (
            <li key={r.k.en} className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx(r.k)}</p>
                <p className="break-words text-[0.90625rem] font-bold">{r.v}</p>
              </div>
              <span className="shrink-0 rounded-full bg-leaf/10 px-2 py-0.5 text-[0.625rem] font-bold text-leaf">
                ✓ {t.tx({ en: "from earlier steps", hi: "पिछले चरणों से" })}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-3 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.t("benefitsList")}</p>
        <ul className="mt-2 space-y-2">
          {[
            { en: "Supplementary nutrition", hi: "पूरक पोषण" },
            { en: "Growth tracking", hi: "वृद्धि ट्रैकिंग" },
            { en: "Immunization support", hi: "टीकाकरण सहायता" },
          ].map((b) => (
            <li key={b.en} className="flex items-center gap-2 text-[0.84375rem] font-bold">
              <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-leaf/10 text-[0.6875rem] text-leaf">
                ✓
              </span>
              {t.tx(b)}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-3 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.t("nearestCentre")}</p>
        <p className="mt-1 text-[0.9375rem] font-extrabold tracking-tight">{t.tx({ en: "Anganwadi 047 · Ward 12", hi: "आंगनवाड़ी 047 · वार्ड 12" })}</p>
        <div className="mt-2 flex items-start gap-1.5 rounded-xl border border-amber/40 bg-amber/10 px-3 py-2 text-[0.8125rem] font-bold text-amber">
          <span aria-hidden>⚠</span> {t.t("capacityFull")}
        </div>
      </section>

      <WhatNext jid={jid} order={order} />

      {!expanded ? (
        <div className="mt-4 space-y-2">
          {(stepCfg?.recoveries ?? []).map((rec) =>
            rec.id === "try_nearby" ? (
              <button
                key={rec.id}
                onClick={() => setExpanded(true)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-indigo/40 bg-indigo/5 px-4 py-3.5 text-left shadow-card transition-colors hover:bg-indigo/10"
              >
                <span className="text-[0.875rem] font-extrabold text-indigo">🔄 {t.tx(rec.label)}</span>
                <span aria-hidden className="text-indigo">→</span>
              </button>
            ) : (
              <button
                key={rec.id}
                onClick={() =>
                  finish(
                    "Request saved",
                    "अनुरोध सेव हुआ",
                    "Anganwadi request saved · we'll notify when slots open (mock)",
                    "आंगनवाड़ी अनुरोध सेव · स्लॉट खुलने पर सूचना (मॉक)",
                    "REQ/AWW/2026/**21"
                  )
                }
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-3.5 text-left shadow-card transition-colors hover:bg-paper"
              >
                <span className="text-[0.875rem] font-extrabold">🔔 {t.tx(rec.label)}</span>
                <span aria-hidden>→</span>
              </button>
            )
          )}
        </div>
      ) : (
        <motion.div initial={false} className="mt-4 space-y-2">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">
            {t.tx({ en: "Nearby centres with capacity", hi: "नज़दीकी केंद्र — क्षमता उपलब्ध" })}
          </p>
          {ALTERNATES.map((c) => (
            <button
              key={c.code}
              onClick={() =>
                finish(
                  c.name.en,
                  c.name.hi,
                  `Enrolled at ${c.name.en}`,
                  `${c.name.hi} में नामांकन हुआ`,
                  `AWW/${c.code}/2026/**08`
                )
              }
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-leaf/40 bg-leaf/5 px-4 py-3 text-left shadow-card transition-colors hover:bg-leaf/10"
            >
              <span>
                <span className="block text-[0.875rem] font-extrabold tracking-tight">🏠 {t.tx(c.name)}</span>
                <span className="tnum mt-0.5 block text-[0.75rem] font-bold text-muted">{c.dist}</span>
              </span>
              <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-leaf text-[0.75rem] font-black text-white">
                ✓
              </span>
            </button>
          ))}
        </motion.div>
      )}
    </div>
  );
}
