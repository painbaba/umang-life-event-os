"use client";

import { useState } from "react";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { TimelineItem } from "@/data/types";
import ExplainStatus from "@/components/journey/ExplainStatus";

type Filter = "all" | "pending" | "done";

const JOURNEY_CHIP: Record<string, { icon: string; en: string; hi: string }> = {
  "new-parent": { icon: "👶", en: "New parent", hi: "नए अभिभावक" },
  "job-loss": { icon: "💼", en: "Job loss", hi: "नौकरी-संकट" },
};

const DOT: Record<TimelineItem["kind"], string> = {
  info: "bg-indigo",
  success: "bg-leaf",
  pending: "bg-amber",
};

const KIND_LABEL: Record<TimelineItem["kind"], { en: string; hi: string }> = {
  info: { en: "Info update", hi: "जानकारी अपडेट" },
  success: { en: "Done", hi: "पूर्ण" },
  pending: { en: "Pending", hi: "लंबित" },
};

export default function StatusPage() {
  const t = useT();
  const lang = t.lang;
  const events = useApp((s) => s.events);
  const [filter, setFilter] = useState<Filter>("all");

  const items = events.filter((e) =>
    filter === "all" ? true : filter === "pending" ? e.kind === "pending" : e.kind === "success"
  );

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: t.t("filterAll") },
    { id: "pending", label: t.t("filterPending") },
    { id: "done", label: t.t("filterDone") },
  ];

  return (
    <div className="px-4 pt-5 pb-8">
      <h1 className="text-[1.5rem] font-extrabold leading-tight tracking-tight">{t.t("statusTitle")}</h1>

      <div
        role="group"
        aria-label={t.t("statusTitle")}
        className="mt-4 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-card p-1 shadow-card"
      >
        {filters.map((f) => (
          <button
            key={f.id}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-xl px-3 py-2 text-[0.8125rem] font-bold transition-colors ${
              filter === f.id ? "bg-ink text-white" : "text-muted hover:bg-paper"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-card p-8 text-center shadow-card">
          <p aria-hidden className="text-3xl">📭</p>
          <p className="mt-2 text-sm font-semibold text-muted">{t.t("emptyTimeline")}</p>
        </div>
      ) : (
        <ul className="relative mt-6 ml-1.5 space-y-3 border-l-2 border-dashed border-line pb-2 pl-5">
          {items.map((e) => {
            const j = e.journeyId ? JOURNEY_BY_ID[e.journeyId] : null;
            const chip = e.journeyId ? JOURNEY_CHIP[e.journeyId] : null;
            return (
              <li key={e.id} className="relative">
                <span
                  aria-hidden
                  className={`absolute -left-[27px] top-4 h-3 w-3 rounded-full ring-4 ring-paper ${DOT[e.kind]}`}
                />
                <article className="rounded-2xl border border-line bg-card p-4 shadow-card">
                  <span className="sr-only">{t.tx(KIND_LABEL[e.kind])}</span>
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 text-[0.84375rem] font-semibold leading-snug">{t.tx(e.title)}</p>
                    {chip && j && (
                      <span className="shrink-0 whitespace-nowrap rounded-full border border-line bg-paper px-2 py-0.5 text-[0.625rem] font-bold text-muted">
                        {chip.icon} {lang === "hi" ? chip.hi : chip.en}
                      </span>
                    )}
                  </div>
                  <p className="tnum mt-1.5 text-[0.6875rem] font-medium text-muted">
                    {new Date(e.at).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  {typeof e.reminderDays === "number" && (
                    <span className="tnum mt-2 inline-block rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 text-[0.625rem] font-bold text-amber">
                      📅 {t.t("reminderChip")}
                    </span>
                  )}
                  {(e.kind === "pending" || (e.kind as string) === "submitted") && (
                    <div className="mt-2">
                      <ExplainStatus
                        status={e.kind === "pending" ? "external_pending" : "submitted"}
                        deptShort="the department"
                        slaDays={7}
                        serviceEn={e.title.en.slice(0, 60)}
                        lang={lang}
                      />
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
