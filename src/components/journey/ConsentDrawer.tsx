"use client";

import { DOC_BY_ID } from "@/data/documents";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { useApp } from "@/store/useApp";
import { UI, useT } from "@/lib/i18n";
import Sheet from "@/components/ui/Sheet";

export default function ConsentDrawer({
  jid,
  order,
  docIds,
  onAllowed,
}: {
  jid: string;
  order: number;
  docIds: string[];
  onAllowed: () => void;
}) {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const consents = useApp((s) => s.consents);
  const manual = useApp((s) => s.manualEntry[`${jid}:${order}`]);

  const needed = docIds.filter(
    (d) => !consents.some((c) => c.docId === d && !c.revokedAt)
  );

  if (needed.length === 0 || manual) return null;

  return (
    <Sheet open onClose={onAllowed} label="DigiLocker consent">
      <h2 className="text-lg font-extrabold tracking-tight">{t.t("consentTitle")}</h2>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">{t.t("consentBody")}</p>

      <ul className="mt-4 space-y-2">
        {needed.map((id) => {
          const doc = DOC_BY_ID[id];
          if (!doc) return null;
          return (
            <li
              key={id}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-4 py-3"
            >
              <div>
                <p className="text-sm font-bold">{t.tx(doc.type)}</p>
                <p className="tnum mt-0.5 text-xs font-semibold text-muted">{doc.numberMasked}</p>
              </div>
              <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-leaf/10 text-leaf">
                ✓
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-[0.6875rem] font-semibold leading-relaxed text-muted">
        🎯 {t.t("consentPurpose")} · ⏳ {t.t("consentExpiry")} · {lang === "en" ? "Shared per-service · revoke anytime in Documents." : "प्रति-सेवा साझा · दस्तावेज़ों में कभी भी रद्द करें।"}
      </p>

      <button
        onClick={() => {
          const serviceId =
            JOURNEY_BY_ID[jid]?.steps.find((s) => s.order === order)?.serviceId ?? "";
          useApp.getState().grantConsent(serviceId, needed);
          useApp.getState().toast({
            en: "Documents linked · you'll reuse these across steps",
            hi: "दस्तावेज़ जुड़ गए · ये आगे के चरणों में दोबारा उपयोग होंगे",
          });
          onAllowed();
        }}
        className="mt-4 w-full rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card transition-colors hover:bg-ink/90"
      >
        {t.t("allowContinue")}
      </button>
      <button
        onClick={() => {
          useApp.getState().denyConsent(`${jid}:${order}`);
          useApp.getState().toast(UI.manualHint);
          onAllowed();
        }}
        className="mt-2 w-full rounded-2xl border border-line px-5 py-3 text-sm font-bold text-muted hover:bg-paper"
      >
        {t.t("deny")}
      </button>
    </Sheet>
  );
}
