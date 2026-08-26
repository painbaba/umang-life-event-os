"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { DEPT_BY_ID } from "@/data/departments";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import StatusPill from "@/components/ui/StatusPill";
import DeptChip from "@/components/ui/DeptChip";
import { HelpButton } from "@/components/journey/HelpSheet";

export default function JourneyMap({
  jid,
  onSelect,
  activeOrder,
  inlineMode,
}: {
  jid: string;
  onSelect?: (order: number) => void;
  activeOrder?: number;
  inlineMode?: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const stepsState = useApp((s) => s.steps);
  const consents = useApp((s) => s.consents);
  const toast = useApp((s) => s.toast);
  const docsCount = useApp((s) => s.docs.length);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const [confirmingNewRun, setConfirmingNewRun] = useState(false);

  useEffect(() => {
    if (!confirmingNewRun) return;
    const id = setTimeout(() => setConfirmingNewRun(false), 3000);
    return () => clearTimeout(id);
  }, [confirmingNewRun]);

  const journey = JOURNEY_BY_ID[jid];
  if (!journey) return null;

  const pulledDocs = new Set(consents.map((c) => c.docId)).size;
  const total = journey.steps.length;
  const doneCount = journey.steps.filter((st) => {
    const s = stepsState[`${jid}:${st.order}`]?.status;
    return s === "approved" || s === "submitted" || s === "external_pending";
  }).length;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-5">
      {docsCount === 0 && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-marigold/50 bg-marigold/10 p-3.5 shadow-card">
          <p className="min-w-0 text-[0.75rem] font-semibold leading-snug text-ink">
            {t.tx({
              en: "💡 Tip: pull your documents once — forms pre-fill themselves.",
              hi: "💡 सुझाव: दस्तावेज़ एक बार खींचें — फ़ॉर्म अपने आप भरेंगे।",
            })}
          </p>
          <button
            type="button"
            data-testid="map-dl-tip"
            onClick={() => router.push("/digilocker-setup")}
            className="shrink-0 rounded-xl bg-leaf px-3 py-1.5 text-[0.6875rem] font-bold text-white transition-opacity duration-150 hover:opacity-90"
          >
            {t.tx({ en: "Set up →", hi: "सेट करें →" })}
          </button>
        </div>
      )}
      <header className="rounded-2xl border border-line bg-card p-5 shadow-card">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="eyebrow text-marigold">{journey.icon} {t.tx(journey.subtitle)}</p>
            <h1 className="mt-1 text-balance text-[1.375rem] font-extrabold leading-tight tracking-tight">
              {t.tx(journey.planTitle)}
            </h1>
          </div>
          <HelpButton
            title={{
              en: "About this plan",
              hi: "इस योजना के बारे में",
            }}
            faqs={[
              {
                q: { en: "Why these 5 steps?", hi: "ये 5 चरण क्यों?" },
                a: {
                  en: "After a birth, these registrations unlock money, health care and food rights. We chain the real order for you.",
                  hi: "जन्म के बाद ये पंजीकरण पैसा, स्वास्थ्य और खाद्य अधिकार खोलते हैं। हमने सही क्रम जोड़ दिया है।",
                },
              },
              {
                q: { en: "Will I retype anything?", hi: "क्या मुझे दोबारा भरना पड़ेगा?" },
                a: {
                  en: "No. Documents come from your DigiLocker once, then travel between departments.",
                  hi: "नहीं। दस्तावेज़ एक बार डिजिलॉकर से आते हैं, फिर विभागों के बीच साथ चलते हैं।",
                },
              },
              {
                q: { en: "Is this official?", hi: "क्या यह आधिकारिक है?" },
                a: {
                  en: "This is a concept demo with mock data — no real applications are filed.",
                  hi: "यह मॉक डेटा वाला कॉन्सेप्ट डेमो है — कोई असली आवेदन नहीं होता।",
                },
              },
            ]}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.78125rem] font-bold text-muted">
          <span className="tnum">{t.tfmt("mapMinutes", { min: journey.totalMin })}</span>
          <span aria-hidden className="text-line">•</span>
          <span>{t.tfmt("mapDocsPulled", { n: Math.max(pulledDocs, 0) })}</span>
        </div>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-paper" role="progressbar"
          aria-valuenow={Math.round((doneCount / total) * 100)} aria-valuemin={0} aria-valuemax={100}>
          <motion.div
            className="h-full w-full origin-left rounded-full bg-marigold"
            initial={false}
            animate={{ scaleX: doneCount / total }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          />
        </div>
      </header>

      <ol className="relative mt-6 space-y-4 pb-6">
        <span
          aria-hidden
          className="absolute bottom-8 left-[27px] top-8 w-0.5 rounded bg-line"
        />
        <span
          aria-hidden
          className="absolute bottom-8 left-[27px] top-8 w-0.5 overflow-hidden rounded"
        >
          <motion.span
            className="block h-full w-full origin-top rounded bg-marigold"
            initial={false}
            animate={{ scaleY: doneCount / Math.max(total - 1, 1) }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          />
        </span>

        {journey.steps.map((st, index) => {
          const svc = SERVICE_BY_ID[st.serviceId];
          const dept = DEPT_BY_ID[svc.deptId];
          const entry = stepsState[`${jid}:${st.order}`] ?? { status: "locked" as const };
          const done =
            entry.status === "approved" ||
            entry.status === "submitted" ||
            entry.status === "external_pending";
          const central = dept.level === "central";

          return (
            <motion.li
              key={st.order}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.16,
                delay: reduceMotion ? 0 : Math.min(index, 3) * 0.04,
                ease: "easeOut",
              }}
              className="relative flex items-stretch gap-4"
            >
              <motion.button
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.12, ease: "easeOut" }}
                onClick={() =>
                  entry.status === "locked"
                    ? toast({
                        en: "Finish the previous step first",
                        hi: "पहले पिछला चरण पूरा करें",
                      })
                    : inlineMode && onSelect
                    ? onSelect(st.order)
                    : router.push(`/journey/${jid}/step/${st.order}`)
                }
                className={`group flex w-full items-center gap-4 rounded-2xl border p-3 text-left shadow-card transition-colors ${
                  entry.status === "locked"
                    ? "border-line bg-card/60"
                    : "border-line bg-card hover:border-indigo/40"
                } ${activeOrder === st.order ? "ring-2 ring-indigo" : ""}`}
                aria-label={`${svc.name[t.lang]} — ${entry.status}`}
              >
                <span
                  aria-hidden
                  className={`relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 text-lg ${
                    central ? "border-indigo/50 bg-indigo/5" : "border-leaf/50 bg-leaf/5"
                  } ${entry.status === "locked" ? "opacity-50 grayscale" : ""}`}
                >
                  {done ? (
                    <span className={`grid h-full w-full place-items-center rounded-lg text-white ${central ? "bg-indigo" : "bg-leaf"}`}>
                      ✓
                    </span>
                  ) : (
                    st.order
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.875rem] font-extrabold tracking-tight">
                    {t.tx(svc.name)}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-2">
                    <DeptChip deptId={svc.deptId} />
                    <span className="tnum text-[0.6875rem] font-bold text-muted">
                      {t.tfmt("estMin", { min: svc.estMin })}
                    </span>
                  </span>
                  <span className="mt-1.5 block">
                    <StatusPill status={entry.status} />
                  </span>
                </span>
              </motion.button>
            </motion.li>
          );
        })}
      </ol>

      {total > 0 && doneCount === total && (
        <div className="flex justify-center pb-6">
          <button
            type="button"
            data-testid="new-run-btn"
            onClick={() => {
              if (!confirmingNewRun) {
                setConfirmingNewRun(true);
                return;
              }
              setConfirmingNewRun(false);
              useApp.getState().resetJourney(jid);
              toast({
                en: "New run started — your baby's past records stay in Documents & Timeline.",
                hi: "नई रन शुरू — पुराने रिकॉर्ड दस्तावेज़ व टाइमलाइन में सुरक्षित।",
              });
            }}
            className={`rounded-xl border px-4 py-2 text-xs font-bold transition-colors duration-150 ${
              confirmingNewRun
                ? "border-berry bg-berry text-white hover:bg-berry/90"
                : "border-line bg-card text-muted hover:bg-paper"
            }`}
          >
            {confirmingNewRun
              ? t.tx({ en: "Tap again to confirm", hi: "पुष्टि के लिए फिर टैप करें" })
              : t.tx({ en: "＋ Start a new run", hi: "＋ नई रन शुरू करें" })}
          </button>
        </div>
      )}
    </div>
  );
}
