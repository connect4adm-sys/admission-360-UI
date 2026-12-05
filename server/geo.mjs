import crypto from 'node:crypto';

const GEO_CACHE = new Map();
const GEO_TTL_MS = 24 * 60 * 60 * 1000;
let dailySaltDay = '';
let dailySaltSecret = '';

function getDailyIpSalt() {
  const day = new Date().toISOString().slice(0, 10);
  if (day !== dailySaltDay) {
    dailySaltDay = day;
    dailySaltSecret = crypto.randomBytes(24).toString('hex');
  }
  return dailySaltSecret;
}

export function extractClientIp(req) {
  const cf = req.headers['cf-connecting-ip'];
  if (typeof cf === 'string' && cf.trim()) return cf.trim();
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) return xff.split(',')[0].trim();
  const xri = req.headers['x-real-ip'];
  if (typeof xri === 'string' && xri.trim()) return xri.trim();
  return req.socket?.remoteAddress || '127.0.0.1';
}

export function hashIp(ip) {
  const clean = String(ip || '127.0.0.1').replace(/^::ffff:/, '');
  return crypto.createHash('sha256').update(`${getDailyIpSalt()}:${clean}`).digest('hex').slice(0, 24);
}

export function isPrivateOrLoopbackIp(rawIp) {
  const ip = String(rawIp || '').replace(/^::ffff:/, '').trim();
  if (!ip || ip === '::1' || ip === 'localhost') return true;
  if (/^(127\.|10\.|192\.168\.|0\.)/.test(ip)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
  if (/^(fc|fd|fe80)/i.test(ip)) return true;
  return false;
}

function cleanHeaderVal(val) {
  if (typeof val !== 'string') return '';
  const trimmed = decodeURIComponentSafe(val.trim());
  if (!trimmed || trimmed === 'XX' || trimmed.toLowerCase() === 'unknown') return '';
  return trimmed.slice(0, 80);
}

function decodeURIComponentSafe(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}

function fromProxyHeaders(req) {
  const h = req.headers || {};
  const country = cleanHeaderVal(h['cf-ipcountry'] || h['x-vercel-ip-country'] || h['cloudfront-viewer-country']);
  const region = cleanHeaderVal(h['cf-region'] || h['x-vercel-ip-country-region'] || h['cloudfront-viewer-country-region-name']);
  const city = cleanHeaderVal(h['cf-ipcity'] || h['x-vercel-ip-city'] || h['cloudfront-viewer-city']);
  if (!country && !region && !city) return null;
  return {
    country: country || 'Unknown',
    region: region || 'Unknown',
    city: city || 'Unknown',
    locality: 'Not available',
    provider: 'proxy_headers'
  };
}

export async function resolveIpLocation(req, mode = 'headers_then_ipwho') {
  const headerGeo = fromProxyHeaders(req);
  if (headerGeo) return headerGeo;

  const rawIp = extractClientIp(req).replace(/^::ffff:/, '').trim();
  if (isPrivateOrLoopbackIp(rawIp)) {
    return {
      country: 'Local / Private Network',
      region: 'Unknown',
      city: 'Unknown',
      locality: 'Not available',
      provider: 'local_loopback'
    };
  }

  if (mode === 'headers_only') {
    return {
      country: 'Unknown',
      region: 'Unknown',
      city: 'Unknown',
      locality: 'Not available',
      provider: 'headers_only'
    };
  }

  const cached = GEO_CACHE.get(rawIp);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2000);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(rawIp)}`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success) {
        const value = {
          country: data.country || 'Unknown',
          region: data.region || 'Unknown',
          city: data.city || 'Unknown',
          locality: data.postal ? `Postal ~${data.postal}` : 'Not available',
          provider: 'ipwho.is'
        };
        if (GEO_CACHE.size > 4000) GEO_CACHE.clear();
        GEO_CACHE.set(rawIp, { value, expiresAt: Date.now() + GEO_TTL_MS });
        return value;
      }
    }
  } catch { /* fall back gracefully without stalling ingestion */ }

  return {
    country: 'Unknown',
    region: 'Unknown',
    city: 'Unknown',
    locality: 'Not available',
    provider: 'unavailable'
  };
}
