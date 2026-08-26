"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/store/useApp";
import { UI, useT } from "@/lib/i18n";

const FAQS = [
  {
    q: { en: "Is Life Event OS official?", hi: "क्या लाइफ इवेंट OS आधिकारिक है?" },
    a: {
      en: "No. This is a hackathon concept demo built over UMANG-style services. Every approval, credit and reference number here is mock data.",
      hi: "नहीं। यह UMANG-शैली की सेवाओं पर बना हैकाथॉन कॉन्सेप्ट डेमो है। यहाँ की हर स्वीकृति, भुगतान और संदर्भ संख्या मॉक डेटा है।",
    },
  },
  {
    q: { en: "Is my data real?", hi: "क्या मेरा डेटा असली है?" },
    a: {
      en: "No. Everything is mocked and stored only in YOUR browser (localStorage). Nothing is sent to any server.",
      hi: "नहीं। सब कुछ मॉक है और केवल आपके ही ब्राउज़र (localStorage) में सुरक्षित रहता है। कोई डेटा सर्वर पर नहीं जाता।",
    },
  },
  {
    q: { en: "Which journeys can I try?", hi: "कौन-सी यात्राएँ आज़मा सकते हैं?" },
    a: {
      en: "All seven — had a baby, lost a job, moving cities, retiring, death in family, farmer support, and small business. Every one is fully walkable.",
      hi: "सातों यात्राएँ — बच्चा हुआ, नौकरी गई, शहर बदलना, सेवानिवृत्ति, परिवार में मृत्यु, किसान सहायता और छोटा कारोबार। हर एक पूरी चलने योग्य है।",
    },
  },
  {
    q: { en: "How is this different from UMANG?", hi: "यह UMANG से किस तरह अलग है?" },
    a: {
      en: "UMANG lists doors — hundreds of separate apps. Life Event OS gives you the path: the right order, shared documents and zero retyping across departments.",
      hi: "UMANG दरवाज़े गिनाता है — सैकड़ों अलग ऐप्स। लाइफ इवेंट OS रास्ता दिखाता है: सही क्रम, साझा दस्तावेज़ और विभागों में शून्य दोहराव।",
    },
  },
];

export default function HelpPage() {
  const t = useT();
  const router = useRouter();
  const citizenName = useApp((s) => s.citizenName);
  const activeProfile = useApp((s) => s.activeProfile);
  const freshMeta = useApp((s) => s.freshMeta);
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (!confirmingReset) return;
    const id = setTimeout(() => setConfirmingReset(false), 3000);
    return () => clearTimeout(id);
  }, [confirmingReset]);

  return (
    <div className="px-4 pt-5 pb-8">
      <h1 className="text-[1.5rem] font-extrabold leading-tight tracking-tight">{t.t("helpTitle")}</h1>

      <ul className="mt-4 space-y-2">
        {FAQS.map((f, i) => {
          const open = openIdx === i;
          return (
            <li key={i} className="overflow-hidden rounded-2xl border border-line bg-card shadow-card">
              <button
                onClick={() => setOpenIdx(open ? null : i)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
              >
                <span className="text-[0.84375rem] font-extrabold tracking-tight">{t.tx(f.q)}</span>
                <span
                  aria-hidden
                  className={`shrink-0 text-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`}
                >
                  ▾
                </span>
              </button>
              {open && (
                <p className="border-t border-line bg-paper px-4 py-3 text-[0.8125rem] leading-relaxed text-muted">
                  {t.tx(f.a)}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-6 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="flex items-start gap-2 text-[0.75rem] font-semibold leading-relaxed text-muted">
          <span aria-hidden>☎️</span> {t.t("helpline")}
        </p>
      </div>

      <div data-testid="profiles-card" className="mt-4 rounded-2xl border border-line bg-card p-4 shadow-card">
        <p className="eyebrow text-muted">👥 {t.tx({ en: "Profiles", hi: "प्रोफ़ाइल" })}</p>
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-[0.78125rem] font-bold">
                👩 {activeProfile === "demo" ? citizenName : "Priya Sharma"} ·{" "}
                <span className="font-semibold text-muted">{t.tx({ en: "pre-filled demo", hi: "भरी हुई डेमो" })}</span>
              </p>
              {activeProfile === "demo" && (
                <span className="mt-1 inline-block rounded-full bg-leaf/10 px-2 py-0.5 text-[0.59375rem] font-extrabold uppercase tracking-wider text-leaf">
                  ✓ {t.tx({ en: "Active", hi: "सक्रिय" })}
                </span>
              )}
            </div>
            <button
              data-testid="switch-demo"
              disabled={activeProfile === "demo"}
              onClick={() => {
                useApp.getState().switchProfile("demo");
                useApp.getState().toast({
                  en: "Switched to demo profile",
                  hi: "डेमो प्रोफ़ाइल पर स्विच हुआ",
                });
              }}
              className="shrink-0 rounded-xl border border-line bg-card px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t.tx({ en: "Switch", hi: "बदलें" })}
            </button>
          </div>
          {freshMeta ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-[0.78125rem] font-bold">
                  🌱 {freshMeta.name} ·{" "}
                  <span className="font-semibold text-muted">{t.tx({ en: "your account", hi: "आपका खाता" })}</span>
                </p>
                {activeProfile === "fresh" && (
                  <span className="mt-1 inline-block rounded-full bg-leaf/10 px-2 py-0.5 text-[0.59375rem] font-extrabold uppercase tracking-wider text-leaf">
                    ✓ {t.tx({ en: "Active", hi: "सक्रिय" })}
                  </span>
                )}
              </div>
              <button
                data-testid="switch-fresh"
                disabled={activeProfile === "fresh"}
                onClick={() => {
                  useApp.getState().switchProfile("fresh");
                  useApp.getState().toast({
                    en: "Switched to your fresh profile",
                    hi: "आपकी प्रोफ़ाइल पर स्विच हुआ",
                  });
                }}
                className="shrink-0 rounded-xl border border-line bg-card px-3 py-1.5 text-xs font-bold text-ink transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.tx({ en: "Switch", hi: "बदलें" })}
              </button>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-line px-3 py-2.5 text-[0.75rem] font-semibold leading-relaxed text-muted">
              {t.tx({
                en: "No fresh account yet — create one from the sign-in screen.",
                hi: "अभी कोई नया खाता नहीं — साइन-इन स्क्रीन से बनाएँ।",
              })}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-berry/40 bg-card p-4 shadow-card">
        <p className="eyebrow text-berry">⚠️ {t.tx({ en: "Danger zone", hi: "सावधानी क्षेत्र" })}</p>
        <button
          onClick={() => {
            if (!confirmingReset) {
              setConfirmingReset(true);
              return;
            }
            setConfirmingReset(false);
            useApp.getState().resetAll();
            useApp.getState().toast(UI.resetToast);
            router.replace("/login");
          }}
          className={`mt-2 w-full rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
            confirmingReset
              ? "border-berry bg-berry text-white hover:bg-berry/90"
              : "border-berry/50 text-berry hover:bg-berry/5"
          }`}
        >
          {confirmingReset ? (
            t.tx({ en: "Tap again to confirm reset", hi: "रीसेट की पुष्टि के लिए फिर टैप करें" })
          ) : (
            <>♻️ {t.t("reset")}</>
          )}
        </button>
      </div>
    </div>
  );
}
