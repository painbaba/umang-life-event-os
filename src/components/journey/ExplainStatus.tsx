"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { Bi, Lang } from "@/data/types";
import useRevealScroll from "@/lib/useReveal";

type ExplainResponse = {
  ok: boolean;
  mock: boolean;
  explanation: string;
  fixSteps: string[];
  ruleRef: string;
};

const BTN: Bi = { en: "Explain simply", hi: "आसान भाषा में समझें" };
const WHAT: Bi = { en: "What you can do:", hi: "आप क्या कर सकते हैं:" };
const BADGE: Bi = { en: "AI-assisted · verify details", hi: "एआई-सहायता प्राप्त · विवरण जाँचें" };
const OFFLINE: Bi = { en: "(offline fallback)", hi: "(ऑफलाइन फ़ॉलबैक)" };

export default function ExplainStatus({
  status,
  deptShort,
  slaDays,
  serviceEn,
  lang,
}: {
  status: "external_pending" | "submitted";
  deptShort: string;
  slaDays: number;
  serviceEn: string;
  lang?: Lang;
}) {
  const t = useT();
  const activeLang = lang ?? t.lang;
  const [open, setOpen] = useState(false);
const panelRef = useRevealScroll<HTMLDivElement>(open, "center");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ExplainResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function load() {
    setLoading(true);
    setFailed(false);
    const controller = new AbortController();
    abortRef.current = controller;
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch("/api/explain-status", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, deptShort, slaDays, serviceEn, lang: activeLang }),
      });
      if (!res.ok) throw new Error("bad response");
      setData((await res.json()) as ExplainResponse);
    } catch {
      setFailed(true);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  function toggle() {
    if (!open && !data && !failed) void load();
    setOpen((o) => !o);
  }

  const fallbackText: Bi = {
    en: `This status means the department is verifying. Typical window: ${slaDays} days.`,
    hi: `इसका मतलब है कि विभाग सत्यापन कर रहा है। सामान्य अवधि: ${slaDays} दिन।`,
  };
  const offline = failed || (data?.mock ?? false);

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        data-testid="explain-btn"
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-[0.6875rem] font-bold text-muted transition-colors hover:bg-paper"
      >
        <span aria-hidden>🛟</span>
        {t.tx(BTN)}
        <span aria-hidden className="text-[0.5rem] leading-none">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div
          ref={panelRef}
          data-testid="explain-panel"
          className="mt-2 rounded-xl border border-line bg-paper px-3 py-2.5 text-left"
        >
          {loading ? (
            <div className="space-y-1.5" aria-hidden>
              <div className="skeleton h-3 w-full rounded-full" />
              <div className="skeleton h-3 w-5/6 rounded-full" />
              <div className="skeleton h-3 w-2/3 rounded-full" />
            </div>
          ) : (
            <>
              <p className="text-[0.78125rem] font-semibold leading-relaxed">
                {failed ? t.tx(fallbackText) : data?.explanation}
              </p>
              {!failed && (
                <>
                  <p className="mt-2 text-[0.6875rem] font-black uppercase tracking-wider text-muted">
                    {t.tx(WHAT)}
                  </p>
                  <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-[0.78125rem] font-semibold text-muted">
                    {(data?.fixSteps ?? []).map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </>
              )}
            </>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              data-testid="explain-badge"
              className="inline-block rounded-full border border-amber/30 bg-amber/10 px-2 py-0.5 text-[0.625rem] font-bold text-amber"
            >
              🛟 {t.tx(BADGE)}
              {offline ? ` ${t.tx(OFFLINE)}` : ""}
            </span>
          </div>
          {!failed && data && (
            <p
              data-testid="explain-ruleref"
              className="tnum mt-1 break-all text-[0.625rem] font-medium text-muted"
            >
              Rule: {data.ruleRef}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
