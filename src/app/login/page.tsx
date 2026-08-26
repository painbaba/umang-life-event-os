"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import type { Bi } from "@/data/types";

const HEADLINE_A: Bi = {
  en: "UMANG gave India every door.",
  hi: "UMANG ने भारत को हर दरवाज़ा दिया।",
};

const HEADLINE_B: Bi = {
  en: "This is the floor plan.",
  hi: "यह है उसका नक्शा।",
};

const HOW_TITLE: Bi = {
  en: "How the demo account works",
  hi: "डेमो खाता कैसे काम करता है",
};

const HOW_STEPS: Bi[] = [
  {
    en: "Sign in with the demo account. No OTP, no sign-up.",
    hi: "डेमो खाते से साइन इन करें। न OTP, न साइन-अप।",
  },
  {
    en: "Pick a life event. You can walk through every card end to end.",
    hi: "कोई जीवन-घटना चुनें। हर कार्ड शुरू से आख़िर तक चलाया जा सकता है।",
  },
  {
    en: "Move through steps that are already filled in. Your progress stays on this device.",
    hi: "पहले से भरे चरणों से आगे बढ़ें। आपकी प्रगति इसी डिवाइस पर रहती है।",
  },
];

const CHOOSE_PROFILE: Bi = { en: "Choose profile", hi: "प्रोफ़ाइल चुनें" };
const DEMO_CITIZEN: Bi = { en: "Demo citizen", hi: "डेमो नागरिक" };
const DEMO_META: Bi = {
  en: "Priya Sharma. Already filled in, with 5 documents saved.",
  hi: "प्रिया शर्मा। सब पहले से भरा है, 5 दस्तावेज़ सेव हैं।",
};
const FRESH_USER: Bi = { en: "New account", hi: "नया खाता" };
const FRESH_META: Bi = {
  en: "Start empty and build your own profile in 3 short steps.",
  hi: "खाली से शुरू करें और 3 छोटे चरणों में अपनी प्रोफ़ाइल बनाएँ।",
};
const NOT_YOU: Bi = { en: "Not you? Create another account", hi: "आप नहीं? दूसरा खाता बनाएँ" };
const CREATE_FRESH: Bi = { en: "Create a new account", hi: "नया खाता बनाएँ" };
const MANUAL_LABEL: Bi = {
  en: "Type the demo phone number and MPIN",
  hi: "डेमो मोबाइल नंबर और MPIN लिखें",
};
const SIGNING_IN: Bi = { en: "Signing you in…", hi: "आपको साइन इन कर रहे हैं…" };
const PHONE_HINT: Bi = {
  en: "Use the demo number shown below.",
  hi: "नीचे दिया गया डेमो नंबर इस्तेमाल करें।",
};

export default function LoginPage() {
  const router = useRouter();
  const { t, tx, lang } = useT();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const loggedIn = useApp((s) => s.loggedIn);
  const freshMeta = useApp((s) => s.freshMeta);

  const [phone, setPhone] = useState("");
  const [mpin, setMpin] = useState("");
  const [error, setError] = useState<"phone" | "mpin" | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [manualLoading, setManualLoading] = useState(false);

  useEffect(() => {
    if (loggedIn) router.replace("/");
  }, [loggedIn, router]);

  const busy = manualLoading;

  function enterDemo() {
    if (busy) return;
    const s = useApp.getState();
    if (s.activeProfile !== "demo") s.switchProfile("demo");
    s.login();
    router.replace("/");
  }

  function continueFresh() {
    if (busy) return;
    const s = useApp.getState();
    if (s.activeProfile !== "fresh") s.switchProfile("fresh");
    s.login();
    router.replace("/");
  }

  function manualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (phone.trim() !== "9999999999") {
      setError("phone");
      setShakeKey((k) => k + 1);
      return;
    }
    if (mpin.trim() !== "1234") {
      setError("mpin");
      setShakeKey((k) => k + 1);
      return;
    }
    setError(null);
    setManualLoading(true);
    setTimeout(() => {
      useApp.getState().login();
      router.replace("/");
    }, 400);
  }

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-2">
      <div className="hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-center xl:p-16">
        <div className="flex items-center gap-2">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-marigold text-[0.8125rem] font-black text-ink">
            LE
          </span>
          <span className="text-[0.9375rem] font-extrabold tracking-tight text-white">
            Life <span className="text-marigold">Event</span> OS
          </span>
        </div>

        <p className="mt-10 max-w-md text-4xl font-black leading-[1.08] tracking-tight [text-wrap:balance] xl:text-5xl">
          {tx(HEADLINE_A)}{" "}
          <span className="text-marigold">{tx(HEADLINE_B)}</span>
        </p>

        <div className="mt-10 w-full max-w-md rounded-2xl bg-white/5 p-5">
          <p className="text-sm font-extrabold">{tx(HOW_TITLE)}</p>
          <ol className="mt-3 space-y-2.5">
            {HOW_STEPS.map((step, i) => (
              <li key={step.en} className="flex items-start gap-1.5 text-sm leading-snug text-white/85">
                <span aria-hidden className="tnum shrink-0 font-bold text-white/60">
                  {i + 1} ·
                </span>
                <span className="min-w-0 break-words">{tx(step)}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="tnum rounded-full bg-white/10 px-3 py-1 text-xs">99999 99999</span>
            <span className="tnum rounded-full bg-white/10 px-3 py-1 text-xs">MPIN 1234</span>
          </div>
        </div>
      </div>

      <div className="flex min-h-dvh flex-col justify-center bg-paper px-6 py-10 lg:min-h-0 lg:px-14 xl:px-20">
      <motion.div
        {...(reduceMotion
          ? {}
          : {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.18, ease: "easeOut" },
            })}
      >
        <p className="eyebrow text-marigold">UMANG → LIFE EVENT OS</p>
        <h1 className="mt-1.5 text-balance text-4xl font-extrabold tracking-tight text-ink">
          Life Event OS
        </h1>
        <h2 className="mt-7 text-balance text-[1.625rem] font-extrabold leading-tight tracking-tight text-ink">
          {t("loginTitle")}
        </h2>
        <p className="mt-2 break-words text-sm leading-relaxed text-muted">{t("loginSub")}</p>

        <section aria-labelledby="choose-profile-heading" className="mt-6">
          <h3 id="choose-profile-heading" className="eyebrow text-muted">
            {tx(CHOOSE_PROFILE)}
          </h3>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col rounded-2xl border border-indigo bg-card p-4 shadow-card">
              <p className="text-sm font-extrabold text-ink">
                <span aria-hidden>👩</span> {tx(DEMO_CITIZEN)}
              </p>
              <p className="mt-1 break-words text-xs leading-snug text-muted">{tx(DEMO_META)}</p>
              <motion.button
                type="button"
                data-testid="profile-demo-btn"
                onClick={enterDemo}
                disabled={busy}
                aria-describedby={busy ? "login-busy-hint" : undefined}
                {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
                className="mt-3 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-indigo px-4 py-3 text-center text-sm font-extrabold text-white shadow-card transition-colors hover:bg-indigo/90 disabled:cursor-not-allowed disabled:opacity-80"
              >
                {t("loginCta")}
              </motion.button>
            </div>

            <div className="flex min-w-0 flex-col rounded-2xl border border-leaf bg-card p-4 shadow-card">
              <p className="text-sm font-extrabold text-ink">
                <span aria-hidden>🌱</span> {tx(FRESH_USER)}
              </p>
              {freshMeta ? (
                <>
                  <p className="mt-1 break-words text-xs leading-snug text-muted">
                    {lang === "en"
                      ? `Your account on this device: ${freshMeta.name}`
                      : `इस डिवाइस पर आपका खाता: ${freshMeta.name}`}
                  </p>
                  <motion.button
                    type="button"
                    data-testid="profile-fresh-btn"
                    onClick={continueFresh}
                    disabled={busy}
                    aria-describedby={busy ? "login-busy-hint" : undefined}
                    {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
                    className="mt-3 flex min-h-[48px] w-full min-w-0 items-center justify-center break-words rounded-xl bg-leaf px-4 py-3 text-center text-sm font-extrabold text-white shadow-card transition-colors hover:bg-leaf/90 disabled:cursor-not-allowed disabled:opacity-80"
                  >
                    {lang === "en"
                      ? `Continue as ${freshMeta.name}`
                      : `${freshMeta.name} के रूप में जारी रखें`}
                  </motion.button>
                  <Link
                    href="/onboard"
                    className="mt-2 flex min-h-[44px] items-center justify-center break-words text-center text-[0.6875rem] font-bold text-muted underline decoration-line underline-offset-2 transition-colors hover:text-ink"
                  >
                    {tx(NOT_YOU)}
                  </Link>
                </>
              ) : (
                <>
                  <p className="mt-1 break-words text-xs leading-snug text-muted">{tx(FRESH_META)}</p>
                  <motion.button
                    type="button"
                    data-testid="profile-fresh-btn"
                    onClick={() => router.push("/onboard")}
                    {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
                    className="mt-3 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-leaf px-4 py-3 text-center text-sm font-extrabold text-white shadow-card transition-colors hover:bg-leaf/90"
                  >
                    {tx(CREATE_FRESH)}
                  </motion.button>
                </>
              )}
            </div>
          </div>
          {busy && (
            <p id="login-busy-hint" className="mt-2 text-xs font-bold text-muted">
              {tx(SIGNING_IN)}
            </p>
          )}
        </section>

        <div className="my-6 flex items-center gap-3">
          <span aria-hidden className="h-px flex-1 bg-line" />
          <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-muted">
            {t("or")}
          </span>
          <span aria-hidden className="h-px flex-1 bg-line" />
        </div>
      </motion.div>

      <motion.form
        key={shakeKey}
        onSubmit={manualSubmit}
        noValidate
        aria-labelledby="manual-signin-heading"
        {...(reduceMotion
          ? {}
          : {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.18, ease: "easeOut", delay: 0.05 },
            })}
        className={`rounded-2xl border border-line bg-card p-4 shadow-card ${
          shakeKey > 0 ? "animate-shake" : ""
        }`}
      >
        <h3 id="manual-signin-heading" className="eyebrow break-words text-marigold">
          {tx(MANUAL_LABEL)}
        </h3>
        <label className="mt-3 block" htmlFor="login-phone">
          <span className="eyebrow text-muted">{t("phone")}</span>
          <input
            id="login-phone"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
              if (error === "phone") setError(null);
            }}
            type="tel"
            inputMode="numeric"
            name="phone"
            autoComplete="tel-national"
            spellCheck={false}
            maxLength={10}
            placeholder="9999999999"
            aria-invalid={error === "phone"}
            aria-describedby={error === "phone" ? "login-error" : "login-phone-hint"}
            className={`tnum mt-1.5 w-full min-w-0 rounded-xl border bg-paper px-3 py-2.5 text-base font-bold text-ink transition-colors focus:border-indigo ${
              error === "phone" ? "border-berry" : "border-line"
            }`}
          />
        </label>
        <p id="login-phone-hint" className="mt-1 text-[0.6875rem] font-bold text-muted">
          {tx(PHONE_HINT)}
        </p>

        <label className="mt-3 block" htmlFor="login-mpin">
          <span className="eyebrow text-muted">{t("mpin")}</span>
          <input
            id="login-mpin"
            value={mpin}
            onChange={(e) => {
              setMpin(e.target.value.replace(/\D/g, "").slice(0, 6));
              if (error === "mpin") setError(null);
            }}
            type="password"
            inputMode="numeric"
            name="mpin"
            maxLength={6}
            autoComplete="current-password"
            spellCheck={false}
            placeholder="••••"
            aria-invalid={error === "mpin"}
            aria-describedby={error === "mpin" ? "login-error" : undefined}
            className={`tnum mt-1.5 w-full min-w-0 rounded-xl border bg-paper px-3 py-2.5 text-base font-bold tracking-[0.3em] text-ink transition-colors focus:border-indigo ${
              error === "mpin" ? "border-berry" : "border-line"
            }`}
          />
        </label>

        {error && (
          <p id="login-error" role="alert" className="mt-2 break-words text-xs font-bold text-berry">
            {t(error === "phone" ? "wrongPhone" : "wrongMpin")}
          </p>
        )}

        <div className="mt-3 rounded-xl border border-dashed border-line bg-paper px-3 py-2.5">
          <p className="eyebrow text-marigold">{t("demoCreds")}</p>
          <p className="tnum mt-1 break-words text-sm font-bold text-ink">99999 99999 · 1234</p>
        </div>

        <motion.button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          {...(reduceMotion ? {} : { whileTap: { scale: 0.98 } })}
          className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-ink px-5 py-3.5 font-extrabold text-white shadow-card transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-80"
        >
          {t("signIn")}
        </motion.button>
        <p role="status" aria-live="polite" className="mt-2 min-h-4 text-center text-[0.6875rem] font-bold text-muted">
          {manualLoading ? tx(SIGNING_IN) : ""}
        </p>
      </motion.form>

      <p className="mt-6 break-words text-center text-[0.6875rem] text-muted">{t("trendingSub")}</p>
      </div>
    </div>
  );
}
