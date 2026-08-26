"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/store/useApp";
import { UI, useT } from "@/lib/i18n";
import { DocInstance } from "@/data/types";

export default function DocumentsPage() {
  const t = useT();
  const lang = t.lang;
  const router = useRouter();
  const docs = useApp((s) => s.docs);
  const usage = useApp((s) => s.usage);
  const consents = useApp((s) => s.consents);

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const activeConsents = consents.filter((c) => !c.revokedAt).length;

  const groups: { issuer: string; docs: DocInstance[] }[] = [];
  for (const doc of docs) {
    const key = t.tx(doc.issuerLabel);
    const g = groups.find((x) => x.issuer === key);
    if (g) g.docs.push(doc);
    else groups.push({ issuer: key, docs: [doc] });
  }

  return (
    <div className="px-4 pt-5 pb-8">
      <header>
        <h1 className="text-[1.5rem] font-extrabold leading-tight tracking-tight">{t.t("docsTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{t.t("docsSub")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="tnum rounded-full border border-line bg-card px-3 py-1 text-xs font-bold shadow-card">
            📄 {t.tx({ en: `${docs.length} documents`, hi: `${docs.length} दस्तावेज़` })}
          </span>
          <span className="tnum rounded-full border border-line bg-card px-3 py-1 text-xs font-bold shadow-card">
            🔗 {t.tx({ en: `${activeConsents} consents active`, hi: `${activeConsents} सहमतियाँ सक्रिय` })}
          </span>
        </div>
      </header>

      {docs.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-card p-8 text-center shadow-card">
          <p aria-hidden className="text-3xl">🗂️</p>
          <p className="mt-2 text-sm font-semibold text-muted">{t.t("docsEmpty")}</p>
          <button
            type="button"
            data-testid="docs-empty-cta"
            onClick={() => router.push("/digilocker-setup")}
            className="mt-4 w-full rounded-xl bg-leaf py-2.5 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90 sm:mx-auto sm:w-auto sm:px-6"
          >
            {t.tx({ en: "Pull documents →", hi: "दस्तावेज़ खींचें →" })}
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {groups.map((g) => (
            <section key={g.issuer}>
              <p className="eyebrow text-muted">{g.issuer}</p>
              <ul className="mt-2 space-y-2">
                {g.docs.map((doc) => {
                  const usedCount = usage[doc.id]?.length ?? 0;
                  const grantedEver = consents.some((c) => c.docId === doc.id);
                  const active = consents.some((c) => c.docId === doc.id && !c.revokedAt);
                  return (
                    <li
                      key={doc.id}
                      className="rounded-2xl border border-line bg-card p-4 shadow-card"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-[0.875rem] font-extrabold tracking-tight">
                            {t.tx(doc.type)}
                          </p>
                          <p className="tnum mt-0.5 truncate text-xs font-bold text-muted">
                            {doc.numberMasked}
                          </p>
                        </div>
                        {usedCount > 0 ? (
                          <span className="tnum shrink-0 rounded-full bg-leaf/10 px-2.5 py-0.5 text-[0.625rem] font-bold text-leaf">
                            {t.tfmt("usedInApps", { n: usedCount })}
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-full bg-paper px-2.5 py-0.5 text-[0.625rem] font-bold text-muted">
                            {t.t("notUsedYet")}
                          </span>
                        )}
                      </div>
                      <p className="tnum mt-1 text-[0.6875rem] font-semibold text-muted">
                        {t.tx({ en: "Issued", hi: "जारी" })}: {fmtDate(doc.issuedOn)}
                      </p>
                      <p className="mt-1.5 flex items-start gap-1 text-[0.6875rem] font-medium leading-relaxed text-muted">
                        <span aria-hidden>🔒</span> {t.tx(doc.sourceNote)}
                      </p>
                      <button
                        onClick={() => {
                          useApp.getState().revokeDoc(doc.id);
                          useApp.getState().toast(UI.revokedToast);
                        }}
                        disabled={grantedEver && !active}
                        className={`mt-3 w-full rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
                          grantedEver && !active
                            ? "cursor-not-allowed border-line bg-paper text-muted"
                            : "border-berry/40 bg-berry/5 text-berry hover:bg-berry/10"
                        }`}
                      >
                        {grantedEver && !active ? `✓ ${t.tx({ en: "Revoked", hi: "रद्द हुआ" })}` : t.t("revoke")}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <div className="mt-7 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="flex items-start gap-2 text-[0.75rem] font-semibold leading-relaxed text-muted">
          <span aria-hidden>☎️</span> {t.t("helpline")}
        </p>
      </div>
    </div>
  );
}
