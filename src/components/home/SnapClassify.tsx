"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import Sheet from "@/components/ui/Sheet";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import useRevealScroll from "@/lib/useReveal";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { Bi } from "@/data/types";

export interface SnapSuggestion {
  eventType: string;
  cardKey: string;
  confidence: number;
  hints: string[];
  mock: boolean;
}

type EventType =
  | "had_baby"
  | "lost_job"
  | "moving_cities"
  | "retiring"
  | "death_in_family";

type DemoId = "birth_letter" | "electricity_letter" | "termination_letter" | "blurry";

type FailReason =
  | "no_key"
  | "low_confidence"
  | "unknown"
  | "invalid_image"
  | "upstream_error";

interface OkResp {
  ok: true;
  mock: boolean;
  event_type: EventType;
  confidence: number;
  entities: Record<string, string>;
}

interface ErrResp {
  ok: false;
  reason: FailReason;
  confidence?: number;
}

const CARD_KEY: Record<EventType, string> = {
  had_baby: "new-parent",
  lost_job: "job-loss",
  moving_cities: "moving-cities",
  retiring: "retiring",
  death_in_family: "death-in-family",
};

const FIELD_ORDER: Record<EventType, string[]> = {
  had_baby: ["baby_dob", "baby_gender", "mother_name", "father_name", "hospital_reg"],
  lost_job: ["employer_name", "relieving_date", "uan"],
  moving_cities: ["new_address", "pincode", "district"],
  retiring: [],
  death_in_family: [],
};

const FIELD_LABEL: Record<string, Bi> = {
  baby_dob: { en: "Baby's date of birth", hi: "शिशु की जन्म तिथि" },
  baby_gender: { en: "Baby's gender", hi: "शिशु का लिंग" },
  mother_name: { en: "Mother's name", hi: "माता का नाम" },
  father_name: { en: "Father's name", hi: "पिता का नाम" },
  hospital_reg: { en: "Hospital registration no.", hi: "अस्पताल पंजीयन संख्या" },
  employer_name: { en: "Employer's name", hi: "नियोक्ता का नाम" },
  relieving_date: { en: "Relieving date", hi: "नौकरी छूटने की तिथि" },
  uan: { en: "UAN (PF account)", hi: "यूएएन (पीएफ खाता)" },
  new_address: { en: "New address", hi: "नया पता" },
  pincode: { en: "Pincode", hi: "पिनकोड" },
  district: { en: "District", hi: "ज़िला" },
};

const OPEN_LABEL: Bi = {
  en: "Snap a letter, we'll find your journey",
  hi: "पत्र की फोटो भेजें, हम आपकी यात्रा ढूंढ देंगे",
};

const PRIVACY: Bi = {
  en: "Read once in memory · never saved · never submitted",
  hi: "मेमोरी में एक बार पढ़ा · कभी सेव नहीं · कभी जमा नहीं",
};

const CONSENT_TITLE: Bi = {
  en: "Before your camera opens",
  hi: "कैमरा खोलने से पहले",
};

const PURPOSE: Bi = {
  en: "Purpose: read this one letter to suggest a journey card",
  hi: "उद्देश्य: एक यात्रा कार्ड सुझाने के लिए सिर्फ़ यही एक पत्र पढ़ना",
};

const EXPIRY: Bi = {
  en: "Processed immediately in memory — expires when you close this page",
  hi: "मेमोरी में तुरंत प्रोसेस — यह पन्ना बंद करते ही समाप्त",
};

const REVOCATION: Bi = {
  en: "Nothing is stored, logged, or submitted — deny anytime",
  hi: "कुछ भी सेव, लॉग या जमा नहीं — कभी भी मना करें",
};

const ALLOW: Bi = { en: "Allow camera", hi: "कैमरे की अनुमति दें" };

const DENY: Bi = { en: "No thanks — pick from cards", hi: "नहीं धन्यवाद — कार्ड से चुनें" };

const TAKE_PHOTO: Bi = { en: "Take / choose photo", hi: "फोटो लें / चुनें" };

const OR_DEMO: Bi = { en: "or try a demo letter", hi: "या डेमो पत्र आज़माएँ" };

const READING: Bi = { en: "Reading your letter…", hi: "आपका पत्र पढ़ा जा रहा है…" };

const AI_BADGE: Bi = { en: "AI-assisted · verify details", hi: "एआई-सहायता · जानकारी जाँचें" };

const REVIEW_TITLE: Bi = { en: "Check what we read", hi: "जो पढ़ा वह जाँचें" };

const DECLINE_REVIEW: Bi = { en: "No — pick from cards", hi: "नहीं — कार्ड से चुनें" };

const CONFIRMED_TOAST: Bi = {
  en: "Confirmed · your journey is pre-filled",
  hi: "पुष्टि हुई · आपकी यात्रा भरी हुई है",
};

const FB_TITLE: Bi = {
  en: "Couldn't read it — pick your situation",
  hi: "पढ़ नहीं पाए — अपनी स्थिति चुनें",
};

const DEMOS: { demo: DemoId; img: string; label: Bi; testid: string }[] = [
  {
    demo: "birth_letter",
    img: "/demo/letter-birth.svg",
    label: { en: "Birth slip", hi: "जन्म पर्ची" },
    testid: "snap-demo-birth",
  },
  {
    demo: "electricity_letter",
    img: "/demo/letter-electricity.svg",
    label: { en: "Electricity bill", hi: "बिजली बिल" },
    testid: "snap-demo-electricity",
  },
  {
    demo: "termination_letter",
    img: "/demo/letter-termination.svg",
    label: { en: "Termination letter", hi: "नौकरी छूटने का पत्र" },
    testid: "snap-demo-termination",
  },
  {
    demo: "blurry",
    img: "/demo/letter-blurry.svg",
    label: { en: "Blurry letter", hi: "धुंधला पत्र" },
    testid: "snap-demo-blurry",
  },
];

async function fileToBase64(file: File): Promise<{ base64: string; mime: string }> {
  const bitmap = await createImageBitmap(file);
  const maxDim = Math.max(bitmap.width, bitmap.height);
  const scale = Math.min(1, 1024 / maxDim);
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no-canvas");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  const idx = dataUrl.indexOf(",");
  return { base64: idx >= 0 ? dataUrl.slice(idx + 1) : "", mime: "image/jpeg" };
}

interface ReviewState {
  eventType: EventType;
  cardKey: string;
  confidence: number;
  mock: boolean;
}

export default function SnapClassify({
  onSuggest,
}: {
  onSuggest: (s: SnapSuggestion) => void;
}) {
  const { lang, tx } = useT();
  const [phase, setPhase] = useState<"idle" | "consent" | "capture" | "processing" | "review">("idle");
  const [fallback, setFallback] = useState<{ reason: FailReason; pct: number } | null>(null);
  const fallbackRef = useRevealScroll<HTMLDivElement>(fallback ? fallback.reason : null, "center");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewState | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [confirmedRows, setConfirmedRows] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewObjRef = useRef<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (previewObjRef.current) URL.revokeObjectURL(previewObjRef.current);
      if (closeTimerRef.current != null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const clearPreview = () => {
    if (previewObjRef.current) {
      URL.revokeObjectURL(previewObjRef.current);
      previewObjRef.current = null;
    }
    setPreviewUrl(null);
  };

  const fail = (reason: FailReason, confidence?: number) => {
    setPhase("idle");
    setFallback({ reason, pct: confidence != null ? Math.round(confidence * 100) : 42 });
  };

  const submit = async (payload: { demo?: DemoId; image?: string; mime?: string }) => {
    setPhase("processing");
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const timer = window.setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch("/api/snap-classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      const data = (await res.json()) as OkResp | ErrResp;
      if (data.ok && data.confidence >= 0.7) {
        const cardKey = CARD_KEY[data.event_type];
        const fields = FIELD_ORDER[data.event_type];
        const next: Record<string, string> = {};
        for (const k of fields) next[k] = data.entities[k] ?? "";
        setDraft(next);
        setConfirmedRows(false);
        setReview({
          eventType: data.event_type,
          cardKey,
          confidence: data.confidence,
          mock: data.mock,
        });
        setPhase("review");
      } else if (data.ok) {
        fail("low_confidence", data.confidence);
      } else {
        fail(data.reason, data.confidence);
      }
    } catch {
      fail("upstream_error");
    } finally {
      window.clearTimeout(timer);
      abortRef.current = null;
      clearPreview();
    }
  };

  const onPickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || phase === "processing") return;
    try {
      clearPreview();
      previewObjRef.current = URL.createObjectURL(file);
      setPreviewUrl(previewObjRef.current);
    } catch {
      setPreviewUrl(null);
    }
    try {
      const { base64, mime } = await fileToBase64(file);
      await submit({ image: base64, mime });
    } catch {
      fail("invalid_image");
    }
  };

  const runDemo = (demo: DemoId) => {
    if (phase !== "processing") void submit({ demo });
  };

  const confirmReview = () => {
    if (!review || confirmedRows) return;
    const entities: Record<string, string> = {};
    for (const [k, v] of Object.entries(draft)) {
      const val = v.trim();
      if (val) entities[k] = val.slice(0, 120);
    }
    useApp.getState().setSnapSeed(review.cardKey, entities);
    setConfirmedRows(true);
    closeTimerRef.current = window.setTimeout(() => {
      onSuggest({
        eventType: review.eventType,
        cardKey: review.cardKey,
        confidence: review.confidence,
        hints: [],
        mock: review.mock,
      });
      useApp.getState().toast(CONFIRMED_TOAST);
      closeTimerRef.current = null;
      setReview(null);
      setConfirmedRows(false);
      setPhase("idle");
    }, 700);
  };

  const cancelReview = () => {
    if (closeTimerRef.current != null) return;
    setReview(null);
    setConfirmedRows(false);
    setPhase("idle");
  };

  const fbSub = fallback
    ? fallback.reason === "low_confidence"
      ? ({
          en: `The photo wasn't clear enough (${fallback.pct}%). The cards below always work.`,
          hi: `फोटो साफ़ नहीं थी (${fallback.pct}%). नीचे के कार्ड हमेशा काम करते हैं.`,
        } as Bi)
      : fallback.reason === "no_key"
        ? ({
            en: "Classifier not configured on this deployment — the cards below always work.",
            hi: "इस डिप्लॉयमेंट पर वर्गीकारक कॉन्फ़िगर नहीं है — नीचे के कार्ड हमेशा काम करते हैं.",
          } as Bi)
        : ({
            en: "Something went wrong reading it. The cards below always work.",
            hi: "इसे पढ़ने में कुछ गड़बड़ हुई। नीचे के कार्ड हमेशा काम करते हैं.",
          } as Bi)
    : null;

  const reviewJourney = review ? JOURNEY_BY_ID[review.cardKey] : null;
  const suggestedLine = review
    ? `${lang === "hi" ? "सुझाव" : "Suggested"}: ${tx(
        JOURNEY_BY_ID[review.cardKey]?.cardTitle ?? { en: "", hi: "" }
      )} · ${Math.round(review.confidence * 100)}%${review.mock ? (lang === "hi" ? " · मॉक" : " · mock") : ""}`
    : "";
  const confirmLabel = reviewJourney
    ? lang === "hi"
      ? `पुष्टि करें और ${tx(reviewJourney.planTitle)} शुरू करें`
      : `Confirm & start ${tx(reviewJourney.planTitle)}`
    : "";

  return (
    <>
      {fallback && fbSub && (
        <div
          ref={fallbackRef}
          data-testid="snap-fallback"
          role="status"
          className="mt-5 rounded-2xl border border-amber/50 bg-amber/10 p-4 shadow-card"
        >
          <p className="text-sm font-bold text-ink">🤔 {tx(FB_TITLE)}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{tx(fbSub)}</p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setPhase("consent")}
        data-testid="snap-open"
        className="mt-5 flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-4 text-left shadow-card transition-colors hover:border-marigold/60"
      >
        <span
          aria-hidden
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-marigold/15 text-xl"
        >
          📸
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold leading-snug text-ink">{tx(OPEN_LABEL)}</span>
          <span className="mt-0.5 block text-[0.6875rem] leading-snug text-muted">{tx(PRIVACY)}</span>
        </span>
      </button>

      <Sheet open={phase === "consent"} onClose={() => setPhase("idle")} label={tx(CONSENT_TITLE)}>
        <h2 className="text-base font-extrabold text-ink">{tx(CONSENT_TITLE)}</h2>
        <ul className="mt-3 space-y-2.5">
          {[PURPOSE, EXPIRY, REVOCATION].map((line) => (
            <li key={line.en} className="flex gap-2.5">
              <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo" />
              <span className="text-xs leading-relaxed text-muted">{tx(line)}</span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setPhase("capture")}
          data-testid="snap-allow"
          className="mt-5 w-full rounded-xl bg-ink py-3 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
        >
          {tx(ALLOW)}
        </button>
        <button
          type="button"
          onClick={() => setPhase("idle")}
          data-testid="snap-deny"
          className="mt-2 w-full rounded-xl border border-line py-2.5 text-xs font-bold text-muted transition-colors hover:bg-paper"
        >
          {tx(DENY)}
        </button>
      </Sheet>

      <Sheet
        open={phase === "capture" || phase === "processing"}
        onClose={() => (phase === "processing" ? undefined : setPhase("idle"))}
        label={phase === "processing" ? tx(READING) : tx(TAKE_PHOTO)}
      >
        {phase === "capture" && (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              data-testid="snap-camera-input"
              onChange={(e) => void onPickFile(e)}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3.5 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
            >
              📷 {tx(TAKE_PHOTO)}
            </button>
            <p className="mt-2 flex justify-center">
              <span className="rounded-full border border-amber/60 bg-amber/10 px-2.5 py-1 text-[0.5625rem] font-black uppercase tracking-wide text-muted">
                ✨ {tx(AI_BADGE)}
              </span>
            </p>
            <div className="my-4 flex items-center gap-3">
              <span aria-hidden className="h-px flex-1 bg-line" />
              <span className="text-[0.625rem] font-bold uppercase tracking-widest text-muted">
                {tx(OR_DEMO)}
              </span>
              <span aria-hidden className="h-px flex-1 bg-line" />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {DEMOS.map((d) => (
                <button
                  key={d.demo}
                  type="button"
                  onClick={() => runDemo(d.demo)}
                  data-testid={d.testid}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-card p-2 transition-colors hover:border-indigo/40"
                >
                  <img src={d.img} alt="" aria-hidden width={40} height={52} className="rounded-sm" />
                  <span className="text-center text-[0.5625rem] font-bold leading-tight text-muted">
                    {tx(d.label)}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {phase === "processing" && (
          <div role="status" aria-live="polite">
            {previewUrl && (
              <img
                src={previewUrl}
                alt=""
                aria-hidden
                className="mx-auto mb-3 h-24 w-auto rounded-lg border border-line object-contain"
              />
            )}
            <p className="text-center text-sm font-bold text-ink">{tx(READING)}</p>
            <div className="mt-4 space-y-2.5">
              <div className="h-3 w-full animate-pulse rounded-full bg-line" />
              <div className="h-3 w-4/5 animate-pulse rounded-full bg-line" />
              <div className="h-3 w-3/5 animate-pulse rounded-full bg-line" />
            </div>
          </div>
        )}
      </Sheet>

      <Sheet
        open={phase === "review"}
        onClose={cancelReview}
        label={review ? `${tx(REVIEW_TITLE)} · ${suggestedLine}` : tx(REVIEW_TITLE)}
      >
        <div data-testid="entity-review">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-base font-extrabold leading-snug text-ink">{tx(REVIEW_TITLE)}</h2>
            <span className="shrink-0 rounded-full border border-amber/60 bg-amber/15 px-2.5 py-1 text-[0.5625rem] font-black uppercase tracking-wide text-ink">
              ✨ {tx(AI_BADGE)}
            </span>
          </div>
          {review && (
            <p className="tnum mt-2 text-xs font-bold text-marigold">{suggestedLine}</p>
          )}
          {review && FIELD_ORDER[review.eventType].length > 0 && (
            <div className="mt-3 space-y-2.5">
              {FIELD_ORDER[review.eventType].map((k) => (
                <label
                  key={k}
                  className={`block rounded-xl border px-3.5 py-2.5 transition-colors ${
                    confirmedRows ? "border-leaf bg-leaf/10" : "border-marigold bg-marigold/10"
                  }`}
                >
                  <span className="mb-1 block text-[0.6875rem] font-bold uppercase tracking-wider text-muted">
                    {confirmedRows ? "✓ " : ""}
                    {tx(FIELD_LABEL[k])}
                  </span>
                  <input
                    data-testid={`entity-field-${k}`}
                    value={draft[k] ?? ""}
                    onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))}
                    aria-label={tx(FIELD_LABEL[k])}
                    autoComplete="off"
                    dir={lang === "hi" ? "auto" : undefined}
                    className="w-full bg-transparent text-[0.9375rem] font-semibold text-ink outline-none"
                  />
                </label>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={confirmReview}
            disabled={!review || confirmedRows}
            data-testid="entity-confirm"
            className="mt-4 w-full rounded-xl bg-ink py-3 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90 disabled:cursor-default disabled:opacity-70"
          >
            ✓ {confirmLabel}
          </button>
          <button
            type="button"
            onClick={cancelReview}
            className="mt-2 w-full rounded-xl border border-line py-2.5 text-xs font-bold text-muted transition-colors hover:bg-paper"
          >
            {tx(DECLINE_REVIEW)}
          </button>
        </div>
      </Sheet>
    </>
  );
}
