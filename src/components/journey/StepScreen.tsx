"use client";

import { ComponentType, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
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
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const topRef = useRef<HTMLDivElement | null>(null);
  const prevStatus = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!useApp.persist.hasHydrated()) return;
    if (status === "locked") {
      router.replace(`/journey/${jid}`);
    } else if (status === "not_started") {
      beginStep(jid, order);
    }
  }, [status, jid, order, router, beginStep]);

  useEffect(() => {
    const done =
      status === "submitted" || status === "approved" || status === "external_pending";
    const was = prevStatus.current;
    prevStatus.current = status;
    if (!done) return;
    if (was === "in_progress" || was === "action_needed" || was === "not_started") {
      setTimeout(() => {
        topRef.current?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      }, 180);
    }
  }, [status, reduceMotion]);

  const StepBody = registry[order];

  return (
    <div ref={topRef} className="mx-auto w-full max-w-2xl px-4 pt-4">
      <div className="mb-3 flex items-center justify-between">
        <Link
          href={`/journey/${jid}`}
          className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-bold text-muted shadow-card transition-colors hover:text-ink"
        >
          ← {t.t("backToMap")}
        </Link>
      </div>

      <ContinuityStrip jid={jid} order={order} />

      <div className="relative">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={`${jid}:${order}`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reduceMotion
                ? undefined
                : { opacity: 0, transition: { duration: 0.12, ease: "easeOut" } }
            }
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {StepBody ? (
              <StepBody jid={jid} order={order} />
            ) : (
              <p className="rounded-xl border border-line bg-card p-4 text-sm font-semibold text-muted">
                Step under construction.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
