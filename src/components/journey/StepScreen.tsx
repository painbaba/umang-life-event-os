"use client";

import { ComponentType, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import ContinuityStrip from "@/components/journey/ContinuityStrip";

export default function StepScreen({
  jid,
  order,
  registry,
}: {
  jid: string;
  order: number;
  registry: Record<number, ComponentType<{ jid: string; order: number }>>;
}) {
  const t = useT();
  const router = useRouter();
  const status = useApp((s) => s.steps[`${jid}:${order}`]?.status);
  const beginStep = useApp((s) => s.beginStep);

  useEffect(() => {
    if (!useApp.persist.hasHydrated()) return;
    if (status === "locked") {
      router.replace(`/journey/${jid}`);
    } else if (status === "not_started") {
      beginStep(jid, order);
    }
  }, [status, jid, order, router, beginStep]);

  const StepBody = registry[order];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-4">
      <div className="mb-3 flex items-center justify-between">
        <Link
          href={`/journey/${jid}`}
          className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-bold text-muted shadow-card transition-colors hover:text-ink"
        >
          ← {t.t("backToMap")}
        </Link>
      </div>

      <ContinuityStrip jid={jid} order={order} />

      {StepBody ? (
        <StepBody jid={jid} order={order} />
      ) : (
        <p className="rounded-xl border border-line bg-card p-4 text-sm font-semibold text-muted">
          Step under construction.
        </p>
      )}
    </div>
  );
}
