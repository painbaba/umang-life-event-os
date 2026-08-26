"use client";

import { JOURNEY_BY_ID } from "@/data/journeys";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import HandoffOverlay from "./HandoffOverlay";

export default function ContinuityStrip({
  jid,
  order,
}: {
  jid: string;
  order: number;
}) {
  const t = useT();
  const steps = useApp((s) => s.steps);
  const journey = JOURNEY_BY_ID[jid];
  if (!journey) return null;

  const total = journey.steps.length;
  const done = journey.steps.filter(
    (st) =>
      steps[`${jid}:${st.order}`]?.status === "approved" ||
      steps[`${jid}:${st.order}`]?.status === "submitted" ||
      steps[`${jid}:${st.order}`]?.status === "external_pending"
  ).length;
  const nextPending = journey.steps.find((st) => {
    const s = steps[`${jid}:${st.order}`]?.status;
    return s === "external_pending";
  });
  const current = Math.min(order, total);

  const pendingNote = nextPending
    ? t.tx(
        journey.pendingNote ?? {
          en: `Govt verification pending on step ${nextPending.order}`,
          hi: `चरण ${nextPending.order} में सरकारी सत्यापन लंबित`,
        }
      )
    : null;

  return (
    <>
      <HandoffOverlay jid={jid} order={order} />
      <div
        role="status"
        className="ticket-edge mb-4 flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-4 py-2 shadow-card"
      >
        <p className="text-[0.78125rem] font-extrabold tracking-tight">
          {t.tfmt("stepOf", { x: current, n: total })}
        </p>
        <p className="truncate text-[0.6875rem] font-semibold text-muted">
          {pendingNote ?? `${done}/${total} ✓`}
        </p>
      </div>
    </>
  );
}
