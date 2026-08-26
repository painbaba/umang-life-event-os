"use client";

import { DEPT_BY_ID } from "@/data/departments";
import { useT } from "@/lib/i18n";

export default function DeptChip({ deptId }: { deptId: string }) {
  const t = useT();
  const d = DEPT_BY_ID[deptId];
  if (!d) return null;
  const central = d.level === "central";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`rounded px-1.5 py-0.5 text-[0.59375rem] font-black tracking-widest text-white ${
          central ? "bg-indigo" : "bg-leaf"
        }`}
      >
        {central ? t.t("central") : t.t("state")}
      </span>
      <span className="text-xs font-semibold text-muted">{t.tx(d.short)}</span>
    </span>
  );
}
