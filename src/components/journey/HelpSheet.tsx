"use client";

import { useState } from "react";
import { Bi } from "@/data/types";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import Sheet from "@/components/ui/Sheet";

export default function HelpSheet() {
  const help = useApp((s) => s.help);
  const closeHelp = useApp((s) => s.closeHelp);
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const t = useT();
  const [hindiOnly, setHindiOnly] = useState(false);

  if (!help) return null;
  const eff: "en" | "hi" = hindiOnly ? "hi" : lang;
  const show = (b: Bi) => b[eff];

  return (
    <Sheet open onClose={closeHelp} label="Help">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-extrabold tracking-tight">{t.t("helpSheet")}</h2>
        <button
          onClick={closeHelp}
          aria-label="Close help"
          className="grid size-8 place-items-center rounded-full border border-line text-muted transition-colors hover:bg-paper"
        >
          ×
        </button>
      </div>

      <button
        onClick={() => {
          setHindiOnly(!hindiOnly);
          setLang(hindiOnly ? "en" : "hi");
        }}
        aria-pressed={hindiOnly}
        className="mt-3 flex w-full items-center justify-between rounded-xl border border-indigo/30 bg-indigo/5 px-4 py-3 text-left"
      >
        <span className="text-sm font-bold text-indigo">{t.t("explainHindi")}</span>
        <span
          aria-hidden
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${hindiOnly ? "bg-indigo" : "bg-line"}`}
        >
          <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
              hindiOnly ? "left-[22px]" : "left-0.5"
            }`}
          />
        </span>
      </button>
      <p className="mt-1.5 pl-1 text-[0.6875rem] font-medium text-muted">🎙️ {t.t("voiceComing")}</p>

      <ul className="mt-4 space-y-2">
        {help.faqs.map((f, i) => (
          <li key={i} className="rounded-xl border border-line bg-paper px-4 py-3">
            <p className="text-sm font-bold">{show(f.q)}</p>
            <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">{show(f.a)}</p>
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-xl border border-line bg-card px-4 py-3">
        <p className="text-[0.75rem] font-semibold leading-relaxed text-muted">☎️ {t.t("helpline")}</p>
      </div>
    </Sheet>
  );
}

export function HelpButton({
  title,
  faqs,
  className = "",
}: {
  title: Bi;
  faqs: { q: Bi; a: Bi }[];
  className?: string;
}) {
  const openHelp = useApp((s) => s.openHelp);
  return (
    <button
      onClick={() => openHelp({ title, faqs })}
      aria-label="Open help for this step"
      className={`grid size-9 place-items-center rounded-full border border-line bg-card text-sm font-black text-ink shadow-card transition-colors hover:bg-paper ${className}`}
    >
      ?
    </button>
  );
}
