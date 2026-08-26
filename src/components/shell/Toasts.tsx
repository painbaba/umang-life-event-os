"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { tx } from "@/lib/i18n";

export default function Toasts() {
  const toasts = useApp((s) => s.toasts);
  const dismissToast = useApp((s) => s.dismissToast);
  const lang = useApp((s) => s.lang);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-0 right-0 z-50 mx-auto w-full max-w-phone px-4 lg:bottom-6 lg:max-w-md"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.button
            key={toast.id}
            layout="position"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12, ease: "easeOut" } }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={() => dismissToast(toast.id)}
            className="pointer-events-auto mx-auto mb-2 flex max-w-[92%] items-start gap-2 rounded-xl bg-ink px-3.5 py-2.5 text-left text-[0.8125rem] font-medium text-white shadow-pop transition-colors hover:bg-ink/90"
          >
            <span aria-hidden className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-marigold" />
            {tx(toast.text, lang)}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
