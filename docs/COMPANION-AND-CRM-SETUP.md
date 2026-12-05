# Admission-360 — Ollie AI Companion, Voice & CRM Setup Guide

Ollie (`assets/js/companion.js`) stores **zero API keys** on the client side. Voice input, natural speech synthesis, active student memory, page context awareness, and the crisis guardrail all run out-of-the-box in browsers, while optional server AI reasoning and neural Gemini 3.8 TTS upgrade seamlessly via `assets/js/config.js`.

---

## 1. Voice Architecture (Works Out-of-the-Box + Optional Neural Upgrade)

| Layer | Technology Used | Behaviour |
|---|---|---|
| **Voice Input (STT)** | Browser `SpeechRecognition` / `webkitSpeechRecognition` (`en-IN` for English/Hinglish & `hi-IN` toggle) | Tap the Mic button to speak naturally; supports live interim captions, barge-in interruption while Ollie speaks, permission-denied recovery, and shared context with typed input. |
| **Voice Output (Default)** | Browser `window.speechSynthesis` | Automatically selects the warmest Indian/natural voice (`Neerja`, `Swara`, `Google हिन्दी`, `Rishi`, `Heera`, `Samantha`, etc.), expands Indian education acronyms (`B.Tech`, `₹`, `NIRF`, `10+2`), splits chunks so long replies never clip, and provides **Voice On / Muted**, **Stop Speaking**, and per-message **Listen** replay controls. |
| **Voice Output (Upgraded Neural TTS)** | `server/companion-worker.js` (`action: "tts"`) calling Gemini 3.8 Flash TTS (`/v1beta/interactions`) | Activated automatically when `companionEndpoint` is deployed and `companionTtsEnabled: true` is set in `assets/js/config.js`. Returns `audio/wav` with emotion-guided `speech_metadata.style`; falls back to Web Speech API on timeout/error. |

---

## 2. Mascot Animation & Rig Notes (`assets/img/Cat 3d.webm`)

- Ollie uses the single transparent `assets/img/Cat 3d.webm` animation (VP8 with alpha channel, `68 KB`) in a background-free floating container anchored bottom-right (`right: 18px; bottom: 18px`, elevated above the mobile CTA bar at `<= 768px`).
- Visual behaviour synchronizes across **6 states** (`idle`, `greeting`, `listening`, `thinking`, `speaking`, `happy`) using CSS keyframe motion, concentric listening halo, animated equalizer bars, thinking dots, and `<video>.playbackRate` modulation.
- **Transparency Note:** `Cat 3d.webm` is a single looping video stream without blend-shape mouth visemes, so `SPEAKING` synchronizes via real audio lifecycle events (`onstart`/`onend`), equalizer bars, and rhythmic pulse rather than simulated lip-sync. Replacing it with a multi-state Lottie or Rive rig only requires swapping the renderer in `mountWidget()`.

---

## 3. Privacy, Student Memory & Crisis Guardrail

- **Session Memory vs. Persistence:** Ollie tracks student stage, stream, interests, language preference, compared colleges, and budget sensitivity during the active session. Local storage (`a360_Ollie_prefs_v1`) writes **only** if the student explicitly enables **"Remember my study preferences on this device"** in the **Memory** drawer, and can be wiped anytime via **Clear Memory & Chat**.
- **Crisis Safety First:** Before calling any AI endpoint, both `assets/js/companion.js` and `server/companion-worker.js` check for self-harm/distress cues in English, Hindi, and Hinglish and immediately display **Tele-MANAS (`14416` / `1-800-891-4416`)**, **KIRAN (`1800-599-0019`)**, and **`112`** with zero commercial prompts.

---

## 4. Connecting `server/companion-worker.js` & CRM Lead Webhooks

1. Deploy `server/companion-worker.js` to **Cloudflare Workers** (or wrap its ESM `fetch()` handler in Node/Cloud Run).
2. Add environment secrets on the server (never commit keys):
   - `GEMINI_API_KEY`: Your Google AI Studio / Gemini API key.
   - Optional overrides: `GEMINI_MODEL` (default `gemini-2.5-flash`), `GEMINI_TTS_MODEL` (default `gemini-3.8-flash-tts`), `GEMINI_TTS_VOICE` (default `Kore`).
3. Configure `assets/js/config.js`:

```js
window.A360_CONFIG = {
  leadEndpoint: 'https://your-crm-webhook.example.com/lead',
  companionEndpoint: 'https://companion-api.admission-360.com/',
  companionTtsEnabled: true,
  ga4MeasurementId: 'G-XXXXXXXXXX',
  ...
};
```
