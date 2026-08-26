"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Sheet from "@/components/ui/Sheet";
import { useApp } from "@/store/useApp";
import { useT } from "@/lib/i18n";
import { JOURNEY_BY_ID } from "@/data/journeys";
import { Bi, Lang } from "@/data/types";

type Phase = "idle" | "consent" | "recording" | "understanding" | "fallback";

type EventHint =
  | "had_baby"
  | "lost_job"
  | "moving_cities"
  | "retiring"
  | "death_in_family";

interface OkResp {
  ok: true;
  mock: boolean;
  event_hint: EventHint;
  confidence: number;
  transcript: string;
}

interface ErrResp {
  ok: false;
  reason: "no_key" | "none" | "low_confidence" | "upstream_error" | "invalid_audio";
  confidence?: number;
}

const JOURNEY_ID: Record<EventHint, string> = {
  had_baby: "new-parent",
  lost_job: "job-loss",
  moving_cities: "moving-cities",
  retiring: "retiring",
  death_in_family: "death-in-family",
};

const MIC_LABEL: Bi = { en: "Speak your situation", hi: "अपनी स्थिति बोलें" };

const BETA_NOTE: Bi = {
  en: "(voice beta · Hindi/Hinglish)",
  hi: "(voice beta · Hindi/Hinglish)",
};

const CONSENT_TITLE: Bi = { en: "Before the mic opens", hi: "माइक खोलने से पहले" };

const PURPOSE: Bi = {
  en: "Purpose: hear ONE sentence to suggest a journey card",
  hi: "उद्देश्य: एक वाक्य सुनकर यात्रा-कार्ड सुझाना",
};

const EXPIRY: Bi = {
  en: "Processed immediately in memory — gone when you close this page",
  hi: "तुरंत मेमोरी में प्रोसेस — यह पन्ना बंद करने पर मिट जाता है",
};

const REVOCATION: Bi = {
  en: "Nothing is recorded, stored, or sent as audio without this consent — deny anytime",
  hi: "इस सहमति के बिना कुछ भी रिकॉर्ड, संग्रहित या ऑडियो रूप में नहीं भेजा जाता — कभी भी मना करें",
};

const ALLOW: Bi = { en: "Allow microphone", hi: "माइक की अनुमति दें" };

const DENY: Bi = { en: "No thanks — pick from cards", hi: "नहीं धन्यवाद — कार्ड से चुनें" };

const AI_BADGE: Bi = { en: "AI-assisted · verify details", hi: "AI-सहायित · जानकारी जाँचें" };

const LISTENING: Bi = {
  en: "Listening… tap done when finished",
  hi: "सुन रहे हैं… पूरा होने पर दबाएँ",
};

const DONE_LABEL: Bi = { en: "Done speaking", hi: "बोलना पूरा हुआ" };

const UNDERSTANDING: Bi = { en: "Understanding…", hi: "समझ रहे हैं…" };

const FALLBACK_TEXT: Bi = {
  en: "Couldn't catch that — the cards below always work.",
  hi: "समझ नहीं आया — नीचे कार्ड हमेशा काम करते हैं",
};

const CLOSE: Bi = { en: "Close", hi: "बंद करें" };

function summaryFor(journeyId: string): Bi | null {
  const j = JOURNEY_BY_ID[journeyId];
  if (!j) return null;
  return {
    en: `${j.icon} ${j.planTitle.en}: ${j.subtitle.en}. Typical wait: ${
      j.pendingNote?.en ?? "most steps instant"
    }. Total about ${j.totalMin} minutes.`,
    hi: `${j.icon} ${j.planTitle.hi}: ${j.subtitle.hi}. ${
      j.pendingNote?.hi ?? "ज़्यादातर चरण तुरंत"
    }. कुल लगभग ${j.totalMin} मिनट।`,
  };
}

function speak(text: string, lang: Lang) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const target = lang === "hi" ? "hi-IN" : "en-IN";
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = target;
    utter.rate = 1;
    const voices = synth.getVoices();
    const prefix = lang === "hi" ? "hi" : "en";
    const norm = (l: string) => l.replace("_", "-").toLowerCase();
    const voice =
      voices.find((v) => norm(v.lang) === target.toLowerCase()) ??
      voices.find((v) => norm(v.lang).startsWith(prefix));
    if (voice) utter.voice = voice;
    synth.cancel();
    synth.speak(utter);
  } catch {}
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read-failed"));
    reader.onload = () => {
      const s = String(reader.result ?? "");
      const idx = s.indexOf(",");
      resolve(idx >= 0 ? s.slice(idx + 1) : "");
    };
    reader.readAsDataURL(blob);
  });
}

export default function VoiceSaarthi() {
  const router = useRouter();
  const { tx, lang } = useT();
  const reduceMotion = useApp((s) => s.a11y.reduceMotion);
  const [phase, setPhase] = useState<Phase>("idle");
  const sessionRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopTimerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const teardownMedia = () => {
    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    const rec = recorderRef.current;
    recorderRef.current = null;
    if (rec && rec.state !== "inactive") {
      try {
        rec.stop();
      } catch {}
    }
    const stream = streamRef.current;
    streamRef.current = null;
    if (stream) for (const track of stream.getTracks()) track.stop();
    chunksRef.current = [];
  };

  const cancelSession = () => {
    sessionRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    teardownMedia();
  };

  useEffect(() => {
    return () => cancelSession();
  }, []);

  const finishRecording = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") return;
    try {
      rec.stop();
    } catch {}
  };

  const submitAudio = async (sid: number, blob: Blob) => {
    setPhase("understanding");
    try {
      const base64 = await blobToBase64(blob);
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const timer = window.setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch("/api/voice-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audio: { mime: blob.type || "audio/webm", base64 } }),
        signal: ctrl.signal,
      });
      window.clearTimeout(timer);
      abortRef.current = null;
      const data = (await res.json()) as OkResp | ErrResp;
      if (sessionRef.current !== sid) return;
      const jid = data.ok ? JOURNEY_ID[data.event_hint] : undefined;
      if (!data.ok || !jid) throw new Error("no-match");
      const summary = summaryFor(jid);
      cancelSession();
      setPhase("idle");
      if (summary) {
        speak(summary[lang], lang);
        useApp.getState().toast(summary);
      }
      router.push(`/journey/${jid}`);
    } catch {
      if (sessionRef.current !== sid) return;
      cancelSession();
      setPhase("fallback");
    }
  };

  const startListening = async () => {
    const sid = ++sessionRef.current;
    let stream: MediaStream;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-mic-api");
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      if (sessionRef.current !== sid) return;
      setPhase("fallback");
      return;
    }
    if (sessionRef.current !== sid) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    streamRef.current = stream;
    let rec: MediaRecorder;
    try {
      const webm =
        typeof MediaRecorder !== "undefined" &&
        MediaRecorder.isTypeSupported &&
        MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";
      rec = webm ? new MediaRecorder(stream, { mimeType: webm }) : new MediaRecorder(stream);
    } catch {
      for (const track of stream.getTracks()) track.stop();
      streamRef.current = null;
      if (sessionRef.current !== sid) return;
      setPhase("fallback");
      return;
    }
    recorderRef.current = rec;
    chunksRef.current = [];
    rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
    };
    rec.onstop = () => {
      if (stopTimerRef.current !== null) {
        window.clearTimeout(stopTimerRef.current);
        stopTimerRef.current = null;
      }
      const live = streamRef.current;
      streamRef.current = null;
      if (live) for (const track of live.getTracks()) track.stop();
      if (sessionRef.current !== sid) return;
      const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
      chunksRef.current = [];
      void submitAudio(sid, blob);
    };
    try {
      rec.start();
    } catch {
      cancelSession();
      setPhase("fallback");
      return;
    }
    setPhase("recording");
    stopTimerRef.current = window.setTimeout(() => finishRecording(), 6000);
  };

  const dismiss = () => {
    cancelSession();
    setPhase("idle");
  };

  const sheetOpen = phase !== "idle";

  return (
    <>
      <button
        type="button"
        data-testid="voice-mic"
        onClick={() => setPhase("consent")}
        className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-line bg-card p-4 text-left shadow-card transition-colors hover:border-indigo/40"
      >
        <span
          aria-hidden
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo/10 text-xl"
        >
          🎙️
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold leading-snug text-ink">{tx(MIC_LABEL)}</span>
          <span className="mt-0.5 block text-[0.6875rem] leading-snug text-muted">
            {tx(BETA_NOTE)}
          </span>
        </span>
      </button>

      <Sheet open={sheetOpen} onClose={dismiss} label={tx(CONSENT_TITLE)}>
        {phase === "consent" && (
          <>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-base font-extrabold text-ink">{tx(CONSENT_TITLE)}</h2>
              <span className="shrink-0 rounded-full bg-amber/15 px-2 py-0.5 text-[0.5625rem] font-black tracking-wide text-ink">
                {tx(AI_BADGE)}
              </span>
            </div>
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
              onClick={() => void startListening()}
              data-testid="voice-allow"
              className="mt-5 w-full rounded-xl bg-ink py-3 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
            >
              🎙️ {tx(ALLOW)}
            </button>
            <button
              type="button"
              onClick={dismiss}
              data-testid="voice-deny"
              className="mt-2 w-full rounded-xl border border-line py-2.5 text-xs font-bold text-muted transition-colors hover:bg-paper"
            >
              {tx(DENY)}
            </button>
          </>
        )}

        {(phase === "recording" || phase === "understanding") && (
          <div role="status" aria-live="polite" className="py-2">
            <p className="text-center text-sm font-bold text-ink">
              {phase === "recording" ? tx(LISTENING) : tx(UNDERSTANDING)}
            </p>
            {phase === "recording" ? (
              <>
                <div className="mt-5 flex h-10 items-center justify-center gap-1.5">
                  {[0, 1, 2, 3, 4].map((i) =>
                    reduceMotion ? (
                      <span
                        key={i}
                        aria-hidden
                        className="w-1.5 rounded-full bg-marigold"
                        style={{ height: `${10 + ((i * 7) % 18)}px` }}
                      />
                    ) : (
                      <motion.span
                        key={i}
                        aria-hidden
                        className="w-1.5 rounded-full bg-marigold"
                        animate={{ scaleY: [0.35, 1, 0.55, 0.9, 0.35] }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: i * 0.12,
                        }}
                        style={{ height: 26 }}
                      />
                    )
                  )}
                </div>
                <button
                  type="button"
                  onClick={finishRecording}
                  data-testid="voice-done"
                  className="mt-5 w-full rounded-xl bg-ink py-3 text-sm font-bold text-white transition-opacity duration-150 hover:opacity-90"
                >
                  {tx(DONE_LABEL)}
                </button>
              </>
            ) : (
              <div className="mt-4 space-y-2.5">
                <div className="h-3 w-full animate-pulse rounded-full bg-line" />
                <div className="h-3 w-4/5 animate-pulse rounded-full bg-line" />
                <div className="h-3 w-3/5 animate-pulse rounded-full bg-line" />
              </div>
            )}
          </div>
        )}

        {phase === "fallback" && (
          <div data-testid="voice-fallback" role="alert">
            <p className="text-sm font-bold leading-snug text-ink">🤔 {tx(FALLBACK_TEXT)}</p>
            <button
              type="button"
              onClick={dismiss}
              className="mt-4 w-full rounded-xl border border-line py-2.5 text-xs font-bold text-muted transition-colors hover:bg-paper"
            >
              {tx(CLOSE)}
            </button>
          </div>
        )}
      </Sheet>
    </>
  );
}
