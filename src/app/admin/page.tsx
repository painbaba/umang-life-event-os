"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { DOC_BY_ID } from "@/data/documents";
import { useApp } from "@/store/useApp";
import { UI, useT } from "@/lib/i18n";

const SIMULATED_LABEL = {
  en: "SIMULATED BACKEND VIEW — nothing here is real",
  hi: "सिम्युलेटेड बैकएंड व्यू — यहाँ कुछ भी असली नहीं है",
};

const BRIDGE_NODES = [
  { en: "UIDAI", hi: "UIDAI" },
  { en: "DigiLocker", hi: "डिजिलॉकर" },
  { en: "Registrar", hi: "पंजीयक" },
  { en: "MoWCD", hi: "MoWCD" },
  { en: "MoHFW", hi: "MoHFW" },
  { en: "MP WCD", hi: "मप्र महिला एवं बाल विकास" },
  { en: "MP F&CS", hi: "मप्र खाद्य एवं आपूर्ति" },
  { en: "Family dossier", hi: "पारिवारिक डोजियर" },
];

const HOP_STATUS = {
  done: {
    label: { en: "Done", hi: "पूर्ण" },
    cls: "border-leaf/30 bg-leaf/10 text-leaf",
  },
  inflight: {
    label: { en: "In-flight", hi: "चल रहा है" },
    cls: "border-indigo/30 bg-indigo/10 text-indigo",
  },
  queued: {
    label: { en: "Queued", hi: "कतार में" },
    cls: "border-line bg-paper text-muted",
  },
};

export default function AdminPage() {
  const t = useT();
  const router = useRouter();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const consents = useApp((s) => s.consents);
  const stepsState = useApp((s) => s.steps);

  useEffect(() => {
    if (!confirmingReset) return;
    const id = setTimeout(() => setConfirmingReset(false), 3000);
    return () => clearTimeout(id);
  }, [confirmingReset]);

  const npSteps = JOURNEY_BY_ID["new-parent"]?.steps ?? [];
  const doneCount = npSteps.filter((st) => {
    const s = stepsState[`new-parent:${st.order}`]?.status;
    return s === "approved" || s === "submitted" || s === "external_pending";
  }).length;
  const inflight = npSteps.some(
    (st) => stepsState[`new-parent:${st.order}`]?.status === "in_progress"
  );

  const revoked = consents.filter((c) => c.revokedAt);
  const activeCount = consents.filter((c) => !c.revokedAt).length;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-5 pb-8">
      <p data-testid="simulated-label" className="text-[0.8125rem] font-black uppercase tracking-wide text-berry">
        {t.tx(SIMULATED_LABEL)}
      </p>

      <section className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[0.9375rem] font-extrabold tracking-tight">
            {t.tx({ en: "Bridge queue · new-parent journey", hi: "ब्रिज कतार · new-parent यात्रा" })}
          </h1>
        </div>
        <ul className="mt-3 divide-y divide-line">
          {BRIDGE_NODES.slice(0, -1).map((node, i) => {
            const st =
              i < doneCount
                ? HOP_STATUS.done
                : i === doneCount && inflight
                ? HOP_STATUS.inflight
                : HOP_STATUS.queued;
            return (
              <li key={i} className="flex items-center gap-3 py-2.5">
                <span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-paper text-[0.6875rem] font-bold text-muted">
                  {i + 1}
                </span>
                <p className="min-w-0 flex-1 truncate text-[0.8125rem] font-bold tracking-tight">
                  {t.tx(node)} <span aria-hidden className="text-muted">→</span>{" "}
                  {t.tx(BRIDGE_NODES[i + 1])}
                </p>
                <span className="tnum hidden shrink-0 text-[0.6875rem] font-bold text-muted sm:block">
                  142 ms · {t.tx({ en: "3 verified docs", hi: "3 सत्यापित दस्तावेज़" })}
                </span>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-bold ${st.cls}`}
                >
                  {t.tx(st.label)}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-[0.6875rem] font-semibold text-muted">
          {t.tx({ en: "Latency numbers are simulated.", hi: "लेटेंसी संख्याएँ सिम्युलेटेड हैं।" })}
        </p>
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[0.9375rem] font-extrabold tracking-tight">
            {t.tx({ en: "Consent revocation log", hi: "सहमति वापसी लॉग" })}
          </h2>
          <span className="shrink-0 rounded-full border border-leaf/30 bg-leaf/10 px-2.5 py-0.5 text-[0.6875rem] font-bold text-leaf">
            {t.tx({
              en: `${activeCount} active consent${activeCount === 1 ? "" : "s"}`,
              hi: `${activeCount} सक्रिय सहमति`,
            })}
          </span>
        </div>
        {revoked.length === 0 ? (
          <p className="mt-3 rounded-xl border border-line bg-paper px-4 py-3 text-[0.8125rem] font-semibold leading-relaxed text-muted">
            {t.tx({
              en: "No revocations yet — revoke a document in Documents to see the log here.",
              hi: "अभी कोई वापसी नहीं — यहाँ लॉग देखने के लिए दस्तावेज़ों में कोई दस्तावेज़ वापस लें।",
            })}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {revoked.map((c, i) => (
              <li key={`${c.docId}:${c.serviceId}:${i}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                <span aria-hidden>🚫</span>
                <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-bold tracking-tight">
                  {t.tx(DOC_BY_ID[c.docId]?.type ?? { en: c.docId, hi: c.docId })}
                </span>
                <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-[0.6875rem] font-bold text-muted">
                  {c.serviceId}
                </span>
                <span className="tnum text-[0.6875rem] font-semibold text-muted" suppressHydrationWarning>
                  {new Date(c.revokedAt!).toLocaleString(t.lang === "hi" ? "hi-IN" : "en-IN")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-4 rounded-2xl border border-berry/40 bg-card p-4 shadow-card">
        <p className="eyebrow text-berry">⚠️ {t.tx({ en: "Danger zone", hi: "सावधानी क्षेत्र" })}</p>
        <button
          onClick={() => {
            if (!confirmingReset) {
              setConfirmingReset(true);
              return;
            }
            setConfirmingReset(false);
            useApp.getState().resetAll();
            useApp.getState().toast(UI.resetToast);
            router.replace("/login");
          }}
          className={`mt-2 w-full rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
            confirmingReset
              ? "border-berry bg-berry text-white hover:bg-berry/90"
              : "border-berry/50 text-berry hover:bg-berry/5"
          }`}
        >
          {confirmingReset
            ? t.tx({ en: "Tap again to confirm reset", hi: "रीसेट की पुष्टि के लिए फिर टैप करें" })
            : `♻️ ${t.t("reset")}`}
        </button>
      </section>

      <div className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="text-[0.75rem] font-semibold leading-relaxed text-muted">{t.t("adminStub")}</p>
      </div>
    </div>
  );
}
