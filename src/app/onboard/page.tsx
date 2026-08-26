"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import type { Bi } from "@/data/types";

const STEP1_TITLE: Bi = { en: "Create your account", hi: "अपना खाता बनाएँ" };
const FULL_NAME: Bi = { en: "Full name", hi: "पूरा नाम" };
const PHONE_LABEL: Bi = { en: "Phone number (10-digit)", hi: "मोबाइल नंबर (10 अंक)" };
const OTP_NOTE: Bi = {
  en: "Mock OTP 1234 — auto-verified for the demo",
  hi: "मॉक OTP 1234 — डेमो हेतु स्वतः सत्यापित",
};
const STEP2_TITLE: Bi = { en: "Set a 6-digit MPIN", hi: "6-अंकों का MPIN बनाएँ" };
const MPIN_LABEL: Bi = { en: "MPIN", hi: "MPIN" };
const CONFIRM_LABEL: Bi = { en: "Confirm MPIN", hi: "MPIN दोबारा लिखें" };
const MISMATCH: Bi = { en: "MPINs don't match", hi: "MPIN मेल नहीं खाते" };
const STEP3_TITLE: Bi = { en: "Pick your language", hi: "अपनी भाषा चुनें" };
const DPDP: Bi = {
  en: "Your data stays on this device only. Consent drawers appear before every camera, mic or document pull. Revoke anytime.",
  hi: "आपका डेटा केवल इसी डिवाइस पर रहता है। कैमरा, माइक या दस्तावेज़ पुल से पहले सहमति दिखती है। कभी भी रद्द करें।",
};
const CREATE_CTA: Bi = { en: "Create account & enter", hi: "खाता बनाएँ और जुड़ें" };
const CONTINUE_L: Bi = { en: "Continue", hi: "आगे बढ़ें" };
const BACK_L: Bi = { en: "Back", hi: "वापस" };

export default function OnboardPage() {
  const router = useRouter();
  const { tx, lang } = useT();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const loggedIn = useApp((s) => s.loggedIn);
  const setLang = useApp((s) => s.setLang);

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [mpin, setMpin] = useState("");
  const [mpin2, setMpin2] = useState("");
  const [mismatch, setMismatch] = useState(false);

  useEffect(() => {
    if (loggedIn) router.replace("/");
  }, [loggedIn, router]);

  const nameOk = name.trim().length >= 2;
  const phoneOk = phone.length === 10;
  const mpinOk = mpin.length === 6;
  const confirmOk = mpin2.length === 6;

  function next1() {
    if (!nameOk || !phoneOk) return;
    setStep(2);
  }

  function next2() {
    if (!mpinOk || !confirmOk) return;
    if (mpin !== mpin2) {
      setMismatch(true);
      return;
    }
    setMismatch(false);
    setStep(3);
  }

  function confirmChange(v: string) {
    const val = v.replace(/\D/g, "").slice(0, 6);
    setMpin2(val);
    setMismatch(val.length === 6 && val !== mpin);
  }

  function create() {
    const s = useApp.getState();
    s.createFreshAccount(name.trim(), phone, mpin);
    router.replace("/");
  }

  const fade = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.18 as const, ease: "easeOut" as const },
      };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper px-5 py-10">
      <motion.div
        {...fade}
        className="w-full max-w-md rounded-3xl border border-line bg-card p-6 shadow-card sm:p-8"
      >
        <div className="flex items-center justify-between">
          <p className="eyebrow text-marigold">UMANG → LIFE EVENT OS</p>
          <p aria-hidden className="tnum text-xs font-black tracking-widest text-muted">
            {"1·2·3".split("").map((d, i) => (
              <span key={i} className={i === step - 1 ? "text-indigo" : ""}>
                {d}
              </span>
            ))}
          </p>
        </div>
        <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-muted">
          {lang === "en" ? `Step ${step} of 3` : `चरण ${step} / 3`}
        </p>

        {step === 1 && (
          <motion.section key="s1" data-testid="onboard-step-1" {...fade} aria-label={tx(STEP1_TITLE)}>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink">
              {tx(STEP1_TITLE)}
            </h1>
            <label className="mt-5 block">
              <span className="eyebrow text-muted">{tx(FULL_NAME)}</span>
              <input
                data-testid="onboard-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                className="mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-base font-bold text-ink outline-none transition-colors focus:border-indigo"
              />
            </label>
            <label className="mt-3 block">
              <span className="eyebrow text-muted">{tx(PHONE_LABEL)}</span>
              <input
                data-testid="onboard-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                inputMode="numeric"
                autoComplete="tel"
                spellCheck={false}
                className="tnum mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-base font-bold text-ink outline-none transition-colors focus:border-indigo"
              />
            </label>
            <div className="mt-3 rounded-xl border border-dashed border-line bg-paper px-3 py-2.5">
              <p className="text-xs font-bold leading-snug text-muted">{tx(OTP_NOTE)}</p>
            </div>
            <motion.button
              type="button"
              data-testid="onboard-next-1"
              onClick={next1}
              disabled={!nameOk || !phoneOk}
              {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
              className="mt-5 w-full rounded-2xl bg-ink px-5 py-3.5 font-extrabold text-white shadow-card transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {tx(CONTINUE_L)}
            </motion.button>
          </motion.section>
        )}

        {step === 2 && (
          <motion.section key="s2" data-testid="onboard-step-2" {...fade} aria-label={tx(STEP2_TITLE)}>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink">
              {tx(STEP2_TITLE)}
            </h1>
            <label className="mt-5 block">
              <span className="eyebrow text-muted">{tx(MPIN_LABEL)}</span>
              <input
                data-testid="onboard-mpin"
                value={mpin}
                onChange={(e) => {
                  setMpin(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setMismatch(false);
                }}
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="new-password"
                className="tnum mt-1.5 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-base font-bold tracking-[0.3em] text-ink outline-none transition-colors focus:border-indigo"
              />
            </label>
            <label className="mt-3 block">
              <span className="eyebrow text-muted">{tx(CONFIRM_LABEL)}</span>
              <input
                data-testid="onboard-mpin2"
                value={mpin2}
                onChange={(e) => confirmChange(e.target.value)}
                type="password"
                inputMode="numeric"
                maxLength={6}
                aria-invalid={mismatch}
                className={`tnum mt-1.5 w-full rounded-xl border bg-paper px-3 py-2.5 text-base font-bold tracking-[0.3em] text-ink outline-none transition-colors focus:border-indigo ${
                  mismatch ? "border-berry" : "border-line"
                }`}
              />
            </label>
            {mismatch && (
              <p role="alert" className="mt-2 text-xs font-bold text-berry">
                {tx(MISMATCH)}
              </p>
            )}
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-2xl border border-line bg-card px-4 py-3.5 font-extrabold text-ink transition-colors hover:bg-paper"
              >
                ← {tx(BACK_L)}
              </button>
              <motion.button
                type="button"
                data-testid="onboard-next-2"
                onClick={next2}
                disabled={!mpinOk || !confirmOk || mismatch}
                {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
                className="flex-1 rounded-2xl bg-ink px-5 py-3.5 font-extrabold text-white shadow-card transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tx(CONTINUE_L)}
              </motion.button>
            </div>
          </motion.section>
        )}

        {step === 3 && (
          <motion.section key="s3" data-testid="onboard-step-3" {...fade} aria-label={tx(STEP3_TITLE)}>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink">
              {tx(STEP3_TITLE)}
            </h1>
            <div role="radiogroup" aria-label={tx(STEP3_TITLE)} className="mt-5 grid grid-cols-2 gap-3">
              <label
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 px-4 py-5 transition-colors ${
                  lang === "en" ? "border-indigo bg-indigo/10" : "border-line bg-card hover:border-muted"
                }`}
              >
                <input
                  type="radio"
                  name="lang"
                  value="en"
                  checked={lang === "en"}
                  onChange={() => setLang("en")}
                  className="sr-only"
                />
                <span aria-hidden className="text-2xl font-black text-indigo">A</span>
                <span className="text-sm font-extrabold text-ink">English</span>
                <span className="text-xs font-bold text-muted">EN</span>
              </label>
              <label
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 px-4 py-5 transition-colors ${
                  lang === "hi" ? "border-indigo bg-indigo/10" : "border-line bg-card hover:border-muted"
                }`}
              >
                <input
                  type="radio"
                  name="lang"
                  value="hi"
                  checked={lang === "hi"}
                  onChange={() => setLang("hi")}
                  className="sr-only"
                />
                <span aria-hidden className="text-2xl font-black text-indigo">अ</span>
                <span className="text-sm font-extrabold text-ink">हिन्दी</span>
                <span className="text-xs font-bold text-muted">हिं</span>
              </label>
            </div>
            <div className="mt-4 rounded-xl border border-dashed border-leaf bg-leaf/5 px-3 py-2.5">
              <p className="text-xs font-bold leading-snug text-leaf">{tx(DPDP)}</p>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-2xl border border-line bg-card px-4 py-3.5 font-extrabold text-ink transition-colors hover:bg-paper"
              >
                ← {tx(BACK_L)}
              </button>
              <motion.button
                type="button"
                data-testid="onboard-create"
                onClick={create}
                {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
                className="flex-1 rounded-2xl bg-leaf px-5 py-3.5 font-extrabold text-white shadow-card transition-colors hover:bg-leaf/90"
              >
                {tx(CREATE_CTA)}
              </motion.button>
            </div>
          </motion.section>
        )}
      </motion.div>
    </div>
  );
}
