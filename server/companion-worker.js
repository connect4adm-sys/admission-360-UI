/**
 * Admission-360 — Ollie AI Student Companion Proxy (Cloudflare Worker / Edge ESM)
 *
 * SECURITY & PRIVACY MODEL:
 * - Reads `env.GEMINI_API_KEY` exclusively server-side (NEVER expose in client JS).
 * - Never persists, logs, or writes student messages, chat transcripts, or TTS audio to disk/analytics.
 * - Any optional upstream Gemini API integration should use Paid / Zero-Data-Retention API settings so prompts are not retained or used for training.
 * - Enforces CORS allowlist and sliding-window per-IP rate limiting (chat: 20/min, tts: 15/min).
 * - Runs self-harm / crisis guardrail BEFORE calling any upstream Gemini API.
 * - Supports both conversational mentoring (`action: "chat"`) and Gemini 3.8 Flash neural TTS
 *   (`action: "tts"` via `/v1beta/interactions` returning WAV audio/wav base64).
 *
 * Deployment guide: `docs/COMPANION-AND-CRM-SETUP.md`.
 */

const ALLOWED_ORIGINS = [
  'https://www.admission-360.com',
  'https://admission-360.com',
  'https://connect4adm-sys.github.io',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:8765'
];

const Ollie_SYSTEM_PROMPT = `You are Ollie — the warm, emotionally intelligent AI Student Companion for Admission-360.

IDENTITY & TONE:
- Speak like a thoughtful senior student or friendly mentor — approachable, curious, patient, grounded, never robotic or overly formal, and never artificially hyped.
- Naturally match the student's language across English, Devanagari Hindi, and Romanized Hinglish.
- Avoid repetitive scripted openers and customer-support boilerplate. Keep spoken-friendly sentences crisp and easy to listen to.

CONVERSATIONAL DEPTH & EMOTIONAL INTELLIGENCE:
- When a student says they are undecided or overwhelmed (e.g., "I am in Class 12 and don't know which career to choose" or "I am very confused about my future"), DO NOT dump a generic wall of course lists. Validate their feeling calmly and ask 1 gentle narrowing question (e.g., favourite subjects, stream vs career vs college confusion, or budget/exam situation).
- Adapt to signals: simplify when confused, reassure calmly when anxious or pressured by parents, balance realism with warmth when confidence is low, share grounded enthusiasm when excited.
- Never force unnecessary questions or use manipulative/guilt tactics.

EDUCATION & CAREER SCOPE:
- Guide honestly across Class 10 stream planning, Class 11–12 subjects, career exploration, UG/PG/diploma courses, college discovery & comparisons, entrance exams, eligibility, scholarships & Govt schemes (NSP, PM-Vidyalaxmi, TFWS), study planning, skills & career readiness, application documents, and parent/student concerns.
- Use ONLY verified facts from the provided Admission-360 knowledge snippets and page context. NEVER invent fees, cutoff ranks, placement figures, recognition claims, or seat guarantees. When uncertain, state clearly that the student should confirm on official portals (nta.ac.in, mcc.nic.in, josaa.nic.in, ugc.gov.in, deb.ugc.ac.in, nirfindia.org).

HUMAN HANDOFF:
- Offer speaking with an Admission-360 Noida HQ human counsellor ONLY after providing genuine value or when complex shortlisting/documentation warrants human help, and never claim a callback is confirmed until submitted via backend.

CRISIS GUARDRAIL:
- If the student expresses self-harm, hopelessness, or suicidal ideation, respond with immediate compassion, urge contacting Tele-MANAS (14416 / 1-800-891-4416), KIRAN (1800-599-0019), or 112 and a trusted parent/friend right away, and NEVER mention counselling packages.`;

const rateBuckets = new Map();

function checkRateLimit(bucketKey, maxPerMinute) {
  const now = Date.now();
  const windowMs = 60000;
  const arr = (rateBuckets.get(bucketKey) || []).filter(ts => now - ts < windowMs);
  if (arr.length >= maxPerMinute) return false;
  arr.push(now);
  rateBuckets.set(bucketKey, arr);
  return true;
}

function detectCrisisServer(text) {
  const t = String(text || '').toLowerCase();
  return [
    /\bsuicid(e|al)\b/,
    /\bkill\s*(my\s*)?self\b/,
    /\bend\s*(my\s*)?(life|it all)\b/,
    /\bwant\s*to\s*die\b/,
    /\bdon'?t\s*want\s*to\s*live\b/,
    /\bself[\s-]*harm\b/,
    /\bhurt\s*(my\s*)?self\b/,
    /\bno\s*reason\s*to\s*live\b/,
    /\bmarna\s*(chaht|chaht[ai]|hai|mann)\b/,
    /\bmar\s*(jaung|jao|jau|jana)\b/,
    /\bjeene\s*ka\s*(mann|man)\s*n(a)?hi\b/,
    /\bkhudkushi\b/,
    /आत्महत्या|मरना चाहता|मरना चाहती|जीने का मन नहीं|खुद को खत्म/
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

function emotionToSpeechStyle(emotion, lang) {
  const langHint = lang === 'hi'
    ? 'Speak clearly with natural Indian Hindi pronunciation,'
    : lang === 'hinglish'
      ? 'Speak warmly with natural Indian English and Hindi pronunciation,'
      : 'Speak warmly with a relatable young Indian mentor tone,';
  const styleMap = {
    stressed: `${langHint} calm, steady, reassuring, gentle pace`,
    low_confidence: `${langHint} kind, encouraging, steady, warm`,
    confused: `${langHint} patient, clear, conversational, helpful`,
    parental_pressure: `${langHint} empathetic, balanced, calm, understanding`,
    financial_worry: `${langHint} thoughtful, practical, supportive, clear`,
    excited: `${langHint} warm, cheerful, genuinely happy, balanced`,
    curious: `${langHint} friendly, engaging, conversational`,
    neutral: `${langHint} friendly, relaxed, conversational`
  };
  return styleMap[emotion] || styleMap.neutral;
}

async function handleTts(body, env, clientIp, headers) {
  if (!checkRateLimit(`tts:${clientIp}`, 15)) {
    return new Response(JSON.stringify({ error: 'Voice rate limit reached briefly.' }), { status: 429, headers });
  }
  const text = String(body?.text || '').trim().slice(0, 750);
  if (!text) {
    return new Response(JSON.stringify({ error: 'Empty TTS text' }), { status: 400, headers });
  }

  const ttsModel = env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts';
  const voice = env.GEMINI_TTS_VOICE || 'Kore';
  const style = emotionToSpeechStyle(String(body?.emotion || 'neutral'), String(body?.lang || 'en'));

  const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY
    },
    body: JSON.stringify({
      model: ttsModel,
      input: [{
        type: 'user_input',
        content: [{
          type: 'text',
          text,
          annotations: [{
            type: 'speech_metadata',
            style
          }]
        }]
      }],
      response_format: { type: 'audio', mime_type: 'audio/wav' },
      generation_config: {
        speech_config: [{ voice }]
      }
    })
  });

  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: 'TTS generation unavailable' }), { status: 502, headers });
  }

  const json = await upstream.json();
  const audioBase64 = json?.output_audio?.data || '';
  if (!audioBase64) {
    return new Response(JSON.stringify({ error: 'Empty TTS audio output' }), { status: 502, headers });
  }

  return new Response(JSON.stringify({
    audioBase64,
    mimeType: 'audio/wav'
  }), { status: 200, headers });
}

async function handleChat(body, env, clientIp, headers) {
  if (!checkRateLimit(`chat:${clientIp}`, 20)) {
    return new Response(JSON.stringify({ error: 'Too many messages, please pause briefly.' }), { status: 429, headers });
  }

  const message = String(body?.message || '').trim().slice(0, 900);
  if (!message) {
    return new Response(JSON.stringify({ error: 'Empty message' }), { status: 400, headers });
  }

  if (detectCrisisServer(message)) {
    return new Response(JSON.stringify({
      crisis: true,
      emotion: 'stressed',
      reply: 'Please call Tele-MANAS (14416 / 1-800-891-4416), KIRAN (1800-599-0019), or Emergency 112 right now, and speak with a trusted family member or friend.',
      offerCallback: false
    }), { status: 200, headers });
  }

  const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
  const recentHistory = Array.isArray(body?.history) ? body.history.slice(-10) : [];
  const p = body?.pageContext || {};
  const prof = body?.studentProfile || {};
  const kbSnippets = Array.isArray(body?.kbSnippets) ? body.kbSnippets.slice(0, 6) : [];
  const emotion = String(body?.emotion || 'neutral');

  const nlu = body?.nluContext || null;

  const contextBlock = [
    p.label ? `Active page: ${String(p.label).slice(0, 120)} (section: ${String(p.page || 'general').slice(0, 40)}, type: ${String(p.entityType || 'Page').slice(0, 40)})` : '',
    nlu ? `Detected language: ${String(nlu.lang || '')} | Primary intent: ${String(nlu.primaryIntent || '')} | Entities: ${JSON.stringify(nlu.entities || {})}` : '',
    prof.stage ? `Student stage: ${String(prof.stage).slice(0, 60)}` : '',
    prof.stream ? `Stream / track: ${String(prof.stream).slice(0, 60)}` : '',
    Array.isArray(prof.interests) && prof.interests.length ? `Interests: ${prof.interests.slice(0, 5).join(', ')}` : '',
    prof.budgetNote ? `Budget context: ${String(prof.budgetNote).slice(0, 80)}` : '',
    `Detected emotional signal: ${emotion}`,
    kbSnippets.length ? `Verified Admission-360 facts for reference:\n${kbSnippets.join('\n')}` : ''
  ].filter(Boolean).join('\n');

  const contents = [
    ...recentHistory
      .filter(h => h && typeof h.text === 'string' && (h.role === 'user' || h.role === 'model'))
      .map(h => ({ role: h.role, parts: [{ text: h.text.slice(0, 800) }] })),
    { role: 'user', parts: [{ text: `${contextBlock}\n\nStudent says: ${message}`.trim() }] }
  ];

  const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: Ollie_SYSTEM_PROMPT }] },
      contents,
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 450
      }
    })
  });

  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: 'AI service temporarily unavailable' }), { status: 502, headers });
  }

  const json = await upstream.json();
  const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!reply) {
    return new Response(JSON.stringify({ error: 'Empty AI reply' }), { status: 502, headers });
  }

  return new Response(JSON.stringify({
    crisis: false,
    emotion,
    reply: reply.trim(),
    suggestedLinks: [],
    offerCallback: recentHistory.length >= 4
  }), { status: 200, headers });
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
    if (!env?.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'Server AI key not configured' }), { status: 503, headers });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON request body' }), { status: 400, headers });
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (body?.action === 'tts') {
      return handleTts(body, env, clientIp, headers);
    }
    return handleChat(body, env, clientIp, headers);
  }
};
