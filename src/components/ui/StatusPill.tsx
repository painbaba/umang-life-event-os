"use client";

import { StepStatus } from "@/data/types";
import { UI, useT } from "@/lib/i18n";

const MAP: Record<StepStatus, { key: keyof typeof UI; cls: string; dot: string }> = {
  locked: { key: "pillLocked", cls: "bg-paper text-muted border-line", dot: "bg-muted" },
  not_started: { key: "pillNotStarted", cls: "bg-paper text-ink border-line", dot: "bg-ink" },
  in_progress: { key: "pillInProgress", cls: "bg-indigo/10 text-indigo border-indigo/30", dot: "bg-indigo" },
  action_needed: { key: "pillActionNeeded", cls: "bg-marigold/15 text-marigold border-marigold/40", dot: "bg-marigold" },
  submitted: { key: "pillSubmitted", cls: "bg-indigo/10 text-indigo border-indigo/30", dot: "bg-indigo" },
  approved: { key: "pillApproved", cls: "bg-leaf/10 text-leaf border-leaf/30", dot: "bg-leaf" },
  external_pending: { key: "pillExternalPending", cls: "bg-amber/10 text-amber border-amber/30", dot: "bg-amber" },
};

export default function StatusPill({ status }: { status: StepStatus }) {
  const t = useT();
  const m = MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-bold ${m.cls}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {t.t(m.key)}
    </span>
  );
}
