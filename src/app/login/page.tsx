"use client";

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
  en: "Demo account — how this works",
  hi: "डेमो खाता — यह कैसे काम करता है",
};

const HOW_STEPS: Bi[] = [
  {
    en: "Sign in with the demo account — no OTP, no signup",
    hi: "डेमो खाते से साइन इन करें — न OTP, न साइनअप",
  },
  {
    en: "Pick a life event — every card is fully walkable",
    hi: "कोई जीवन-घटना चुनें — हर कार्ड पूरी तरह चलने योग्य है",
  },
  {
    en: "Tap through pre-filled steps — progress saves on this device",
    hi: "प्री-फ़िल चरणों से आगे बढ़ें — प्रगति इसी डिवाइस पर सेव होती है",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { t, tx } = useT();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const loggedIn = useApp((s) => s.loggedIn);

  const [quickLoading, setQuickLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [mpin, setMpin] = useState("");
  const [error, setError] = useState<"phone" | "mpin" | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [manualLoading, setManualLoading] = useState(false);

  useEffect(() => {
    if (loggedIn) router.replace("/");
  }, [loggedIn, router]);

  const tap = reduceMotion ? {} : { whileTap: { scale: 0.98 } };
  const busy = quickLoading || manualLoading;

  function quickEnter() {
    if (busy) return;
    setError(null);
    setQuickLoading(true);
    setTimeout(() => {
      useApp.getState().login();
      router.replace("/");
    }, 300);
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
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg bg-marigold text-[13px] font-black text-ink">
            LE
          </span>
          <span className="text-[15px] font-extrabold tracking-tight text-white">
            Life <span className="text-marigold">Event</span> OS
          </span>
        </div>

        <h1 className="mt-10 max-w-md text-4xl font-black leading-[1.08] tracking-tight [text-wrap:balance] xl:text-5xl">
          {tx(HEADLINE_A)}{" "}
          <span className="text-marigold">{tx(HEADLINE_B)}</span>
        </h1>

        <div className="mt-10 w-full max-w-md rounded-2xl bg-white/5 p-5">
          <p className="text-sm font-extrabold">{tx(HOW_TITLE)}</p>
          <ol className="mt-3 space-y-2.5">
            {HOW_STEPS.map((step, i) => (
              <li key={step.en} className="flex items-start gap-1.5 text-sm leading-snug text-white/85">
                <span aria-hidden className="tnum shrink-0 font-bold text-white/60">
                  {i + 1} ·
                </span>
                <span>{tx(step)}</span>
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
        <h2 className="mt-7 text-[26px] font-extrabold leading-tight tracking-tight text-ink">
          {t("loginTitle")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t("loginSub")}</p>

        <motion.button
          type="button"
          onClick={quickEnter}
          disabled={busy}
          {...tap}
          className="mt-6 flex w-full items-center justify-center rounded-2xl bg-ink px-5 py-3.5 text-lg font-extrabold text-white shadow-card transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-80"
        >
          {quickLoading ? (
            <span aria-hidden className="skeleton my-1 block h-1.5 w-24 rounded-full" />
          ) : (
            t("loginCta")
          )}
        </motion.button>

        <div className="my-6 flex items-center gap-3">
          <span aria-hidden className="h-px flex-1 bg-line" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-muted">
            {t("or")}
          </span>
          <span aria-hidden className="h-px flex-1 bg-line" />
        </div>
      </motion.div>

      <motion.form
        key={shakeKey}
        onSubmit={manualSubmit}
        noValidate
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
        <label className="block">
          <span className="eyebrow text-muted">{t("phone")}</span>
          <input
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
              if (error === "phone") setError(null);
            }}
            inputMode="numeric"
            name="phone"
            autoComplete="tel"
            spellCheck={false}
            placeholder="9999999999"
            aria-invalid={error === "phone"}
            className={`tnum mt-1.5 w-full rounded-xl border bg-paper px-3 py-2.5 text-base font-bold text-ink outline-none transition-colors focus:border-indigo ${
              error === "phone" ? "border-berry" : "border-line"
            }`}
          />
        </label>

        <label className="mt-3 block">
          <span className="eyebrow text-muted">{t("mpin")}</span>
          <input
            value={mpin}
            onChange={(e) => {
              setMpin(e.target.value.replace(/\D/g, "").slice(0, 6));
              if (error === "mpin") setError(null);
            }}
            type="password"
            inputMode="numeric"
            name="mpin"
            maxLength={6}
            autoComplete="one-time-code"
            spellCheck={false}
            placeholder="••••"
            aria-invalid={error === "mpin"}
            className={`tnum mt-1.5 w-full rounded-xl border bg-paper px-3 py-2.5 text-base font-bold tracking-[0.3em] text-ink outline-none transition-colors focus:border-indigo ${
              error === "mpin" ? "border-berry" : "border-line"
            }`}
          />
        </label>

        {error && (
          <p role="alert" className="mt-2 text-xs font-bold text-berry">
            {t(error === "phone" ? "wrongPhone" : "wrongMpin")}
          </p>
        )}

        <div className="mt-3 rounded-xl border border-dashed border-line bg-paper px-3 py-2.5">
          <p className="eyebrow text-marigold">{t("demoCreds")}</p>
          <p className="tnum mt-1 text-sm font-bold text-ink">99999 99999 · 1234</p>
        </div>

        <motion.button
          type="submit"
          disabled={busy}
          {...tap}
          className="mt-4 flex w-full items-center justify-center rounded-2xl bg-ink px-5 py-3.5 font-extrabold text-white shadow-card transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-80"
        >
          {manualLoading ? (
            <span aria-hidden className="skeleton my-1 block h-1.5 w-24 rounded-full" />
          ) : (
            t("signIn")
          )}
        </motion.button>
      </motion.form>

      <p className="mt-6 text-center text-[11px] text-muted">{t("trendingSub")}</p>
      </div>
    </div>
  );
}
