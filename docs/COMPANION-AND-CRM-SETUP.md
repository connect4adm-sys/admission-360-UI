# Admission-360 Companion AI & Lead CRM Integration Guide

This static website stores **zero API keys** inside client-side files (`assets/js/*`). Both the **Student Companion AI proxy** and the **CRM Lead Capture webhook** are decoupled through [`assets/js/config.js`](../assets/js/config.js).

---

## 1. Current Default Mode (Zero Secrets, Safe Static Hosting)

By default in `assets/js/config.js`:

```js
window.A360_CONFIG = {
  leadEndpoint: '',
  companionEndpoint: '',
  ga4MeasurementId: '',
  ...
};
```

- **Enquiry Forms & Counsellor Callback:** Prepare a structured payload (`sourceTopic`, `sourceCategory`, `sourceUrl`, student details) and show a direct WhatsApp pre-filled message, phone helpline (`+91 7500803666`), email link (`hello@admission-360.com`), and copy-summary button — never claiming a fake confirmed booking.
- **Student Companion (`assets/js/companion.js`):** Runs in transparent **Guided Companion Mode** using `assets/data/companion-kb.json` and `window.A360_DATA`, with full crisis helpline protection (`Tele-MANAS 14416`, `KIRAN 1800-599-0019`, `112`).

---

## 2. Connecting the Gemini-Powered Student Companion (`server/companion-worker.js`)

1. Deploy `server/companion-worker.js` to **Cloudflare Workers** (or wrap its `fetch()` logic in a Node.js / Express route on Render, Fly.io, or Cloud Run).
2. Set the server environment secret:
   - `GEMINI_API_KEY`: Your Google AI Studio / Gemini API key (never committed to Git).
   - Optional `GEMINI_MODEL`: Defaults to `gemini-2.5-flash`.
3. Add your production worker URL to `ALLOWED_ORIGINS` (already includes `https://www.admission-360.com`, `https://admission-360.com`, and `https://connect4adm-sys.github.io`) if deploying on another domain.
4. Paste the deployed Worker HTTPS endpoint URL into `assets/js/config.js`:

```js
companionEndpoint: 'https://companion-api.admission-360.com/'
```

---

## 3. Connecting Lead CRM & GA4 Analytics

- **`leadEndpoint`:** Provide a POST endpoint (Formspree, Make, Pipedrive/HubSpot webhook, or custom API) accepting JSON `{ kind, name, phone, email, goal, sourceTopic, sourceCategory, sourceUrl, message }`. Once set, `assets/js/layout.js` automatically switches from local handoff to live POST submission while retaining offline fallback if the request fails.
- **`ga4MeasurementId`:** Set your `G-XXXXXXXXXX` measurement ID in `assets/js/config.js` to enable Google Analytics 4 event tracking cleanly via `layout.js`.
