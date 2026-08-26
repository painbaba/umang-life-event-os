"use client";

import { ReactNode, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Sheet({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
        panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            onClick={onClose}
            aria-label="Close"
            className="fixed inset-0 z-40 bg-ink/45"
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%", transition: { duration: 0.12, ease: "easeOut" } }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-h-[88dvh] w-full max-w-phone overflow-y-auto overscroll-contain rounded-t-3xl border border-b-0 border-line bg-card p-5 pb-8 shadow-pop [scrollbar-width:none] lg:relative lg:bottom-auto lg:left-auto lg:right-auto lg:mx-auto lg:mt-[10dvh] lg:max-w-lg lg:rounded-3xl lg:border-b"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line lg:hidden" aria-hidden />
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
