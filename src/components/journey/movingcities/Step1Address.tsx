"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import PrefillField, { PrefillNote } from "@/components/ui/PrefillField";
import ProcessingButton, { ReuseDocChip } from "@/components/ui/ProcessingButton";
import DeptChip from "@/components/ui/DeptChip";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

const L = {
  requestSubmitted: { en: "Request submitted", hi: "अनुरोध जमा हो गया" },
  updateNote: { en: "Updates in ~30 days (mock)", hi: "~30 दिनों में अपडेट (मॉक)" },
  oldAddress: { en: "Old address (on record)", hi: "पुराना पता (रिकॉर्ड पर)" },
  newSection: { en: "New address", hi: "नया पता" },
  newCity: { en: "New city", hi: "नया शहर" },
  newLine1: { en: "New address line", hi: "नई पता पंक्ति" },
  newPincode: { en: "New pincode", hi: "नया पिनकोड" },
  feeLabel: { en: "Fee", hi: "शुल्क" },
  feeRow: { en: "₹50 · charged on approval (mock)", hi: "₹50 · स्वीकृति पर लगेगा (मॉक)" },
  addressProof: { en: "Address proof", hi: "पते का प्रमाण" },
};

export default function Step1Address({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  
  const [submitted, setSubmitted] = useState(false);
  const formKey = `${jid}:1`;
  const consents = useApp((s) => s.consents);
  const manual = useApp((s) => s.manualEntry[formKey]);
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const seed = useApp((s) => s.snapSeed);
  const [snap] = useState(() =>
    seed && seed.jid === jid
      ? {
          address: seed.entities.new_address,
          city: seed.entities.district,
          pin: seed.entities.pincode,
        }
      : null
  );
  useEffect(() => {
    useApp.getState().clearSnapSeed();
  }, []);

  const granted = consents.some((c) => c.docId === "d_aadhaar");
  const stepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order);
  const svc = SERVICE_BY_ID[stepCfg?.serviceId ?? ""];
  const done = status === "approved" || status === "external_pending";
  const nextStepCfg = JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order + 1);
  const nextSvc = nextStepCfg ? SERVICE_BY_ID[nextStepCfg.serviceId] : undefined;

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
            {t.t("refId")}: UIDAI/ADR/2026/**19
          </p>
          <p className="mt-2 text-[0.78125rem] font-semibold text-muted">{t.tx(L.updateNote)}</p>
        </motion.div>
        <button
          onClick={() => router.push(`/journey/${jid}/step/2`)}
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
          title={{ en: "Aadhaar address help", hi: "आधार पता सहायता" }}
          faqs={[
            {
              q: { en: "Is my Aadhaar really updated?", hi: "क्या मेरा आधार असल में अपडेट होगा?" },
              a: {
                en: "This demo simulates the UIDAI flow — no real request is filed.",
                hi: "यह डेमो UIDAI प्रक्रिया का अनुकरण करता है — कोई असली अनुरोध नहीं जाता।",
              },
            },
            {
              q: { en: "Why is there a ₹50 fee?", hi: "₹50 शुल्क क्यों?" },
              a: {
                en: "UIDAI charges ₹50 for an address update — here it is mock and charged only on approval.",
                hi: "UIDAI पता अपडेट हेतु ₹50 लेता है — यहाँ मॉक है, राशि स्वीकृति पर ही लगती है।",
              },
            },
            {
              q: { en: "How long does it take?", hi: "इसमें कितना समय लगता है?" },
              a: {
                en: "UIDAI typically updates the address in about 30 days.",
                hi: "UIDAI आमतौर पर लगभग 30 दिनों में पता अपडेट करता है।",
              },
            },
          ]}
        />
      </header>

      {granted && !manual && <PrefillNote />}

      <div className="rounded-xl border border-line bg-paper px-4 py-3">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx(L.oldAddress)}</p>
        <p className="mt-0.5 text-[0.9375rem] font-bold">Ward 12, Satna, MP 485001</p>
      </div>

      <p className="mt-4 mb-2 text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx(L.newSection)}</p>
      <div className="space-y-3">
        <PrefillField id="newCity" formKey={formKey} label={L.newCity} initial={snap?.city ?? (granted && !manual ? "Bhopal" : "")} />
        {manual && <p className="-mt-2 text-[0.6875rem] font-semibold text-muted">{t.t("manualHint")}</p>}
        <PrefillField id="newLine1" formKey={formKey} label={L.newLine1} initial={snap?.address ?? (granted && !manual ? "HIG-24, Arera Colony" : "")} />
        {manual && <p className="-mt-2 text-[0.6875rem] font-semibold text-muted">{t.t("manualHint")}</p>}
        <PrefillField id="newPincode" formKey={formKey} label={L.newPincode} initial={snap?.pin ?? (granted && !manual ? "462016" : "")} />
        {manual && <p className="-mt-2 text-[0.6875rem] font-semibold text-muted">{t.t("manualHint")}</p>}
      </div>

      {granted && !manual && (
        <div className="mt-4">
          <p className="mb-2 text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.t("usingDoc")}</p>
          <div className="flex flex-wrap gap-2">
            <ReuseDocChip docLabel="Aadhaar XXXX XXXX 4321" />
            <ReuseDocChip docLabel={t.tx(L.addressProof)} />
          </div>
        </div>
      )}

      <div className="tnum mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-4 py-3">
        <span className="text-[0.8125rem] font-extrabold">💵 {t.tx(L.feeLabel)}</span>
        <span className="text-[0.8125rem] font-bold text-muted">{t.tx(L.feeRow)}</span>
      </div>

      <WhatNext jid={jid} order={order} />

      <div className="mt-5">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() => {
            useApp.getState().completeStep(jid, order, {
              usedDocIds: granted ? ["d_aadhaar", "d_address"] : [],
              detail: {
                en: "Aadhaar address update requested · UIDAI/ADR/2026/**19",
                hi: "आधार पता अपडेट अनुरोधित · UIDAI/ADR/2026/**19",
              },
            });
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
