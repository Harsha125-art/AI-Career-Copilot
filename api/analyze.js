// Vercel Serverless Function: POST /api/analyze
// Keeps GEMINI_API_KEY hidden on the server via Vercel Environment Variables.

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-helium";
const ALLOWED_MODELS = new Set([
  "gemini-helium",
  "gemini-4-hydrogen",
  "gemini-4-neon",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite"
]);

const MAX_TEXT_LENGTH = 40000;
const MAX_PROMPT_LENGTH = 12000;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    detected_role: {
      type: "string",
      description: "Target job title extracted from the job description."
    },
    ats_score: {
      type: "integer",
      description: "Realistic ATS match score from 0 to 100."
    },
    score_breakdown: {
      type: "object",
      properties: {
        keywords: { type: "integer", description: "0-100 keyword match score" },
        skills: { type: "integer", description: "0-100 technical/role skills score" },
        experience: { type: "integer", description: "0-100 relevant experience & quantified impact score" },
        formatting: { type: "integer", description: "0-100 clarity, structure & ATS readability score" }
      },
      required: ["keywords", "skills", "experience", "formatting"]
    },
    summary: {
      type: "string",
      description: "2-3 sentence specific, evidence-backed overall assessment."
    },
    strengths: {
      type: "array",
      items: { type: "string" },
      description: "3-5 specific strengths referencing resume details."
    },
    matched_keywords: {
      type: "array",
      items: { type: "string" },
      description: "Important job description keywords clearly present in the resume."
    },
    missing_keywords: {
      type: "array",
      items: { type: "string" },
      description: "Important job description keywords genuinely absent from the resume."
    },
    improvements: {
      type: "array",
      items: { type: "string" },
      description: "3-5 concrete, actionable changes the candidate can make right away."
    },
    skill_gaps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          skill: { type: "string" },
          priority: { type: "string", enum: ["High", "Medium", "Low"] },
          recommendation: { type: "string" }
        },
        required: ["skill", "priority", "recommendation"]
      },
      description: "2-4 prioritized skill gaps with practical ways to close them."
    },
    rewritten_bullets: {
      type: "array",
      items: {
        type: "object",
        properties: {
          before: { type: "string", description: "A weak or generic line from the resume (or summarized gap)." },
          after: { type: "string", description: "Stronger ATS-optimized rewrite with action verb and measurable placeholder or metric." },
          why: { type: "string", description: "Short reason this rewrite performs better." }
        },
        required: ["before", "after", "why"]
      },
      description: "2-3 high-impact before/after bullet point rewrites."
    },
    salary_estimate: {
      type: "object",
      properties: {
        range: { type: "string", description: "Rough market range with currency inferred from JD location or INR/USD, e.g. '₹12L – ₹18L / yr' or '$110K – $140K / yr'." },
        confidence: { type: "string", enum: ["Low", "Medium", "High"] },
        note: { type: "string", description: "1 sentence caveat explaining assumptions (location, seniority, market)." }
      },
      required: ["range", "confidence", "note"]
    },
    interview_questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          tip: { type: "string" }
        },
        required: ["question", "tip"]
      },
      description: "3 likely interview questions tailored to this resume and job description."
    }
  },
  required: [
    "detected_role",
    "ats_score",
    "score_breakdown",
    "summary",
    "strengths",
    "matched_keywords",
    "missing_keywords",
    "improvements",
    "skill_gaps",
    "rewritten_bullets",
    "salary_estimate",
    "interview_questions"
  ]
};

function extractInteractionText(data) {
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (step?.type === "model_output") {
      const content = Array.isArray(step.content) ? step.content : [];
      const partTexts = content
        .filter((item) => item?.type === "text" && typeof item.text === "string")
        .map((item) => item.text);
      if (partTexts.length > 0) return partTexts.join("");
    }
  }
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text;
  }
  if (Array.isArray(data?.outputs)) {
    const outTexts = data.outputs
      .filter((item) => item?.type === "text" && typeof item.text === "string")
      .map((item) => item.text);
    if (outTexts.length > 0) return outTexts.join("");
  }
  return "";
}

function parseJsonSafe(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const tryParse = (str) => {
    try {
      const obj = JSON.parse(str);
      if (obj && typeof obj === "object" && obj.ats_score !== undefined) {
        const scoreNum = Number(obj.ats_score);
        if (Number.isFinite(scoreNum)) obj.ats_score = scoreNum;
      }
      return obj;
    } catch {
      return null;
    }
  };
  const direct = tryParse(cleaned);
  if (direct) return direct;
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return tryParse(cleaned.slice(start, end + 1));
  }
  return null;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  // Lightweight status check (never exposes the key)
  if (req.method === "GET") {
    const configured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
    return res.status(200).json({
      configured,
      model: ALLOWED_MODELS.has(DEFAULT_MODEL) ? DEFAULT_MODEL : "gemini-helium"
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(503).json({
      code: "SERVER_KEY_MISSING",
      error: "GEMINI_API_KEY is not configured in Vercel Environment Variables yet."
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON request body." });
    }
  }

  const resume = typeof body?.resume === "string" ? body.resume.trim() : "";
  const jobDesc = typeof body?.jobDesc === "string" ? body.jobDesc.trim() : "";
  const systemPrompt = typeof body?.systemPrompt === "string" ? body.systemPrompt.trim() : "";
  const language = body?.language === "hi" ? "hi" : "en";
  const requestedModel = typeof body?.model === "string" ? body.model.trim() : "";
  const model = ALLOWED_MODELS.has(requestedModel)
    ? requestedModel
    : ALLOWED_MODELS.has(DEFAULT_MODEL)
      ? DEFAULT_MODEL
      : "gemini-helium";

  if (!resume || !jobDesc) {
    return res.status(400).json({ error: "Both resume and jobDesc are required." });
  }
  if (resume.length < 50 || jobDesc.length < 50) {
    return res.status(400).json({ error: "Resume and job description must each be at least 50 characters." });
  }
  if (resume.length > MAX_TEXT_LENGTH || jobDesc.length > MAX_TEXT_LENGTH) {
    return res.status(413).json({ error: "Input exceeds maximum allowed length (40,000 characters per field)." });
  }
  if (systemPrompt.length > MAX_PROMPT_LENGTH) {
    return res.status(400).json({ error: "System prompt is too long (max 12,000 characters)." });
  }

  const languageDirective =
    language === "hi"
      ? "\n\nLANGUAGE REQUIREMENT: Write all human-readable string values (summary, strengths, improvements, skill_gaps recommendations, rewritten_bullets, salary_estimate note, interview_questions) in clear, natural Hindi (Devanagari script), while keeping technical terms, programming languages, tool names, and ATS keywords from the job description in their original English form where appropriate. Keep all JSON keys strictly in English."
      : "";

  const userInput = `RESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDesc}\n\nAnalyze strictly based on the text provided above and return the structured JSON object.`;

  const isRetryableError = (status, msg) =>
    status === 429 ||
    status === 500 ||
    status === 503 ||
    status === 504 ||
    /high demand|overloaded|unavailable|try again later|temporarily|resource_exhausted/i.test(msg || "");

  const candidates = [
    model,
    "gemini-4-hydrogen",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-helium"
  ].filter((m, idx, arr) => ALLOWED_MODELS.has(m) && arr.indexOf(m) === idx);

  let lastStatus = 502;
  let lastError = "Failed to reach the Gemini API from the server. Please try again in a moment.";

  try {
    for (const candidateModel of candidates) {
      const geminiResponse = await fetch("https://generativelanguage.googleapis.com/v1/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          model: candidateModel,
          system_instruction: (systemPrompt || "You are an expert career coach and ATS specialist.") + languageDirective,
          input: userInput,
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: RESPONSE_SCHEMA
          },
          generation_config: {
            thinking_level: "low"
          }
        })
      });

      const data = await geminiResponse.json().catch(() => ({}));

      if (!geminiResponse.ok) {
        const status = geminiResponse.status;
        const upstreamMsg = data?.error?.message || `Gemini API returned HTTP ${status}`;
        lastStatus = status >= 400 && status < 600 ? status : 502;
        lastError = upstreamMsg;
        if (isRetryableError(status, upstreamMsg)) {
          continue;
        }
        return res.status(lastStatus).json({ error: upstreamMsg });
      }

      if (data?.status === "incomplete") {
        lastStatus = 502;
        lastError = `AI response was cut off before finishing (${candidateModel}, status: incomplete).`;
        continue;
      }

      const rawText = extractInteractionText(data);
      const analysis = parseJsonSafe(rawText);

      if (!analysis || typeof analysis.ats_score !== "number") {
        const preview = rawText ? rawText.replace(/\s+/g, " ").slice(0, 140) : "(empty text)";
        const stepTypes = Array.isArray(data?.steps) ? data.steps.map((s) => s?.type).join(", ") : "none";
        lastStatus = 502;
        lastError = `AI did not return valid JSON (${candidateModel}, status: ${data?.status || "unknown"}, steps: ${stepTypes}). Preview: ${preview}`;
        continue;
      }

      return res.status(200).json({
        analysis,
        model: candidateModel,
        fallbackFrom: candidateModel !== model ? model : null,
        usage: data?.usage || null
      });
    }

    return res.status(lastStatus).json({ error: lastError });
  } catch (err) {
    console.error("Analyze proxy error:", err?.message || err);
    return res.status(502).json({
      error: "Failed to reach the Gemini API from the server. Please try again in a moment."
    });
  }
};
