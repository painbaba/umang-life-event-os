"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

export default function A11yPanel() {
  const open = useApp((s) => s.a11yOpen);
  const setOpen = useApp((s) => s.setA11yOpen);
  const a11y = useApp((s) => s.a11y);
  const setA11y = useApp((s) => s.setA11y);
  const t = useT();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
        panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            key="a11y-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            aria-label="Close accessibility settings"
            className="fixed inset-0 z-40 bg-ink/40"
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            key="a11y-panel"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", duration: 0.32, bounce: 0.08 }}
            role="dialog"
            aria-modal="true"
            aria-label={t.t("a11yTitle")}
            className="fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-phone rounded-t-3xl border border-b-0 border-line bg-card p-5 pb-8 shadow-pop [overscroll-behavior:contain] focus:outline-none lg:relative lg:bottom-auto lg:left-auto lg:right-auto lg:mx-auto lg:mt-[10dvh] lg:max-w-lg lg:rounded-3xl lg:border-b"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line lg:hidden" aria-hidden />
            <h2 className="text-lg font-extrabold tracking-tight">{t.t("a11yTitle")}</h2>

            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-2 text-sm font-bold">{t.t("textSize")}</p>
                <div className="flex items-center gap-3" role="group" aria-label={t.t("textSize")}>
                  <button
                    onClick={() => setA11y({ textScale: Math.max(-2, a11y.textScale - 1) })}
                    disabled={a11y.textScale <= -2}
                    aria-label="Decrease text size"
                    className="h-10 w-10 rounded-full border border-line bg-paper text-lg font-black transition-colors enabled:hover:bg-card disabled:opacity-40"
                  >
                    A−
                  </button>
                  <span className="tnum min-w-16 text-center text-sm font-bold">
                    {a11y.textScale > 0 ? `+${a11y.textScale}` : a11y.textScale}
                  </span>
                  <button
                    onClick={() => setA11y({ textScale: Math.min(4, a11y.textScale + 1) })}
                    disabled={a11y.textScale >= 4}
                    aria-label="Increase text size"
                    className="h-10 w-14 rounded-full border border-line bg-paper text-base font-black transition-colors enabled:hover:bg-card disabled:opacity-40"
                  >
                    A+
                  </button>
                </div>
              </div>

              <ToggleRow
                label={t.t("highContrast")}
                on={a11y.contrast}
                onChange={(v) => setA11y({ contrast: v })}
              />
              <ToggleRow
                label={t.t("dyslexiaFont")}
                on={a11y.dyslexia}
                onChange={(v) => setA11y({ dyslexia: v })}
              />
              <ToggleRow
                label={t.t("reduceMotion")}
                on={a11y.reduceMotion}
                onChange={(v) => setA11y({ reduceMotion: v })}
              />

              <button
                onClick={() => useApp.getState().toast({ en: "Read aloud (coming soon)", hi: "पढ़कर सुनाना जल्द आ रहा है" })}
                className="w-full rounded-xl border border-dashed border-line px-4 py-3 text-left text-sm font-semibold text-muted transition-colors hover:bg-paper"
              >
                🔊 {t.t("ttsPlaceholder")}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ToggleRow({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="text-sm font-bold">{label}</span>
      <button
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          on ? "bg-indigo" : "bg-line"
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-150 ease-out ${
            on ? "translate-x-5" : "translate-x-0"
          }`}
          aria-hidden
        />
      </button>
    </label>
  );
}
