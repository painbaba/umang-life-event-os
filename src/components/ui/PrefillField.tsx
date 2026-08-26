"use client";

import { Bi } from "@/data/types";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";

export default function PrefillField({
  id,
  formKey,
  label,
  initial,
  type = "text",
  editable = true,
}: {
  id: string;
  formKey: string;
  label: Bi;
  initial: string;
  type?: string;
  editable?: boolean;
}) {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const value = useApp((s) => s.forms[formKey]?.[id]) ?? initial;

  if (!editable) {
    return (
      <div className="rounded-xl border border-line bg-paper px-4 py-3">
        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted">{t.tx(label)}</p>
        <p className="mt-0.5 text-[0.9375rem] font-bold">{value}</p>
      </div>
    );
  }

  return (
    <label className="block">
      <span className="mb-1 block text-[0.6875rem] font-bold uppercase tracking-wider text-muted">
        {label[lang]}
      </span>
      <input
        id={id}
        name={id}
        autoComplete="off"
        dir={lang === "hi" ? "auto" : undefined}
        type={type}
        value={value}
        onChange={(e) => {
          useApp.getState().setForm(formKey, { [id]: e.target.value });
        }}
        className="w-full rounded-xl border border-line bg-card px-4 py-3 text-[0.9375rem] font-semibold shadow-card outline-none focus:border-indigo"
      />
    </label>
  );
}

export function PrefillNote() {
  const t = useT();
  return (
    <p className="mb-3 flex items-start gap-1.5 rounded-lg bg-indigo/5 px-3 py-2 text-[0.75rem] font-semibold text-indigo">
      <span aria-hidden>✨</span>
      {t.t("prefillNote")}
    </p>
  );
}
