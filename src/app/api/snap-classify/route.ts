const GEMINI_KEYS = [1, 2, 3, 4, 5, 6]
  .map((i) => process.env[`GEMINI_API_KEY_${i}`] ?? "")
  .filter(Boolean);

const MODEL = "gemini-2.0-flash";
const ENDPOINT = (model: string, key: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

const EVENT_TYPES = ["had_baby", "lost_job", "moving_cities", "retiring", "death_in_family"] as const;
type EventType = (typeof EVENT_TYPES)[number];

const ENTITY_FIELDS: Record<EventType, string[]> = {
  had_baby: ["baby_dob", "baby_gender", "mother_name", "father_name", "hospital_reg"],
  lost_job: ["employer_name", "relieving_date", "uan"],
  moving_cities: ["new_address", "pincode", "district"],
  retiring: [],
  death_in_family: [],
};

export type SnapResult =
  | { ok: true; mock: boolean; event_type: EventType; confidence: number; entities: Record<string, string> }
  | { ok: false; reason: "no_key" | "low_confidence" | "unknown" | "invalid_image" | "upstream_error"; confidence?: number };

function respond(payload: SnapResult) {
  return Response.json(payload, { headers: { "Cache-Control": "no-store" } });
}

function demoResult(demo: string): SnapResult {
  switch (demo) {
    case "birth_letter":
      return {
        ok: true, mock: true, event_type: "had_baby", confidence: 0.94,
        entities: {
          baby_dob: "12 Aug 2026", baby_gender: "Male", mother_name: "Priya Sharma",
          father_name: "Rohan Sharma", hospital_reg: "DHS/SATNA/2026",
        },
      };
    case "electricity_letter":
      return {
        ok: true, mock: true, event_type: "moving_cities", confidence: 0.91,
        entities: { new_address: "HIG-24, Arera Colony, Bhopal", pincode: "462016", district: "Bhopal" },
      };
    case "termination_letter":
      return {
        ok: true, mock: true, event_type: "lost_job", confidence: 0.92,
        entities: { employer_name: "Sharma Textiles Pvt Ltd", relieving_date: "31 Jul 2026", uan: "XXXX-XXXX-72" },
      };
    case "pmmvy_letter":
      return {
        ok: true, mock: true, event_type: "had_baby", confidence: 0.93,
        entities: { baby_dob: "12 Aug 2026", mother_name: "Priya Sharma", hospital_reg: "DHS/SATNA/2026" },
      };
    case "epfo_letter":
      return {
        ok: true, mock: true, event_type: "lost_job", confidence: 0.9,
        entities: { employer_name: "Previous Employer", relieving_date: "30 Jun 2026", uan: "XXXX-XXXX-72" },
      };
    case "blurry":
      return { ok: false, reason: "low_confidence", confidence: 0.42 };
    default:
      return { ok: false, reason: "invalid_image" };
  }
}

function cleanEntities(eventType: EventType, raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const field of ENTITY_FIELDS[eventType]) {
    const v = (raw as Record<string, unknown>)[field];
    if (typeof v === "string" && v.trim()) out[field] = v.trim().slice(0, 120);
  }
  return out;
}

async function callGemini(parts: unknown[]): Promise<string | null> {
  const order = GEMINI_KEYS.map((k, i) => ({ k, i }))
    .sort(() => Math.random() - 0.5);
  for (const { k } of order) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(ENDPOINT(MODEL, k), {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0, maxOutputTokens: 300, responseMimeType: "application/json" },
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

const SNAP_PROMPT = `You are a classifier for Indian government letters. Look at the document image and respond ONLY as JSON: {"event_type":"had_baby|lost_job|moving_cities|retiring|death_in_family|unknown","confidence":<0..1>,"entities":{...}}. Event meanings: had_baby = birth certificate, hospital birth slip, maternity benefit (PMMVY) letter; lost_job = job termination, relieving letter, PF claim; moving_cities = address proof, electricity bill, change of address; retiring = pension, retirement, senior citizen documents; death_in_family = death certificate, family pension. If unclear, use "unknown" with low confidence. entities: for had_baby extract {baby_dob, baby_gender, mother_name, father_name, hospital_reg}; for lost_job extract {employer_name, relieving_date, uan}; for moving_cities extract {new_address, pincode, district}; for retiring and death_in_family use {}. Omit fields you cannot read. All values as plain strings.`;

export async function POST(req: Request): Promise<Response> {
  let body: { demo?: unknown; image?: unknown; mime?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return respond({ ok: false, reason: "invalid_image" });
  }

  const demo = typeof body.demo === "string" ? body.demo : undefined;
  const image = typeof body.image === "string" ? body.image : undefined;
  const mimeRaw = typeof body.mime === "string" ? body.mime.toLowerCase() : "";
  const mime = mimeRaw.startsWith("image/") ? mimeRaw.slice(6) : mimeRaw;

  if (demo !== undefined) return respond(demoResult(demo));

  if (image === undefined || image.length > 4_500_000 || !["jpeg", "png", "webp"].includes(mime)) {
    return respond({ ok: false, reason: "invalid_image" });
  }

  if (GEMINI_KEYS.length === 0) return respond({ ok: false, reason: "no_key" });

  const text = await callGemini([
    { text: SNAP_PROMPT },
    { inline_data: { mime_type: `image/${mime}`, data: image } },
  ]);
  if (!text) return respond({ ok: false, reason: "upstream_error" });

  let parsed: { event_type?: unknown; confidence?: unknown; entities?: unknown };
  try {
    parsed = JSON.parse(text);
  } catch {
    return respond({ ok: false, reason: "upstream_error" });
  }

  const eventType = parsed.event_type;
  const rawConf = Number(parsed.confidence);
  if (typeof eventType !== "string" || !Number.isFinite(rawConf)) {
    return respond({ ok: false, reason: "upstream_error" });
  }
  const confidence = Math.min(1, Math.max(0, rawConf));

  if (eventType === "unknown" || !EVENT_TYPES.includes(eventType as EventType)) {
    return respond({ ok: false, reason: "unknown", confidence });
  }
  if (confidence < 0.7) return respond({ ok: false, reason: "low_confidence", confidence });

  const et = eventType as EventType;
  return respond({
    ok: true,
    mock: false,
    event_type: et,
    confidence,
    entities: cleanEntities(et, parsed.entities),
  });
}

export async function GET(): Promise<Response> {
  return Response.json({ ok: false, reason: "invalid_image" }, { headers: { "Cache-Control": "no-store" } });
}
