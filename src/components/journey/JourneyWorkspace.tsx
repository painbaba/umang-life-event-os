"use client";

import { ComponentType, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import JourneyMap from "@/components/journey/JourneyMap";
import ContinuityStrip from "@/components/journey/ContinuityStrip";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import { NEW_PARENT_STEPS } from "@/components/journey/newparent/steps";
import { JOB_LOSS_STEPS } from "@/components/journey/jobloss/steps";
import { MOVINGCITIES_STEPS } from "@/components/journey/movingcities/steps";
import { RETIRING_STEPS } from "@/components/journey/retiring/steps";
import { DEATHINFAMILY_STEPS } from "@/components/journey/deathinfamily/steps";
import { _STEPS as FARMER_SUPPORT_STEPS } from "@/components/journey/farmersupport/steps";
import { _STEPS as SMALL_BUSINESS_STEPS } from "@/components/journey/smallbusiness/steps";

type StepBody = ComponentType<{ jid: string; order: number }>;

const REGISTRIES: Record<string, Record<number, StepBody>> = {
  "new-parent": NEW_PARENT_STEPS,
  "job-loss": JOB_LOSS_STEPS,
  "moving-cities": MOVINGCITIES_STEPS,
  retiring: RETIRING_STEPS,
  "death-in-family": DEATHINFAMILY_STEPS,
  "farmer-support": FARMER_SUPPORT_STEPS,
  "small-business": SMALL_BUSINESS_STEPS,
};

function isDone(status?: string) {
  return status === "approved" || status === "submitted" || status === "external_pending";
}

function findActionable(jid: string): number | null {
  const journey = JOURNEY_BY_ID[jid];
  if (!journey) return null;
  const steps = useApp.getState().steps;
  const found = journey.steps.find((st) => {
    const s = steps[`${jid}:${st.order}`]?.status;
    return s === "not_started" || s === "in_progress" || s === "action_needed";
  });
  return found?.order ?? null;
}

export default function JourneyWorkspace({ jid }: { jid: string }) {
  const t = useT();
  const journey = JOURNEY_BY_ID[jid];
  const [selected, setSelected] = useState(1);
  const prevSelRef = useRef<number | null>(null);

  useEffect(() => {
    if (!useApp.persist.hasHydrated()) return;
    const a = findActionable(jid);
    if (a != null) setSelected(a);
  }, [jid]);

  const status = useApp((s) => s.steps[`${jid}:${selected}`]?.status);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  useEffect(() => {
    const done = isDone(status);
    const changedStep = prevSelRef.current !== selected;
    prevSelRef.current = selected;
    if (!done || changedStep || !journey) return;
    const id = setTimeout(() => {
      const next = findActionable(jid);
      if (next != null) setSelected(next);
    }, 1200);
    return () => clearTimeout(id);
  }, [status, selected, jid, journey]);

  if (!journey) return <JourneyMap jid={jid} />;

  const onPaneCapture = (e: React.MouseEvent) => {
    if (selected >= journey.steps.length) return;
    const el = (e.target as HTMLElement).closest?.("a,button");
    if (!el) return;
    const txt = (el.textContent ?? "").trim();
    if (/^(Continue|आगे बढ़ें)/.test(txt)) {
      e.preventDefault();
      e.stopPropagation();
      const next = findActionable(jid);
      if (next != null) setSelected(next);
    }
  };

  const StepBody: StepBody | undefined = REGISTRIES[jid]?.[selected];

  return (
    <>
      <div className="lg:hidden">
        <JourneyMap jid={jid} />
      </div>
      <div className="hidden lg:grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6 lg:items-start">
        <div data-testid="workspace-map">
          <JourneyMap
            jid={jid}
            inlineMode
            activeOrder={selected}
            onSelect={(order) => setSelected(order)}
          />
        </div>
        <aside data-testid="workspace-step" className="px-4 pb-6 lg:sticky lg:top-4">
          <div onClickCapture={onPaneCapture}>
            <ContinuityStrip jid={jid} order={selected} />
            <div className="relative">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={`${jid}:${selected}`}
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
                    <StepBody jid={jid} order={selected} />
                  ) : (
                    <p className="rounded-xl border border-line bg-card p-4 text-sm font-semibold text-muted">
                      {t.tx({ en: "Step under construction.", hi: "चरण निर्माणाधीन है।" })}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          <Link
            href={`/journey/${jid}/step/${selected}`}
            data-testid="workspace-open-step"
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-indigo transition-colors hover:text-indigo/80 hover:underline"
          >
            {t.tx({ en: "Open full page →", hi: "पूरा पन्ना खोलें →" })}
          </Link>
        </aside>
      </div>
    </>
  );
}
