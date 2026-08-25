const GEMINI_KEYS = [1, 2, 3, 4, 5, 6]
  .map((i) => process.env[`GEMINI_API_KEY_${i}`] ?? "")
  .filter(Boolean);

const MODEL = "gemini-2.0-flash";
const ENDPOINT = (key: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`;

export type ExplainResult = {
  ok: true;
  mock: boolean;
  explanation: string;
  fixSteps: string[];
  ruleRef: string;
};

function respond(payload: ExplainResult) {
  return Response.json(payload, { headers: { "Cache-Control": "no-store" } });
}

function staticExplanation(
  status: string,
  deptShort: string,
  slaDays: number,
  serviceEn: string
): ExplainResult {
  const ruleRef = `seed:${serviceEn} · dept=${deptShort} · slaDays=${slaDays} · status=${status}`;
  if (status === "external_pending") {
    return {
      ok: true,
      mock: true,
      explanation: `Your application reached ${deptShort} and is in their verification queue. The seed rule for this service sets a typical verification window of ${slaDays} days, and no action is needed from you while it waits.`,
      fixSteps: [
        `Wait ${slaDays} days — the department verifies on its own timeline.`,
        "Keep the acknowledgement number handy in Documents in case you visit the office.",
      ],
      ruleRef,
    };
  }
  if (status === "submitted") {
    return {
      ok: true,
      mock: true,
      explanation: `Your submission is logged with ${deptShort}. It now moves through their internal checks before approval.`,
      fixSteps: [
        "Track progress here — the status chip updates as the department acts.",
        "No documents are needed from you right now.",
      ],
      ruleRef,
    };
  }
  return {
    ok: true,
    mock: true,
    explanation: `Status "${status}" means the department has the application and is processing it under its standard ${slaDays}-day window.`,
    fixSteps: [
      "Nothing to do right now — watch this space for updates.",
      "Use Documents if you need the acknowledgement number.",
    ],
    ruleRef,
  };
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
          generationConfig: { temperature: 0.2, maxOutputTokens: 200, responseMimeType: "application/json" },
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

export async function POST(req: Request): Promise<Response> {
  let body: {
    status?: unknown;
    deptShort?: unknown;
    slaDays?: unknown;
    serviceEn?: unknown;
    lang?: unknown;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return respond(staticExplanation("external_pending", "the department", 7, "unknown-service"));
  }

  const status = typeof body.status === "string" ? body.status.slice(0, 40) : "external_pending";
  const deptShort = typeof body.deptShort === "string" ? body.deptShort.slice(0, 80) : "the department";
  const slaDays = Number.isFinite(Number(body.slaDays)) ? Number(body.slaDays) : 7;
  const serviceEn = typeof body.serviceEn === "string" ? body.serviceEn.slice(0, 80) : "unknown-service";
  const lang = body.lang === "hi" ? "hi" : "en";

  if (GEMINI_KEYS.length === 0) return respond(staticExplanation(status, deptShort, slaDays, serviceEn));

  const prompt = `Explain an Indian government application status in plain language for a citizen. Status: "${status}". Department: ${deptShort}. Seed rule context (the ONLY facts you may use): typical verification window is ${slaDays} days; service is ${serviceEn}. Language: ${lang === "hi" ? "Hindi (Devanagari)" : "simple English"}. Respond ONLY as JSON: {"explanation":"2 sentences max","fixSteps":["step 1","step 2"]}. fixSteps = exactly 2 short practical next actions. Never invent rules, dates, or amounts beyond the seed context.`;

  const text = await callGemini([{ text: prompt }]);
  if (!text) return respond(staticExplanation(status, deptShort, slaDays, serviceEn));

  try {
    const parsed = JSON.parse(text) as { explanation?: unknown; fixSteps?: unknown };
    const explanation = typeof parsed.explanation === "string" ? parsed.explanation.slice(0, 500) : "";
    const fixSteps = Array.isArray(parsed.fixSteps)
      ? parsed.fixSteps.filter((s): s is string => typeof s === "string").slice(0, 2)
      : [];
    if (!explanation || fixSteps.length !== 2) {
      return respond(staticExplanation(status, deptShort, slaDays, serviceEn));
    }
    return respond({
      ok: true,
      mock: false,
      explanation,
      fixSteps,
      ruleRef: `seed:${serviceEn} · dept=${deptShort} · slaDays=${slaDays} · status=${status}`,
    });
  } catch {
    return respond(staticExplanation(status, deptShort, slaDays, serviceEn));
  }
}
