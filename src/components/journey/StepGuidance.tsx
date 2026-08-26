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
  const heading = t.tx({
    en: "What happens after you submit",
    hi: "जमा करने के बाद क्या होगा",
  });

  return (
    <section
      aria-label={heading}
      className="mb-4 rounded-xl border border-dashed border-line bg-paper px-4 py-3"
    >
      <p className="eyebrow break-words text-muted">{heading}</p>
      <ol className="mt-2 space-y-1.5 text-[0.78125rem] font-semibold leading-relaxed text-ink">
        <li className="flex min-w-0 gap-2">
          <span aria-hidden className="shrink-0 text-indigo">
            1
          </span>
          <span className="min-w-0 break-words">
            {t.tx({
              en: `${dept.short.en} gets your form and checks it${
                svc.slaDays
                  ? `. This usually takes ${svc.slaDays} days, and you do not have to do anything while you wait`
                  : ". This is usually done straight away"
              }.`,
              hi: `${dept.short.hi} को आपका फ़ॉर्म मिलेगा और वे उसे जाँचेंगे।${
                svc.slaDays
                  ? ` इसमें आमतौर पर ${svc.slaDays} दिन लगते हैं, और इस बीच आपको कुछ नहीं करना है।`
                  : " यह आमतौर पर तुरंत हो जाता है।"
              }`,
            })}
          </span>
        </li>
        {outDoc && (
          <li className="flex min-w-0 gap-2">
            <span aria-hidden className="shrink-0 text-indigo">
              2
            </span>
            <span className="min-w-0 break-words">
              {t.tx({
                en: `You get your ${outDoc.type.en}. We save it for you, so later steps use it without asking again.`,
                hi: `आपको आपका ${outDoc.type.hi} मिलेगा। हम उसे सहेज लेंगे, ताकि आगे के चरणों में वह दोबारा न माँगा जाए।`,
              })}
            </span>
          </li>
        )}
        <li className="flex min-w-0 gap-2">
          <span aria-hidden className="shrink-0 text-indigo">
            {outDoc ? "3" : "2"}
          </span>
          <span className="min-w-0 break-words">
            {t.tx({
              en: "You can check the status here any time. If this step has a fee, the exact amount is shown on this page before you pay.",
              hi: "आप स्थिति यहाँ कभी भी देख सकते हैं। अगर इस चरण में कोई शुल्क है, तो भुगतान से पहले उसकी पूरी रकम इसी पन्ने पर दिखेगी।",
            })}
          </span>
        </li>
      </ol>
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
    <div className="mt-4 min-w-0 rounded-xl border border-indigo/30 bg-indigo/5 px-4 py-3">
      <p className="eyebrow text-indigo">{t.tx({ en: "Up next", hi: "आगे यह करना है" })}</p>
      <p className="mt-1 break-words text-[0.8125rem] font-bold text-ink">
        {t.tx(svc.name)}{" "}
        <span className="tnum font-semibold text-muted">· {t.tfmt("estMin", { min: svc.estMin })}</span>
      </p>
      <p className="mt-0.5 break-words text-[0.71875rem] font-semibold text-muted">
        {t.tx({
          en: `Tap Continue above. ${dept.short.en} opens next and your details carry over, so you do not type anything twice.`,
          hi: `ऊपर आगे बढ़ें दबाएँ। अगला ${dept.short.hi} खुलेगा और आपकी जानकारी साथ चली जाएगी, इसलिए कुछ भी दोबारा नहीं लिखना पड़ेगा।`,
        })}
      </p>
    </div>
  );
}
