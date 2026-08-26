"use client";

import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

export default function SavedChip() {
  const t = useT();
  const hasProgress = useApp(
    (s) =>
      Object.values(s.steps).some((x) => x.status !== "locked" && x.status !== "not_started") ||
      s.events.length > 1
  );
  if (!hasProgress) return null;
  return (
    <span
      data-testid="saved-chip"
      className="inline-flex min-w-0 shrink-0 items-center gap-1 rounded-full bg-leaf/10 px-2 py-0.5 text-[0.625rem] font-bold text-leaf"
    >
      <span aria-hidden>●</span>
      <span className="break-words">
        {t.tx({
          en: "Saved on this phone · works offline",
          hi: "इसी फ़ोन में सेव · ऑफलाइन भी चलेगा",
        })}
      </span>
    </span>
  );
}
