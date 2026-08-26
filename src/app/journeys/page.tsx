"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import { JOURNEYS } from "@/data/journeys";
import { StepStatus } from "@/data/types";

const DONE: StepStatus[] = ["approved", "submitted", "external_pending"];

export default function JourneysPage() {
  const t = useT();
  const stepMap = useApp((s) => s.steps);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  const noneStarted = JOURNEYS.every(
    (j) => (stepMap[`${j.id}:1`]?.status ?? "not_started") === "not_started"
  );

  return (
    <div className="px-4 pt-5 pb-8">
      <h1 className="text-[1.5rem] font-extrabold leading-tight tracking-tight">{t.t("journeysTitle")}</h1>

      {noneStarted && (
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-card p-5 text-center shadow-card">
          <p aria-hidden className="text-2xl">🌱</p>
          <p className="mt-1.5 text-[0.8125rem] font-semibold text-muted">
            {t.tx({ en: "Start a life event from Home.", hi: "होम से कोई जीवन-घटना शुरू करें।" })}
          </p>
        </div>
      )}

      <motion.div
        {...(reduceMotion
          ? {}
          : {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.18, ease: "easeOut" },
            })}
        className="mt-5 space-y-3 md:space-y-4"
      >
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          {JOURNEYS.map((j) => {
          const statuses = j.steps.map(
            (st) => stepMap[`${j.id}:${st.order}`]?.status ?? ("locked" as StepStatus)
          );
          const doneCount = statuses.filter((s) => DONE.includes(s)).length;
          const pct = Math.round((doneCount / j.steps.length) * 100);
          return (
            <Link
              key={j.id}
              href={`/journey/${j.id}`}
              className="flex w-full items-center gap-3.5 rounded-2xl border border-line bg-card p-4 shadow-card transition-colors hover:border-indigo/40"
            >
              <span
                aria-hidden
                className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-paper text-2xl"
              >
                {j.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.90625rem] font-extrabold tracking-tight">
                  {t.tx(j.planTitle)}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted">
                  {t.tx(j.subtitle)}
                </span>
                <span className="mt-2 flex items-center gap-2">
                  <span aria-hidden className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-paper">
                    <span
                      className={`absolute inset-0 origin-left rounded-full bg-marigold ${
                        reduceMotion ? "" : "transition-transform duration-200"
                      }`}
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </span>
                  <span className="tnum shrink-0 rounded-full border border-line bg-paper px-2 py-0.5 text-[0.625rem] font-bold text-muted">
                    {doneCount}/{j.steps.length} ✓
                  </span>
                </span>
              </span>
            </Link>
          );
          })}
        </div>

        <Link
          href="/status"
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-indigo/30 bg-indigo/5 p-4 shadow-card transition-colors hover:bg-indigo/10"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-card text-lg">
              📋
            </span>
            <span className="truncate text-[0.875rem] font-extrabold tracking-tight text-indigo">
              {t.t("statusTitle")}
            </span>
          </span>
          <span aria-hidden className="shrink-0 font-black text-indigo">→</span>
        </Link>
      </motion.div>
    </div>
  );
}
