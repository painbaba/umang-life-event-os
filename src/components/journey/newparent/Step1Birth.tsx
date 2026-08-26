"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { DEPT_BY_ID } from "@/data/departments";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import PrefillField, { PrefillNote } from "@/components/ui/PrefillField";
import ProcessingButton, { ReuseDocChip } from "@/components/ui/ProcessingButton";
import DeptChip from "@/components/ui/DeptChip";
import ConsentDrawer from "@/components/journey/ConsentDrawer";
import { HelpButton } from "@/components/journey/HelpSheet";
import { WhatNext, UpNext } from "@/components/journey/StepGuidance";

export default function Step1Birth({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const router = useRouter();
  
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [twins, setTwins] = useState(false);
  const formKey = `${jid}:1`;
  const forms = useApp((s) => s.forms);
  const consents = useApp((s) => s.consents);
  const manual = useApp((s) => s.manualEntry[formKey]);
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const babyName = useApp((s) => s.babyName);
  const citizenName = useApp((s) => s.citizenName);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const seed = useApp((s) => s.snapSeed);
  const [snap] = useState(() =>
    seed && seed.jid === jid
      ? {
          mother: seed.entities.mother_name,
          father: seed.entities.father_name,
          dob: seed.entities.baby_dob,
          hosp: seed.entities.hospital_reg,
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
          className="stamp-seal rounded-2xl border border-line bg-card p-5 text-center shadow-card"
        >
          <div
            aria-hidden
            className="mx-auto grid h-16 w-16 place-items-center rounded-full border-4 border-marigold/60 text-lg font-black text-marigold"
          >
            MP
          </div>
          <p className="eyebrow mt-3 text-muted">{t.tx({ en: "Certificate of Birth", hi: "जन्म प्रमाणपत्र" })}</p>
          <h2 className="mt-1 break-words text-[1.625rem] font-extrabold leading-tight tracking-tight">
            {babyName || forms[formKey]?.baby || "Aarav"}
          </h2>
          <p className="tnum mt-2 text-[0.8125rem] font-bold text-muted">
            {t.tx({ en: "DOB", hi: "जन्म तिथि" })} 12 Aug 2026 · {t.tx({ en: "Reg", hi: "पंजीयन" })}{" "}
            MP/SATNA/2026/0812/0447
          </p>
          <p className="mt-1 text-[0.75rem] font-semibold text-muted">
            {t.tx(DEPT_BY_ID["d_registrar"].name)}
          </p>
          <p className="mt-3 text-[0.625rem] font-bold uppercase tracking-widest text-muted">
            {t.t("mockNote")}
          </p>
        </motion.div>

        <div className="mt-4 space-y-2">
          {!saved ? (
            <button
              onClick={() => {
                setSaved(true);
                useApp.getState().toast({
                  en: "Saved · will be reusable in later steps",
                  hi: "सेव हुआ · आगे के चरणों में दोबारा उपयोग होगा",
                });
              }}
              className="w-full rounded-2xl border border-line bg-card px-5 py-3 text-[0.875rem] font-bold text-ink shadow-card transition-colors hover:bg-paper"
            >
              📥 {t.t("saveToDigiLocker")}
            </button>
          ) : (
            <button
              disabled
              className="w-full rounded-2xl border border-leaf/40 bg-leaf/10 px-5 py-3 text-[0.875rem] font-bold text-leaf"
            >
              ✓ Saved
            </button>
          )}
          <button
            onClick={() => router.push(`/journey/${jid}/step/2`)}
            className="w-full rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card"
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
        </div>
        <p className="mt-3 px-1 text-center text-[0.6875rem] font-semibold leading-relaxed text-muted">
          {t.t("neverPhotograph")}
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
          title={{ en: "Birth registration help", hi: "जन्म पंजीकरण सहायता" }}
          faqs={[
            {
              q: { en: "Is this a real certificate?", hi: "क्या यह असली प्रमाणपत्र है?" },
              a: {
                en: "No — this demo simulates the Registrar's flow with mock data. No real certificate is issued.",
                hi: "नहीं — यह डेमो पंजीयक की प्रक्रिया मॉक डेटा से दिखाता है। कोई असली प्रमाणपत्र जारी नहीं होता।",
              },
            },
            {
              q: { en: "What if details are wrong?", hi: "अगर जानकारी गलत हो तो?" },
              a: {
                en: "Tap any filled field to edit it before you submit.",
                hi: "जमा करने से पहले किसी भी भरे हुए खाने पर टैप करके बदलें।",
              },
            },
            {
              q: { en: "Why DigiLocker?", hi: "डिजिलॉकर क्यों?" },
              a: {
                en: "Documents are pulled once and reused in every later step — you never photograph them again.",
                hi: "दस्तावेज़ एक बार लिए जाते हैं और हर अगले चरण में दोबारा चलते हैं — फोटो फिर कभी नहीं लेनी पड़ती।",
              },
            },
          ]}
        />
      </header>

      {granted && !manual && <PrefillNote />}

      <div className="rounded-xl border border-leaf/40 bg-leaf/10 px-3 py-2 text-[0.8125rem] font-bold text-leaf">
        ✓ {t.t("hospitalMatch")}
      </div>

      <div className="mt-4 space-y-3">
        <PrefillField id="mother" formKey={formKey} label={{ en: "Mother's name", hi: "माता का नाम" }} initial={snap?.mother ?? (granted && !manual ? citizenName : "")} />
        {manual && <p className="-mt-2 text-[0.6875rem] font-semibold text-muted">{t.t("manualHint")}</p>}
        <PrefillField id="father" formKey={formKey} label={{ en: "Father's name", hi: "पिता का नाम" }} initial={snap?.father ?? (granted && !manual ? "Rohan Sharma" : "")} />
        {manual && <p className="-mt-2 text-[0.6875rem] font-semibold text-muted">{t.t("manualHint")}</p>}
        <PrefillField id="baby" formKey={formKey} label={{ en: "Baby's name", hi: "शिशु का नाम" }} initial={granted && !manual ? "Aarav" : ""} />
        {manual && <p className="-mt-2 text-[0.6875rem] font-semibold text-muted">{t.t("manualHint")}</p>}
        <button
          type="button"
          role="checkbox"
          aria-checked={twins}
          data-testid="twins-toggle"
          onClick={() => setTwins((v) => !v)}
          className="flex w-full items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 text-left transition-colors hover:bg-paper"
        >
          <span
            aria-hidden
            className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border text-[0.75rem] font-black transition-colors duration-150 ${
              twins ? "border-leaf bg-leaf text-white" : "border-line bg-paper text-transparent"
            }`}
          >
            ✓
          </span>
          <span className="text-[0.84375rem] font-bold">
            {t.tx({ en: "Twins? Register both", hi: "युगल? दोनों दर्ज करें" })}
          </span>
        </button>
        {twins && (
          <>
            <PrefillField id="babyB" formKey={formKey} label={{ en: "Baby B's name", hi: "बेबी B का नाम" }} initial="Aarav · B" />
            <p className="-mt-1 px-1 text-[0.6875rem] font-semibold leading-relaxed text-muted">
              {t.tx({
                en: "One certificate each — both use the same hospital record. The second takes 2 extra taps at Step 1 only.",
                hi: "हर एक का अलग प्रमाणपत्र — दोनों एक ही अस्पताल रिकॉर्ड से। दूसरे हेतु केवल चरण 1 में 2 अतिरिक्त टैप।",
              })}
            </p>
          </>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line bg-paper px-4 py-3">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx({ en: "Date of birth", hi: "जन्म तिथि" })}</p>
          <p className="tnum mt-0.5 text-[0.9375rem] font-bold">{snap?.dob ?? "12 Aug 2026"}</p>
        </div>
        <div className="rounded-xl border border-line bg-paper px-4 py-3">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx({ en: "Place of birth", hi: "जन्म स्थान" })}</p>
          <p className="mt-0.5 text-[0.9375rem] font-bold">{snap?.hosp ?? t.tx({ en: "District Hospital Satna", hi: "ज़िला अस्पताल सतना" })}</p>
        </div>
      </div>

      {granted && !manual && (
        <div className="mt-4">
          <p className="mb-2 text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.t("usingDoc")}</p>
          <div className="flex flex-wrap gap-2">
            <ReuseDocChip docLabel="Aadhaar XXXX XXXX 4321" />
            <ReuseDocChip docLabel={t.tx({ en: "Address proof", hi: "पते का प्रमाण" })} />
            <ReuseDocChip docLabel={t.tx({ en: "Bank passbook", hi: "बैंक पासबुक" })} />
          </div>
        </div>
      )}

      <WhatNext jid={jid} order={order} />

      <div className="mt-5">
        <ProcessingButton
          label={t.t("submit")}
          onDone={() => {
            useApp.getState().setBabyName(forms[formKey]?.baby || "Aarav");
            useApp.getState().completeStep(jid, order, {
              usedDocIds: granted && !manual ? ["d_aadhaar", "d_address", "d_bank"] : [],
              detail: {
                en: "Birth Certificate issued · MP/SATNA/2026/0812/0447",
                hi: "जन्म प्रमाणपत्र जारी · MP/SATNA/2026/0812/0447",
              },
            });
            const babyB = twins ? (forms[formKey]?.babyB ?? "Aarav · B").trim() : "";
            if (babyB) {
              useApp.getState().pushEvent({
                kind: "info",
                title: {
                  en: `Twin registered · ${babyB} — second certificate queued at Registrar`,
                  hi: `युगल दर्ज · ${babyB} — दूसरा प्रमाणपत्र पंजीयक पर`,
                },
              });
            }
            setSubmitted(true);
          }}
        />
      </div>
    </div>
  );
}
