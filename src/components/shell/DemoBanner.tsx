"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { UI, useT } from "@/lib/i18n";

export default function DemoBanner({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(true);
  const t = useT();

  return (
    <div
      role="note"
      aria-label={t.t("banner")}
      className="sticky top-[52px] z-20 border-b border-marigold/40 bg-marigold/15 lg:top-0"
    >
      <AnimatePresence initial={false} mode="wait">
        {open && !compact ? (
          <motion.div
            key="full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center gap-2 px-8 py-1.5"
          >
            <p className="text-center text-[0.65625rem] font-semibold leading-snug tracking-wide text-ink">
              {t.t("banner")}
            </p>
            <button
              onClick={() => setOpen(false)}
              aria-label="Collapse notice"
              className="absolute right-2 grid h-6 w-6 place-items-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              ×
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="mini"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(true)}
            aria-label="Expand concept-demo notice"
            className="mx-auto flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.625rem] font-bold uppercase tracking-widest text-marigold transition-opacity duration-150 hover:opacity-80"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-marigold" aria-hidden />
            {UI.appName[t.lang]}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
