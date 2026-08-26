"use client";

import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { DEPT_BY_ID } from "@/data/departments";
import { DOC_BY_ID } from "@/data/documents";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

export function WhatNext({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const journey = JOURNEY_BY_ID[jid];
  const step = journey?.steps.find((st) => st.order === order);
  if (!journey || !step || !SERVICE_BY_ID[step.serviceId]) return null;
  if (status !== "not_started" && status !== "in_progress" && status !== "action_needed")
    return null;

  const svc = SERVICE_BY_ID[step.serviceId];
  const dept = DEPT_BY_ID[svc.deptId];
  const outDoc = step.producesDocId ? DOC_BY_ID[step.producesDocId] : undefined;

  return (
    <section
      aria-label={t.tx({ en: "What happens after you submit", hi: "जमा करने के बाद क्या होगा" })}
      className="mb-4 rounded-xl border border-dashed border-line bg-paper px-4 py-3"
    >
      <p className="eyebrow text-muted">
        {t.tx({ en: "What happens after you submit", hi: "जमा करने के बाद क्या होगा" })}
      </p>
      <ul className="mt-2 space-y-1.5 text-[12.5px] font-semibold leading-relaxed text-ink">
        <li className="flex gap-2">
          <span aria-hidden className="text-indigo">1→</span>
          {t.tx({
            en: `${dept.short.en} receives it and verifies${svc.slaDays ? ` — typically ${svc.slaDays} days, no action needed from you` : " — usually instant"}.`,
            hi: `${dept.short.hi} इसे मिलेगा और जाँच करेगा${svc.slaDays ? ` — आमतौर पर ${svc.slaDays} दिन, आपको कुछ नहीं करना` : " — आमतौर पर तुरंत"}।`,
          })}
        </li>
        {outDoc && (
          <li className="flex gap-2">
            <span aria-hidden className="text-indigo">2→</span>
            {t.tx({
              en: `You'll get: ${outDoc.type.en} — saved to Documents, reused in later steps.`,
              hi: `आपको मिलेगा: ${outDoc.type.hi} — दस्तावेज़ों में सेव, आगे के चरणों में उपयोग।`,
            })}
          </li>
        )}
        <li className="flex gap-2">
          <span aria-hidden className="text-indigo">{outDoc ? "3→" : "2→"}</span>
          {t.tx({
            en: "Status updates on this page and in Timeline. If it pends, we explain why and set a reminder.",
            hi: "स्थिति यहाँ और टाइमलाइन में अपडेट होगी। लंबित होने पर हम कारण बताएँगे और रिमाइंडर लगाएँगे।",
          })}
        </li>
      </ul>
    </section>
  );
}

export function UpNext({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const steps = useApp((s) => s.steps);
  const journey = JOURNEY_BY_ID[jid];
  if (!journey) return null;
  const entry = steps[`${jid}:${order}`]?.status;
  if (entry !== "approved" && entry !== "submitted" && entry !== "external_pending") return null;

  const next = journey.steps.find((st) => st.order === order + 1);
  if (!next) return null;
  const svc = SERVICE_BY_ID[next.serviceId];
  if (!svc) return null;
  const dept = DEPT_BY_ID[svc.deptId];

  return (
    <div className="mt-4 rounded-xl border border-indigo/30 bg-indigo/5 px-4 py-3">
      <p className="eyebrow text-indigo">{t.tx({ en: "Up next", hi: "आगे अगला" })}</p>
      <p className="mt-1 text-[13px] font-bold text-ink">
        {t.tx(svc.name)}{" "}
        <span className="tnum font-semibold text-muted">· {t.tfmt("estMin", { min: svc.estMin })}</span>
      </p>
      <p className="mt-0.5 text-[11.5px] font-semibold text-muted">
        {t.tx({
          en: `Tap Continue above — ${dept.short.en} opens and your details travel with you. Nothing gets retyped.`,
          hi: `ऊपर आगे बढ़ें दबाएँ — ${dept.short.hi} खुलेगा और आपकी जानकारी साथ चलेगी। कुछ दोबारा नहीं भरना।`,
        })}
      </p>
    </div>
  );
}
