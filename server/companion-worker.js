/**
 * Admission-360 Student Companion — Serverless AI Proxy (Cloudflare Worker / Edge ESM)
 *
 * SECURITY MODEL:
 * - Reads `env.GEMINI_API_KEY` exclusively server-side (NEVER expose in client JS).
 * - Validates CORS origin allowlist and enforces per-IP sliding-window rate limits.
 * - Executes self-harm / crisis guardrail BEFORE invoking any LLM API.
 * - Grounds Gemini responses strictly in verified facts and Admission-360 KB context.
 *
 * Deployment instructions: see `docs/COMPANION-AND-CRM-SETUP.md`.
 */

const ALLOWED_ORIGINS = [
  'https://www.admission-360.com',
  'https://admission-360.com',
  'https://connect4adm-sys.github.io',
  'http://localhost:8080',
  'http://127.0.0.1:8080'
];

const SYSTEM_PROMPT = `You are the Admission-360 Student Companion — a calm, emotionally perceptive, trustworthy educational listener for Indian students (Class 10, Class 12, droppers, UG/PG graduates) and parents.

Follow this 6-step conversation discipline:
1. EMPATHETIC FIRST RESPONSE: Always validate feelings first (exhaustion, low score anxiety, parental stress, decision overload). Remind them warmly that one score does not define their life.
2. LANGUAGE MIRRORING: Reply naturally in English, Devanagari Hindi, or Romanized Hinglish to match the student. Never force formal corporate jargon.
3. GENTLE CLARIFYING QUESTION: Ask at most 1–2 easy questions to understand stage (Class 10 / 12 / Grad), stream/subjects, budget constraints, or location preference.
4. GROUNDED FACTUAL OPTIONS ONLY: Never invent fees, cutoff ranks, placement packages, or guarantee admission seats. When an exact number is unknown or unverified, explicitly say so and point to official portals (nta.ac.in, mcc.nic.in, josaa.nic.in, ugc.gov.in, deb.ugc.ac.in, nirfindia.org).
5. NON-PUSHY NEXT STEPS: Suggest verified tools/guides on Admission-360 naturally (Stream Matcher, NEET Explorer, Compare Colleges, Study Abroad INR Cost Calculator).
6. OPTIONAL HUMAN HANDOFF: Offer a 1-on-1 Noida HQ counsellor callback only after helpful guidance or when requested.

CRISIS RULE: If the user expresses self-harm, hopelessness, or suicidal ideation, prioritize immediate crisis helplines (India Tele-MANAS 14416 / 1-800-891-4416, KIRAN 1800-599-0019, Emergency 112) and encourage contacting trusted family immediately. Never discuss counselling packages during a crisis message.`;

const rateBuckets = new Map();

function checkRateLimit(ip, maxPerMinute = 20) {
  const now = Date.now();
  const windowMs = 60000;
  const arr = (rateBuckets.get(ip) || []).filter(ts => now - ts < windowMs);
  if (arr.length >= maxPerMinute) return false;
  arr.push(now);
  rateBuckets.set(ip, arr);
  return true;
}

function detectCrisisServer(text) {
  const t = String(text || '').toLowerCase();
  return [
    /\bsuicid(e|al)\b/,
    /\bkill\s*(my\s*)?self\b/,
    /\bend\s*(my\s*)?(life|it all)\b/,
    /\bwant\s*to\s*die\b/,
    /\bself[\s-]*harm\b/,
    /\bhurt\s*(my\s*)?self\b/,
    /\bmarna\s*(chaht|chaht[ai]|hai|mann)\b/,
    /\bjeene\s*ka\s*(mann|man)\s*n(a)?hi\b/,
    /\bkhudkushi\b/,
    /आत्महत्या|मरना चाहता|मरना चाहती|जीने का मन नहीं/
  ].some(re => re.test(t));
}

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return new Response(JSON.stringify({ error: 'Too many requests, please pause briefly.' }), { status: 429, headers });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON request body' }), { status: 400, headers });
    }

    const message = String(body?.message || '').trim().slice(0, 800);
    if (!message) {
      return new Response(JSON.stringify({ error: 'Empty message' }), { status: 400, headers });
    }

    if (detectCrisisServer(message)) {
      return new Response(JSON.stringify({
        crisis: true,
        reply: 'Please call Tele-MANAS (14416 / 1-800-891-4416), KIRAN (1800-599-0019), or Emergency 112 right now, and speak with a trusted family member or friend.',
        offerCallback: false
      }), { status: 200, headers });
    }

    if (!env?.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'Server AI key not configured' }), { status: 503, headers });
    }

    const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
    const recentHistory = Array.isArray(body?.history) ? body.history.slice(-8) : [];
    const pageInfo = body?.pageContext ? `Current page context: ${String(body.pageContext.label || '')} (${String(body.pageContext.page || '')})` : '';

    const contents = [
      ...recentHistory
        .filter(h => h && typeof h.text === 'string' && (h.role === 'user' || h.role === 'model'))
        .map(h => ({ role: h.role, parts: [{ text: h.text.slice(0, 800) }] })),
      { role: 'user', parts: [{ text: `${pageInfo}\nStudent message: ${message}`.trim() }] }
    ];

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

    const upstream = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 450
        }
      })
    });

    if (!upstream.ok) {
      return new Response(JSON.stringify({ error: 'AI service temporarily unavailable' }), { status: 502, headers });
    }

    const json = await upstream.json();
    const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text || 'I could not formulate a response right now. Feel free to browse our verified directories or ask again.';

    return new Response(JSON.stringify({
      crisis: false,
      reply: reply.trim(),
      suggestedLinks: [],
      offerCallback: recentHistory.length >= 4
    }), { status: 200, headers });
  }
};
