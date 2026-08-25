"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

export default function HandoffOverlay({ jid, order }: { jid: string; order: number }) {
  const t = useT();
  const seen = useApp((s) => s.seenHandoffs);
  const markSeen = useApp((s) => s.markHandoffSeen);
  const journey = JOURNEYS_MAP[jid];
  const step = journey?.steps.find((st) => st.order === order);
  const key = `${jid}:${order}`;

  const visible = !!step?.handoff && !seen.includes(key);

  useEffect(() => {
    if (!visible || !step?.handoff) return;
    const id = setTimeout(() => markSeen(key), 1300);
    return () => clearTimeout(id);
  }, [visible, key, step?.handoff, markSeen]);

  return (
    <AnimatePresence>
      {visible && step?.handoff && (
        <motion.button
          key={key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
          onClick={() => markSeen(key)}
          aria-label="Department handoff — tap to skip"
          className="fixed inset-0 z-[60] flex w-full flex-col items-center justify-center bg-ink px-8 text-center"
        >
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <div className="mx-auto mb-5 h-12 w-12 rounded-2xl bg-marigold/20 p-3">
              <motion.span
                aria-hidden
                className="block text-2xl"
                initial={{ y: -4 }}
                animate={{ y: 4 }}
                transition={{ repeat: Infinity, repeatType: "mirror", duration: 0.6, ease: "easeInOut" }}
              >
                ➜
              </motion.span>
            </div>
            <p className="text-[17px] font-bold leading-relaxed text-white">
              {t.tx(step.handoff)}
            </p>
          </motion.div>
          <p className="absolute bottom-10 text-xs font-semibold uppercase tracking-widest text-white/50">
            {t.t("handoffSkip")}
          </p>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

import { JOURNEY_BY_ID as JOURNEYS_MAP } from "@/data/journeys";
