const GEMINI_KEYS = [1, 2, 3, 4, 5, 6]
  .map((i) => process.env[`GEMINI_API_KEY_${i}`] ?? "")
  .filter(Boolean);

const MODEL = "gemini-2.0-flash";
const ENDPOINT = (key: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`;

const EVENT_HINTS = ["had_baby", "lost_job", "moving_cities", "retiring", "death_in_family"] as const;
type EventHint = (typeof EVENT_HINTS)[number];

export type VoiceResult =
  | { ok: true; mock: boolean; event_hint: EventHint; confidence: number; transcript: string }
  | { ok: false; reason: "no_key" | "none" | "low_confidence" | "upstream_error" | "invalid_audio"; confidence?: number };

function respond(payload: VoiceResult) {
  return Response.json(payload, { headers: { "Cache-Control": "no-store" } });
}

function demoResult(demo: string): VoiceResult {
  switch (demo) {
    case "voice_birth":
      return { ok: true, mock: true, event_hint: "had_baby", confidence: 0.95, transcript: "mere ghar bachcha hua hai" };
    case "voice_job":
      return { ok: true, mock: true, event_hint: "lost_job", confidence: 0.93, transcript: "meri naukri chali gayi" };
    case "voice_none":
      return { ok: false, reason: "none", confidence: 0.3 };
    default:
      return { ok: false, reason: "invalid_audio" };
  }
}

async function callGemini(parts: unknown[]): Promise<string | null> {
  const order = GEMINI_KEYS.map((k) => ({ k })).sort(() => Math.random() - 0.5);
  for (const { k } of order) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(ENDPOINT(k), {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0, maxOutputTokens: 120, responseMimeType: "application/json" },
        }),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    } catch {
      continue;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

const VOICE_PROMPT = `A citizen says one sentence about their life situation in Hindi, Hinglish or English. Classify into EXACTLY ONE life event. Respond ONLY as JSON: {"event_hint":"had_baby|lost_job|moving_cities|retiring|death_in_family|none","confidence":<0..1>,"transcript":"<best-effort romanised transcript>"}. had_baby = new baby, birth, delivery, maternity; lost_job = job loss, naukri gayi, fired, retrenchment, PF withdrawal; moving_cities = shifting city, naya shehar, address change, relocation; retiring = retirement, pension, seva nivritti; death_in_family = death in family, mrityu, family pension. If it matches nothing, use "none" with confidence below 0.5.`;

export async function POST(req: Request): Promise<Response> {
  let body: { demo?: unknown; transcript?: unknown; audio?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return respond({ ok: false, reason: "invalid_audio" });
  }

  const demo = typeof body.demo === "string" ? body.demo : undefined;
  if (demo !== undefined) return respond(demoResult(demo));

  const transcript = typeof body.transcript === "string" ? body.transcript.slice(0, 500) : "";
  const audio = body.audio as { mime?: unknown; base64?: unknown } | undefined;
  const audioMime = typeof audio?.mime === "string" ? audio.mime : "";
  const audioB64 = typeof audio?.base64 === "string" ? audio.base64 : "";

  const audioOk =
    audioB64.length > 0 && audioB64.length < 4_500_000 && /^audio\//(audioMime || "").length > 0;

  if (!transcript && !audioOk) return respond({ ok: false, reason: "invalid_audio" });
  if (GEMINI_KEYS.length === 0) return respond({ ok: false, reason: "no_key" });

  const parts: unknown[] = [{ text: VOICE_PROMPT }];
  if (transcript) parts.push({ text: `Utterance: "${transcript}"` });
  if (audioOk) parts.push({ inline_data: { mime_type: audioMime, data: audioB64 } });

  const text = await callGemini(parts);
  if (!text) return respond({ ok: false, reason: "upstream_error" });

  let parsed: { event_hint?: unknown; confidence?: unknown; transcript?: unknown };
  try {
    parsed = JSON.parse(text);
  } catch {
    return respond({ ok: false, reason: "upstream_error" });
  }

  const hint = parsed.event_hint;
  const rawConf = Number(parsed.confidence);
  if (typeof hint !== "string" || !Number.isFinite(rawConf)) {
    return respond({ ok: false, reason: "upstream_error" });
  }
  const confidence = Math.min(1, Math.max(0, rawConf));
  const outTranscript =
    typeof parsed.transcript === "string" ? parsed.transcript.slice(0, 200) : transcript;

  if (hint === "none" || !EVENT_HINTS.includes(hint as EventHint)) {
    return respond({ ok: false, reason: "none", confidence });
  }
  if (confidence < 0.7) return respond({ ok: false, reason: "low_confidence", confidence });

  return respond({
    ok: true,
    mock: false,
    event_hint: hint as EventHint,
    confidence,
    transcript: outTranscript,
  });
}

export async function GET(): Promise<Response> {
  return Response.json({ ok: false, reason: "invalid_audio" }, { headers: { "Cache-Control": "no-store" } });
}
