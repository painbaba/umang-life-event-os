"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import { Bi, DocInstance } from "@/data/types";
import { SEED_DOCS } from "@/data/documents";
import Sheet from "@/components/ui/Sheet";

const PULL: Bi = { en: "Pull", hi: "खींचें" };
const PULL_ALL: Bi = { en: "Pull all 5", hi: "सभी 5 खींचें" };
const IN_LOCKER: Bi = { en: "✓ In your DigiLocker", hi: "✓ आपके डिजिलॉकर में" };
const ALLOW: Bi = { en: "Allow", hi: "अनुमति दें" };
const CANCEL: Bi = { en: "Cancel", hi: "रद्द करें" };
const ASK_ONE: Bi = { en: "Allow this pull?", hi: "इस पुल की अनुमति दें?" };
const ASK_ALL: Bi = { en: "Allow all 5 pulls?", hi: "सभी 5 पुल की अनुमति दें?" };
const EXPIRY_LINE: Bi = {
  en: "Stored on this device only — revocable in Documents",
  hi: "केवल इसी डिवाइस पर संग्रहीत — दस्तावेज़ में रद्द करने योग्य",
};
const READY_TITLE: Bi = {
  en: "DigiLocker ready 🎉 Your forms will now pre-fill automatically.",
  hi: "डिजिलॉकर तैयार 🎉 अब फ़ॉर्म अपने आप भरेंगे।",
};
const START_JOURNEY: Bi = { en: "Start a journey →", hi: "यात्रा शुरू करें →" };
const BACK_HOME: Bi = { en: "Back to Home", hi: "होम पर लौटें" };
const PULLED_TOAST: Bi = { en: "Pulled · ready to reuse", hi: "खींच लिया · दोबारा उपयोग हेतु तैयार" };

export default function DigiLockerSetupPage() {
  const router = useRouter();
  const t = useT();
  const docs = useApp((s) => s.docs);
  const [ready, setReady] = useState(false);
  const [pulling, setPulling] = useState<Record<string, boolean>>({});
  const [sheetDoc, setSheetDoc] = useState<DocInstance | null>(null);
  const [batchAsk, setBatchAsk] = useState(false);

  useEffect(() => {
    const check = () => {
      if (!useApp.persist.hasHydrated()) return;
      if (!useApp.getState().loggedIn) {
        router.replace("/login");
        return;
      }
      setReady(true);
    };
    check();
    const unsub = useApp.persist.onFinishHydration(check);
    return unsub;
  }, [router]);

  const pulledCount = SEED_DOCS.filter((d) => docs.some((x) => x.id === d.id)).length;
  const allPulled = pulledCount === SEED_DOCS.length;

  const finishPull = (doc: DocInstance) => {
    useApp.getState().addPulledDoc(doc);
    useApp.getState().toast(PULLED_TOAST);
    setPulling((p) => {
      const n = { ...p };
      delete n[doc.id];
      return n;
    });
  };

  const beginPull = (doc: DocInstance) => {
    setPulling((p) => ({ ...p, [doc.id]: true }));
    window.setTimeout(() => finishPull(doc), 900);
  };

  const allowOne = () => {
    const doc = sheetDoc;
    if (!doc) return;
    setSheetDoc(null);
    useApp.getState().grantConsent("digilocker-setup", [doc.id]);
    beginPull(doc);
  };

  const allowBatch = () => {
    setBatchAsk(false);
    const pending = SEED_DOCS.filter(
      (d) => !useApp.getState().docs.some((x) => x.id === d.id)
    );
    pending.forEach((doc, i) => {
      window.setTimeout(() => {
        useApp.getState().grantConsent("digilocker-setup", [doc.id]);
        beginPull(doc);
      }, i * 500);
    });
  };

  const consentBody = (batch: boolean) => (
    <>
      <h2 className="text-balance text-lg font-extrabold leading-tight tracking-tight">
        {t.tx(batch ? ASK_ALL : ASK_ONE)}
      </h2>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        {t.tx({
          en: `Purpose: verify ${batch ? "your documents" : sheetDoc?.type.en ?? ""} for your journeys`,
          hi: `उद्देश्य: आपकी यात्राओं हेतु ${batch ? "आपके दस्तावेज़" : sheetDoc?.type.hi ?? ""} का सत्यापन`,
        })}
      </p>
      <p className="mt-1.5 flex items-start gap-1.5 text-[12px] font-semibold leading-relaxed text-muted">
        <span aria-hidden>🔒</span> {t.tx(EXPIRY_LINE)}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={batch ? allowBatch : allowOne}
          data-testid="pull-allow"
          className="rounded-xl bg-ink py-2.5 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
        >
          {t.tx(ALLOW)}
        </button>
        <button
          type="button"
          onClick={() => (batch ? setBatchAsk(false) : setSheetDoc(null))}
          data-testid="pull-cancel"
          className="rounded-xl border border-line bg-paper py-2.5 text-sm font-bold text-ink transition-colors hover:border-indigo/40"
        >
          {t.tx(CANCEL)}
        </button>
      </div>
    </>
  );

  if (!ready) return null;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-5 pb-8">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-balance text-[24px] font-extrabold leading-tight tracking-tight">
            🔐 {t.tx({ en: "Set up your DigiLocker", hi: "अपना डिजिलॉकर सेट करें" })}
          </h1>
          <p className="tnum mt-1 text-sm font-bold text-marigold">
            {t.tx({ en: `${pulledCount} of 5 pulled`, hi: `5 में से ${pulledCount} खींचे` })}
          </p>
        </div>
        {!allPulled && (
          <button
            type="button"
            data-testid="pull-all"
            onClick={() => setBatchAsk(true)}
            disabled={Object.keys(pulling).length > 0}
            className="shrink-0 rounded-xl border border-indigo/40 bg-indigo/5 px-3.5 py-2 text-xs font-bold text-indigo transition-colors hover:bg-indigo/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t.tx(PULL_ALL)}
          </button>
        )}
      </div>
      <p className="mt-1 text-sm text-muted">
        {t.tx({
          en: "One consent each. Pulled once, reused in every journey.",
          hi: "एक-एक सहमति। एक बार खींचें, हर यात्रा में उपयोग।",
        })}
      </p>

      {allPulled && (
        <div className="mt-4 rounded-2xl border border-leaf/40 bg-leaf/10 p-4 shadow-card">
          <p className="text-sm font-extrabold leading-snug">{t.tx(READY_TITLE)}</p>
          <button
            type="button"
            onClick={() => router.push("/journey/new-parent")}
            className="mt-3 w-full rounded-xl bg-ink py-2.5 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
          >
            {t.tx(START_JOURNEY)}
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-2 w-full rounded-xl border border-line bg-card py-2.5 text-sm font-bold text-ink transition-colors hover:border-indigo/40"
          >
            {t.tx(BACK_HOME)}
          </button>
        </div>
      )}

      <ul className="mt-5 space-y-2.5">
        {SEED_DOCS.map((doc) => {
          const isPulled = docs.some((x) => x.id === doc.id);
          const isPulling = pulling[doc.id];
          return (
            <li
              key={doc.id}
              className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-card"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold tracking-tight">
                  {t.tx(doc.type)}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted">
                  {t.tx(doc.issuerLabel)}
                </span>
                <span className="tnum mt-0.5 block truncate text-[11px] font-bold text-muted">
                  {doc.numberMasked}
                </span>
              </span>
              {isPulled ? (
                <span className="shrink-0 rounded-full bg-leaf/10 px-2.5 py-1 text-[11px] font-bold text-leaf">
                  {t.tx(IN_LOCKER)}
                </span>
              ) : isPulling ? (
                <span aria-hidden className="skeleton block h-9 w-24 shrink-0 rounded-xl" />
              ) : (
                <button
                  type="button"
                  data-testid={`pull-${doc.id}`}
                  onClick={() => setSheetDoc(doc)}
                  className="shrink-0 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white transition-opacity duration-150 hover:opacity-90"
                >
                  {t.tx(PULL)}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <Sheet
        open={sheetDoc !== null}
        onClose={() => setSheetDoc(null)}
        label={t.tx(ASK_ONE)}
      >
        {consentBody(false)}
      </Sheet>

      <Sheet open={batchAsk} onClose={() => setBatchAsk(false)} label={t.tx(ASK_ALL)}>
        {consentBody(true)}
      </Sheet>
    </div>
  );
}
