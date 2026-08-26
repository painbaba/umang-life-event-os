"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { DEPT_BY_ID } from "@/data/departments";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { SERVICE_BY_ID } from "@/data/services";
import { StepStatus } from "@/data/types";
import { TxKey, useT } from "@/lib/i18n";
import { useApp } from "@/store/useApp";

const DONE: StepStatus[] = ["submitted", "approved", "external_pending"];

const STATUS_KEY: Record<StepStatus, TxKey> = {
  locked: "pillLocked",
  not_started: "pillNotStarted",
  in_progress: "pillInProgress",
  action_needed: "pillActionNeeded",
  submitted: "pillSubmitted",
  approved: "pillApproved",
  external_pending: "pillExternalPending",
};

function statusCls(s: StepStatus) {
  if (DONE.includes(s)) return "bg-leaf/10 text-leaf";
  if (s === "locked" || s === "not_started") return "bg-line/40 text-muted";
  return "bg-amber/10 text-amber";
}

export default function AckSlipPage({ params }: { params: { jid: string } }) {
  const t = useT();
  const router = useRouter();
  const stepsState = useApp((s) => s.steps);
  const events = useApp((s) => s.events);
  const citizenName = useApp((s) => s.citizenName);
  const activeProfile = useApp((s) => s.activeProfile);
  const journey = JOURNEY_BY_ID[params.jid];

  const data = useMemo(() => {
    if (!journey) return null;
    const generatedAt =
      events.find((e) => e.journeyId === params.jid)?.at ?? new Date().toISOString();
    const rows = journey.steps.map((st) => {
      const svc = SERVICE_BY_ID[st.serviceId];
      const ent = stepsState[`${params.jid}:${st.order}`];
      return {
        order: st.order,
        service: svc.name.en,
        dept: DEPT_BY_ID[svc.deptId].name.en,
        status: (ent?.status ?? "locked") as StepStatus,
        at: ent?.at ?? null,
      };
    });
    const ledgerJson = JSON.stringify({
      journey: params.jid,
      generatedAt,
      citizen: "Priya Sharma",
      steps: rows,
    });
    return { ledgerJson, rows, generatedAt };
  }, [journey, params.jid, events, stepsState]);

  const [qrSrc, setQrSrc] = useState<string | null>(null);
  const hexHead = useRef("");

  useEffect(() => {
    if (!data || qrSrc !== null) return;
    let dead = false;
    (async () => {
      let qrPayload: string;
      try {
        const buf = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(data.ledgerJson)
        );
        qrPayload = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        hexHead.current = qrPayload.slice(0, 16);
      } catch {
        qrPayload = "unavailable:" + data.ledgerJson.length;
      }
      (window as unknown as { __ACK__?: { qrPayload: string; ledgerJson: string } }).__ACK__ = {
        qrPayload,
        ledgerJson: data.ledgerJson,
      };
      if (dead) return;
      try {
        setQrSrc(await QRCode.toDataURL(qrPayload, { margin: 1, width: 180 }));
      } catch {
        setQrSrc("");
      }
    })();
    return () => {
      dead = true;
    };
  }, [data, qrSrc]);

  if (!journey) {
    return (
      <main className="px-4">
        <div className="mx-auto my-8 max-w-xl rounded-2xl border border-line bg-card p-8 text-center shadow-card">
          <p className="text-lg font-extrabold">{t.tx({ en: "Unknown journey", hi: "अज्ञात यात्रा" })}</p>
          <Link
            href="/"
            className="mt-3 inline-block text-[0.8125rem] font-bold text-muted underline underline-offset-4 hover:text-ink"
          >
            ← {t.t("backHome")}
          </Link>
        </div>
      </main>
    );
  }

  const doneCount = data ? data.rows.filter((r) => DONE.includes(r.status)).length : 0;

  if (!data || doneCount === 0) {
    return (
      <main className="px-4">
        <div className="mx-auto my-8 max-w-xl rounded-2xl border border-line bg-card p-8 text-center shadow-card">
          <p className="text-lg font-extrabold leading-snug">
            {t.tx({
              en: "Finish the journey first — this slip summarises completed steps.",
              hi: "पहले यात्रा पूरी करें — यह पर्ची पूरे हुए चरणों का सारांश है।",
            })}
          </p>
          <Link
            href="/"
            className="mt-3 inline-block text-[0.8125rem] font-bold text-muted underline underline-offset-4 hover:text-ink"
          >
            ← {t.t("backHome")}
          </Link>
        </div>
      </main>
    );
  }

  const locale = t.lang === "hi" ? "hi-IN" : "en-IN";
  const pendingCount = data.rows.length - doneCount;
  const fmtWhen = (iso: string | null) => (iso ? new Date(iso).toLocaleString(locale) : "—");

  return (
    <main className="px-4 pb-10">
      <style>{`@media print { .no-print{display:none!important} body{background:white} }`}</style>

      <div className="no-print mx-auto flex max-w-xl items-center justify-between gap-3 pt-6">
        <button
          onClick={() => router.back()}
          className="rounded-2xl border border-line px-4 py-2.5 text-[0.8125rem] font-bold text-muted transition-colors hover:bg-paper"
        >
          ← {t.tx({ en: "Back", hi: "वापस" })}
        </button>
        <button
          onClick={() => window.print()}
          data-testid="ack-print"
          className="rounded-2xl bg-ink px-5 py-2.5 text-[0.8125rem] font-extrabold text-white shadow-card"
        >
          🖨️ {t.tx({ en: "Print / Save as PDF", hi: "प्रिंट / PDF सेव करें" })}
        </button>
      </div>

      <section
        data-testid="ack-page"
        style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" } as CSSProperties}
        className="mx-auto my-8 max-w-xl rounded-2xl border border-line bg-card p-8 shadow-card"
      >
        <div className="flex items-center justify-between">
          <span className="text-[0.8125rem] font-black tracking-tight">{t.t("appName")}</span>
          <span className="rounded-full border border-line px-2 py-0.5 text-[0.59375rem] font-black uppercase tracking-wider text-muted">
            {t.tx({ en: "Concept demo", hi: "कॉन्सेप्ट डेमो" })}
          </span>
        </div>

        <h1 className="mt-5 text-[1.375rem] font-extrabold leading-tight tracking-tight">
          {t.tx({ en: "Acknowledgement Slip", hi: "पावती पर्ची" })}
        </h1>
        <p className="text-[0.8125rem] font-bold text-muted">{t.tx(journey.planTitle)}</p>
        <p className="mt-1.5 text-[0.75rem] font-semibold text-muted">
          {t.tx({
            en: `${citizenName} · Ward 12, Satna, MP 485001 · ${activeProfile === "fresh" ? "fresh account" : "demo account"}`,
            hi: `${citizenName} · वार्ड 12, सतना, मप्र 485001 · ${activeProfile === "fresh" ? "ताज़ा खाता" : "डेमो खाता"}`,
          })}
        </p>

        <table className="tnum mt-4 w-full border-collapse text-left text-[0.78125rem]">
          <thead>
            <tr className="border-b border-line text-[0.65625rem] uppercase tracking-wider text-muted">
              <th scope="col" className="py-2 pr-2 font-bold">#</th>
              <th scope="col" className="py-2 pr-2 font-bold">{t.tx({ en: "Service", hi: "सेवा" })}</th>
              <th scope="col" className="py-2 pr-2 font-bold">{t.tx({ en: "Department", hi: "विभाग" })}</th>
              <th scope="col" className="py-2 pr-2 font-bold">{t.tx({ en: "Status", hi: "स्थिति" })}</th>
              <th scope="col" className="py-2 font-bold">{t.tx({ en: "When", hi: "समय" })}</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.order} className="border-b border-line align-top">
                <td className="py-2.5 pr-2 font-extrabold">{r.order}</td>
                <td className="py-2.5 pr-2 font-semibold">{r.service}</td>
                <td className="py-2.5 pr-2 text-[0.71875rem] font-semibold text-muted">{r.dept}</td>
                <td className="py-2.5 pr-2">
                  <span
                    className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[0.6875rem] font-extrabold ${statusCls(r.status)}`}
                  >
                    {t.t(STATUS_KEY[r.status])}
                  </span>
                </td>
                <td className="py-2.5 text-[0.6875rem] text-muted">{fmtWhen(r.at)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={5} className="pt-3 text-right text-[0.75rem] font-extrabold">
                {t.tx({
                  en: `${doneCount} done · ${pendingCount} pending`,
                  hi: `${doneCount} पूरे · ${pendingCount} लंबित`,
                })}
              </td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-6 flex items-end justify-between gap-6 border-t border-line pt-4">
          <p className="text-[0.71875rem] font-semibold leading-relaxed text-muted">
            {t.tx({ en: "Verify: SHA-256 of ledger JSON", hi: "सत्यापन: लेज़र JSON का SHA-256" })}
            <br />
            <span className="break-all font-black text-ink">
              {hexHead.current ? `${hexHead.current}…` : t.tx({ en: "hash unavailable", hi: "हैश अनुपलब्ध" })}
            </span>
          </p>
          {qrSrc ? (
            <img src={qrSrc} alt="QR: SHA-256 of ledger" width={180} height={180} className="shrink-0" />
          ) : (
            <div
              aria-hidden
              className="grid h-[180px] w-[180px] shrink-0 place-items-center rounded-xl border border-dashed border-line text-[0.6875rem] font-bold text-muted"
            >
              …
            </div>
          )}
        </div>

        <p className="tnum mt-6 border-t border-line pt-3 text-[0.6875rem] font-semibold text-muted">
          {t.tx({ en: "Generated at", hi: "जारी समय" })}: {new Date(data.generatedAt).toLocaleString(locale)}
        </p>
        <p className="mt-1 text-[0.6875rem] font-semibold text-muted">
          {t.tx({
            en: "Concept demo — not an official government product · all data mocked",
            hi: "कॉन्सेप्ट डेमो — कोई आधिकारिक सरकारी उत्पाद नहीं · सभी डेटा मॉक",
          })}
        </p>
      </section>
    </main>
  );
}
