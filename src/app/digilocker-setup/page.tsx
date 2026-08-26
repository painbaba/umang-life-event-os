"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import { Bi, DocInstance } from "@/data/types";
import { SEED_DOCS } from "@/data/documents";
import Sheet from "@/components/ui/Sheet";

const PULL: Bi = { en: "Get", hi: "पाएँ" };
const PULL_ALL: Bi = { en: "Get all 5", hi: "सभी 5 पाएँ" };
const PULLING: Bi = { en: "Getting…", hi: "आ रहा है…" };
const IN_LOCKER: Bi = { en: "In your DigiLocker", hi: "आपके डिजिलॉकर में" };
const ALLOW: Bi = { en: "Allow", hi: "अनुमति दें" };
const CANCEL: Bi = { en: "Cancel", hi: "रद्द करें" };
const ASK_ONE: Bi = {
  en: "Get this document from DigiLocker?",
  hi: "डिजिलॉकर से यह दस्तावेज़ लें?",
};
const ASK_ALL: Bi = {
  en: "Get all 5 documents from DigiLocker?",
  hi: "डिजिलॉकर से सभी 5 दस्तावेज़ लें?",
};
const EXPIRY_LINE: Bi = {
  en: "Saved on this phone only. You can remove it later from Documents.",
  hi: "केवल इसी फ़ोन में सेव होगा। आप इसे बाद में दस्तावेज़ में से हटा सकते हैं।",
};
const READY_TITLE: Bi = {
  en: "DigiLocker ready. From now on, your forms fill themselves.",
  hi: "डिजिलॉकर तैयार। अब से आपके फ़ॉर्म अपने आप भर जाएँगे।",
};
const START_JOURNEY: Bi = { en: "Start a journey", hi: "यात्रा शुरू करें" };
const BACK_HOME: Bi = { en: "Back to Home", hi: "होम पर लौटें" };
const PULLED_TOAST: Bi = {
  en: "Saved. You can reuse it anywhere.",
  hi: "सेव हो गया। आप इसे कहीं भी दोबारा इस्तेमाल कर सकते हैं।",
};
const BUSY_HINT: Bi = {
  en: "Wait for the current document to finish, then try again.",
  hi: "पहले चल रहा दस्तावेज़ पूरा होने दें, फिर दोबारा दबाएँ।",
};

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
  const anyPulling = Object.keys(pulling).length > 0;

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
      <p className="mt-3 break-words text-[0.8125rem] leading-relaxed text-muted">
        {t.tx({
          en: `We will use ${batch ? "these documents" : sheetDoc?.type.en ?? ""} to fill your forms and prove who you are.`,
          hi: `हम ${batch ? "इन दस्तावेज़ों" : sheetDoc?.type.hi ?? ""} का इस्तेमाल आपके फ़ॉर्म भरने और आपकी पहचान साबित करने के लिए करेंगे।`,
        })}
      </p>
      <p className="mt-1.5 flex items-start gap-1.5 break-words text-[0.75rem] font-semibold leading-relaxed text-muted">
        <span aria-hidden>🔒</span> {t.tx(EXPIRY_LINE)}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={batch ? allowBatch : allowOne}
          data-testid="pull-allow"
          className="min-h-[48px] rounded-xl bg-ink px-3 py-3 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
        >
          {t.tx(ALLOW)}
        </button>
        <button
          type="button"
          onClick={() => (batch ? setBatchAsk(false) : setSheetDoc(null))}
          data-testid="pull-cancel"
          className="min-h-[48px] rounded-xl border border-line bg-paper px-3 py-3 text-sm font-bold text-ink transition-colors hover:border-indigo/40"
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
          <h1 className="text-balance text-[1.5rem] font-extrabold leading-tight tracking-tight">
            <span aria-hidden>🔐</span>{" "}
            {t.tx({ en: "Set up your DigiLocker", hi: "अपना डिजिलॉकर सेट करें" })}
          </h1>
          <p role="status" aria-live="polite" className="tnum mt-1 text-sm font-bold text-marigold">
            {t.tx({
              en: `${pulledCount} of 5 documents saved`,
              hi: `5 में से ${pulledCount} दस्तावेज़ सेव हुए`,
            })}
          </p>
        </div>
        {!allPulled && (
          <button
            type="button"
            data-testid="pull-all"
            onClick={() => setBatchAsk(true)}
            disabled={anyPulling}
            aria-busy={anyPulling}
            aria-describedby={anyPulling ? "pull-all-hint" : undefined}
            className="min-h-[44px] shrink-0 rounded-xl border border-indigo/40 bg-indigo/5 px-3.5 py-2 text-xs font-bold text-indigo transition-colors hover:bg-indigo/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t.tx(PULL_ALL)}
          </button>
        )}
      </div>
      <p className="mt-1 break-words text-sm text-muted">
        {t.tx({
          en: "We ask before each document. Get it once and every journey reuses it.",
          hi: "हम हर दस्तावेज़ से पहले पूछते हैं। एक बार पा लें, फिर हर यात्रा में वही काम आएगा।",
        })}
      </p>
      {!allPulled && anyPulling && (
        <p id="pull-all-hint" className="mt-1 text-xs font-bold text-muted">
          {t.tx(BUSY_HINT)}
        </p>
      )}

      {allPulled && (
        <div className="mt-4 rounded-2xl border border-leaf/40 bg-leaf/10 p-4 shadow-card">
          <p className="break-words text-sm font-extrabold leading-snug">{t.tx(READY_TITLE)}</p>
          <button
            type="button"
            onClick={() => router.push("/journey/new-parent")}
            className="mt-3 min-h-[48px] w-full rounded-xl bg-ink py-2.5 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
          >
            {t.tx(START_JOURNEY)}
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-2 min-h-[48px] w-full rounded-xl border border-line bg-card py-2.5 text-sm font-bold text-ink transition-colors hover:border-indigo/40"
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
                <span className="block break-words text-sm font-extrabold tracking-tight">
                  {t.tx(doc.type)}
                </span>
                <span className="mt-0.5 block break-words text-xs text-muted">
                  {t.tx(doc.issuerLabel)}
                </span>
                <span className="tnum mt-0.5 block break-words text-[0.6875rem] font-bold text-muted">
                  {doc.numberMasked}
                </span>
              </span>
              {isPulled ? (
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-leaf/10 px-2.5 py-1 text-[0.6875rem] font-bold text-leaf">
                  <span aria-hidden>✓</span>{" "}
                  {t.tx(IN_LOCKER)}
                </span>
              ) : (
                <button
                  type="button"
                  data-testid={`pull-${doc.id}`}
                  onClick={() => setSheetDoc(doc)}
                  disabled={isPulling}
                  aria-busy={isPulling}
                  aria-label={
                    isPulling
                      ? t.tx({
                          en: `Getting ${doc.type.en} from DigiLocker`,
                          hi: `डिजिलॉकर से ${doc.type.hi} आ रहा है`,
                        })
                      : t.tx({
                          en: `Get ${doc.type.en} from DigiLocker`,
                          hi: `डिजिलॉकर से ${doc.type.hi} पाएँ`,
                        })
                  }
                  className="min-h-[44px] shrink-0 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {t.tx(isPulling ? PULLING : PULL)}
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
