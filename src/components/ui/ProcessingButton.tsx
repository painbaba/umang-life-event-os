"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { UI, useT } from "@/lib/i18n";

export default function ProcessingButton({
  onDone,
  label,
  doneMs = 900,
  className = "",
}: {
  onDone: () => void;
  label?: string;
  doneMs?: number;
  className?: string;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);

  return (
    <motion.button
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      disabled={busy}
      onClick={() => {
        if (busy) return;
        setBusy(true);
        setTimeout(() => {
          setBusy(false);
          onDone();
        }, reduceMotion ? 120 : doneMs);
      }}
      aria-busy={busy}
      className={`relative w-full overflow-hidden rounded-2xl bg-ink px-5 py-3.5 text-[0.9375rem] font-extrabold text-white shadow-card transition-colors hover:bg-ink/90 disabled:opacity-80 ${className}`}
    >
      {busy ? (
        <span className="flex items-center justify-center gap-2">
          {t.t("processing")}
          <motion.span
            aria-hidden
            className="absolute inset-x-4 bottom-1 h-0.5 origin-left rounded bg-white/40"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: (reduceMotion ? 120 : doneMs) / 1000, ease: "easeOut" }}
          />
        </span>
      ) : (
        label ?? t.t("submit")
      )}
    </motion.button>
  );
}

export function ReuseDocChip({ docLabel, onOpen }: { docLabel: string; onOpen?: () => void }) {
  const t = useT();
  return (
    <button
      onClick={onOpen ?? (() => useApp.getState().toast(UI.reusedToast))}
      className="inline-flex items-center gap-1.5 rounded-full border border-leaf/40 bg-leaf/10 px-3 py-1 text-[0.6875rem] font-bold text-leaf transition-colors hover:bg-leaf/20"
    >
      <span aria-hidden>📎</span>
      {docLabel} · {t.t("reuseChip")}
    </button>
  );
}
