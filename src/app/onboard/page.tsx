"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import type { Bi } from "@/data/types";

const PAGE_TITLE: Bi = { en: "Create your account", hi: "अपना खाता बनाएँ" };
const STEP1_TITLE: Bi = { en: "Your name and phone number", hi: "आपका नाम और मोबाइल नंबर" };
const FULL_NAME: Bi = { en: "Full name", hi: "पूरा नाम" };
const PHONE_LABEL: Bi = { en: "Phone number (10 digits)", hi: "मोबाइल नंबर (10 अंक)" };
const OTP_NOTE: Bi = {
  en: "This is a demo, so we will not send you an OTP. Your number is accepted as it is.",
  hi: "यह एक डेमो है, इसलिए हम OTP नहीं भेजेंगे। आपका नंबर वैसे ही स्वीकार हो जाएगा।",
};
const NAME_HINT: Bi = {
  en: "Type your full name to continue.",
  hi: "आगे बढ़ने के लिए अपना पूरा नाम लिखें।",
};
const PHONE_HINT: Bi = {
  en: "Enter a 10-digit phone number to continue.",
  hi: "आगे बढ़ने के लिए 10 अंकों का मोबाइल नंबर भरें।",
};
const BOTH_HINT: Bi = {
  en: "Add your name and a 10-digit phone number to continue.",
  hi: "आगे बढ़ने के लिए अपना नाम और 10 अंकों का मोबाइल नंबर भरें।",
};
const STEP2_TITLE: Bi = { en: "Set a 6-digit MPIN", hi: "6 अंकों का MPIN बनाएँ" };
const MPIN_LABEL: Bi = { en: "MPIN", hi: "MPIN" };
const CONFIRM_LABEL: Bi = { en: "Type the MPIN again", hi: "MPIN दोबारा लिखें" };
const MPIN_WHY: Bi = {
  en: "You will use this MPIN to open the app next time. Pick 6 digits you can remember.",
  hi: "अगली बार ऐप खोलने के लिए आप यही MPIN डालेंगे। ऐसे 6 अंक चुनें जो आपको याद रहें।",
};
const MPIN_HINT: Bi = {
  en: "Enter 6 digits to continue.",
  hi: "आगे बढ़ने के लिए 6 अंक भरें।",
};
const CONFIRM_HINT: Bi = {
  en: "Type the same 6 digits again to continue.",
  hi: "आगे बढ़ने के लिए वही 6 अंक दोबारा लिखें।",
};
const MISMATCH: Bi = {
  en: "The two MPINs are different. Type the second one again.",
  hi: "दोनों MPIN अलग हैं। दूसरा MPIN फिर से लिखें।",
};
const STEP3_TITLE: Bi = { en: "Pick your language", hi: "अपनी भाषा चुनें" };
const DPDP: Bi = {
  en: "Your details stay on this phone only. We ask you first, every time, before using the camera, the mic or your documents. You can say no whenever you want.",
  hi: "आपकी जानकारी केवल इसी फ़ोन में रहती है। कैमरा, माइक या आपके दस्तावेज़ इस्तेमाल करने से पहले हम हर बार आपसे पूछते हैं। आप जब चाहें मना कर सकते हैं।",
};
const CREATE_CTA: Bi = { en: "Create account and enter", hi: "खाता बनाएँ और अंदर जाएँ" };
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

  const step1Hint = nameOk && phoneOk ? null : !nameOk && !phoneOk ? BOTH_HINT : !nameOk ? NAME_HINT : PHONE_HINT;
  const step2Hint = !mpinOk ? MPIN_HINT : !confirmOk ? CONFIRM_HINT : null;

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

  const stepTitle = step === 1 ? STEP1_TITLE : step === 2 ? STEP2_TITLE : STEP3_TITLE;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper px-5 py-10">
      <motion.div
        {...fade}
        className="w-full max-w-md rounded-3xl border border-line bg-card p-6 shadow-card sm:p-8"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow min-w-0 break-words text-marigold">UMANG → LIFE EVENT OS</p>
          <p aria-hidden className="tnum shrink-0 text-xs font-black tracking-widest text-muted">
            {"1·2·3".split("").map((d, i) => (
              <span key={i} className={i === step - 1 ? "text-indigo" : ""}>
                {d}
              </span>
            ))}
          </p>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">{tx(PAGE_TITLE)}</h1>

        <p
          role="status"
          aria-live="polite"
          className="mt-2 text-[0.6875rem] font-bold uppercase tracking-widest text-muted"
        >
          {lang === "en"
            ? `Step ${step} of 3 — ${tx(stepTitle)}`
            : `चरण ${step} / 3 — ${tx(stepTitle)}`}
        </p>

        {step === 1 && (
          <motion.section key="s1" data-testid="onboard-step-1" {...fade} aria-label={tx(STEP1_TITLE)}>
            <h2 className="mt-4 text-lg font-extrabold tracking-tight text-ink">
              {tx(STEP1_TITLE)}
            </h2>
            <label className="mt-4 block" htmlFor="onboard-name-input">
              <span className="eyebrow text-muted">{tx(FULL_NAME)}</span>
              <input
                id="onboard-name-input"
                data-testid="onboard-name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                inputMode="text"
                autoComplete="name"
                autoCapitalize="words"
                spellCheck={false}
                className="mt-1.5 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2.5 text-base font-bold text-ink transition-colors focus:border-indigo"
              />
            </label>
            <label className="mt-3 block" htmlFor="onboard-phone-input">
              <span className="eyebrow text-muted">{tx(PHONE_LABEL)}</span>
              <input
                id="onboard-phone-input"
                data-testid="onboard-phone"
                name="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                inputMode="numeric"
                autoComplete="tel-national"
                spellCheck={false}
                maxLength={10}
                className="tnum mt-1.5 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2.5 text-base font-bold text-ink transition-colors focus:border-indigo"
              />
            </label>
            <div className="mt-3 rounded-xl border border-dashed border-line bg-paper px-3 py-2.5">
              <p className="break-words text-xs font-bold leading-snug text-muted">{tx(OTP_NOTE)}</p>
            </div>
            {step1Hint && (
              <p id="onboard-hint-1" className="mt-3 text-xs font-bold leading-snug text-muted">
                {tx(step1Hint)}
              </p>
            )}
            <motion.button
              type="button"
              data-testid="onboard-next-1"
              onClick={next1}
              disabled={!nameOk || !phoneOk}
              aria-describedby={step1Hint ? "onboard-hint-1" : undefined}
              {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
              className="mt-3 min-h-[48px] w-full rounded-2xl bg-ink px-5 py-3.5 font-extrabold text-white shadow-card transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {tx(CONTINUE_L)}
            </motion.button>
          </motion.section>
        )}

        {step === 2 && (
          <motion.section key="s2" data-testid="onboard-step-2" {...fade} aria-label={tx(STEP2_TITLE)}>
            <h2 className="mt-4 text-lg font-extrabold tracking-tight text-ink">
              {tx(STEP2_TITLE)}
            </h2>
            <p className="mt-1.5 break-words text-xs font-bold leading-snug text-muted">
              {tx(MPIN_WHY)}
            </p>
            <label className="mt-4 block" htmlFor="onboard-mpin-input">
              <span className="eyebrow text-muted">{tx(MPIN_LABEL)}</span>
              <input
                id="onboard-mpin-input"
                data-testid="onboard-mpin"
                name="mpin"
                value={mpin}
                onChange={(e) => {
                  setMpin(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setMismatch(false);
                }}
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="new-password"
                spellCheck={false}
                className="tnum mt-1.5 w-full min-w-0 rounded-xl border border-line bg-paper px-3 py-2.5 text-base font-bold tracking-[0.3em] text-ink transition-colors focus:border-indigo"
              />
            </label>
            <label className="mt-3 block" htmlFor="onboard-mpin2-input">
              <span className="eyebrow text-muted">{tx(CONFIRM_LABEL)}</span>
              <input
                id="onboard-mpin2-input"
                data-testid="onboard-mpin2"
                name="mpinConfirm"
                value={mpin2}
                onChange={(e) => confirmChange(e.target.value)}
                type="password"
                inputMode="numeric"
                maxLength={6}
                autoComplete="new-password"
                spellCheck={false}
                aria-invalid={mismatch}
                aria-describedby={mismatch ? "onboard-mpin-error" : undefined}
                className={`tnum mt-1.5 w-full min-w-0 rounded-xl border bg-paper px-3 py-2.5 text-base font-bold tracking-[0.3em] text-ink transition-colors focus:border-indigo ${
                  mismatch ? "border-berry" : "border-line"
                }`}
              />
            </label>
            {mismatch && (
              <p
                id="onboard-mpin-error"
                role="alert"
                className="mt-2 break-words text-xs font-bold leading-snug text-berry"
              >
                {tx(MISMATCH)}
              </p>
            )}
            {step2Hint && !mismatch && (
              <p id="onboard-hint-2" className="mt-2 text-xs font-bold leading-snug text-muted">
                {tx(step2Hint)}
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[48px] rounded-2xl border border-line bg-card px-4 py-3.5 font-extrabold text-ink transition-colors hover:bg-paper"
              >
                <span aria-hidden>←</span> {tx(BACK_L)}
              </button>
              <motion.button
                type="button"
                data-testid="onboard-next-2"
                onClick={next2}
                disabled={!mpinOk || !confirmOk || mismatch}
                aria-describedby={
                  mismatch ? "onboard-mpin-error" : step2Hint ? "onboard-hint-2" : undefined
                }
                {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
                className="min-h-[48px] flex-1 rounded-2xl bg-ink px-5 py-3.5 font-extrabold text-white shadow-card transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tx(CONTINUE_L)}
              </motion.button>
            </div>
          </motion.section>
        )}

        {step === 3 && (
          <motion.section key="s3" data-testid="onboard-step-3" {...fade} aria-label={tx(STEP3_TITLE)}>
            <h2 className="mt-4 text-lg font-extrabold tracking-tight text-ink">
              {tx(STEP3_TITLE)}
            </h2>
            <fieldset className="mt-4">
              <legend className="sr-only">{tx(STEP3_TITLE)}</legend>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex min-h-[48px] cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 px-4 py-5 transition-colors ${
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
                  <span className="text-xs font-bold text-muted">
                    {lang === "en" ? "Selected" : "Choose"}
                  </span>
                </label>
                <label
                  className={`flex min-h-[48px] cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 px-4 py-5 transition-colors ${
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
                  <span className="text-xs font-bold text-muted">
                    {lang === "hi" ? "चुनी गई" : "चुनें"}
                  </span>
                </label>
              </div>
            </fieldset>
            <div className="mt-4 rounded-xl border border-dashed border-leaf bg-leaf/5 px-3 py-2.5">
              <p className="break-words text-xs font-bold leading-snug text-leaf">{tx(DPDP)}</p>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[48px] rounded-2xl border border-line bg-card px-4 py-3.5 font-extrabold text-ink transition-colors hover:bg-paper"
              >
                <span aria-hidden>←</span> {tx(BACK_L)}
              </button>
              <motion.button
                type="button"
                data-testid="onboard-create"
                onClick={create}
                {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
                className="min-h-[48px] flex-1 rounded-2xl bg-leaf px-5 py-3.5 font-extrabold text-white shadow-card transition-colors hover:bg-leaf/90"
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
