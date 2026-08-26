"use client";

import Link from "next/link";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import SavedChip from "./SavedChip";

export default function TopBar() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const setLang = useApp((s) => s.setLang);
  const setA11yOpen = useApp((s) => s.setA11yOpen);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur lg:hidden">
      <div className="flex h-[52px] items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2" aria-label={t.t("appName")}>
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[0.8125rem] font-black text-marigold">
            LE
          </span>
          <span className="text-[0.9375rem] font-extrabold tracking-tight">
            Life <span className="text-indigo">Event</span> OS
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <SavedChip />
          <div
            role="group"
            aria-label="Language"
            className="flex overflow-hidden rounded-full border border-line bg-paper"
          >
            {(["en", "hi"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  lang === l ? "bg-ink text-white" : "text-muted hover:text-ink"
                }`}
              >
                {l === "en" ? "EN" : "हिं"}
              </button>
            ))}
          </div>
          <button
            onClick={() => setA11yOpen(true)}
            aria-label={t.t("a11yTitle")}
            aria-haspopup="dialog" title={t.t("a11yTitle")}
            className="h-9 w-9 rounded-full border border-line bg-paper text-sm font-black transition-colors hover:bg-card"
          >
            Aa
          </button>
        </div>
      </div>
    </header>
  );
}

export function Wordmark() {
  return (
    <span className="text-[0.9375rem] font-extrabold tracking-tight">
      Life <span className="text-indigo">Event</span> OS
    </span>
  );
}
