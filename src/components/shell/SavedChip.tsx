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
      className="inline-flex shrink-0 items-center rounded-full bg-leaf/10 px-2 py-0.5 text-[10px] font-bold text-leaf"
    >
      {t.tx({ en: "● Saved locally · offline-ready", hi: "● डिवाइस पर सेव · ऑफलाइन तैयार" })}
    </span>
  );
}
