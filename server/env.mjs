import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const SERVER_DIR = __dirname;

const envPath = path.join(SERVER_DIR, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function normalizeAdminPrefix(raw) {
  let s = String(raw || '/ops-a360-9d4e7b2a').trim();
  if (!s.startsWith('/')) s = `/${s}`;
  if (s.length > 1 && s.endsWith('/')) s = s.slice(0, -1);
  return s;
}

export const ENV = {
  PORT: Math.max(1, parseInt(process.env.PORT || '3080', 10) || 3080),
  HOST: process.env.HOST || '127.0.0.1',
  ADMIN_ROUTE_PREFIX: normalizeAdminPrefix(process.env.ADMIN_ROUTE_PREFIX),
  ADMIN_INITIAL_PASSWORD: process.env.ADMIN_INITIAL_PASSWORD || '',
  REPORTING_TIMEZONE: process.env.REPORTING_TIMEZONE || 'Asia/Kolkata',
  LIVE_ACTIVE_SECONDS: Math.min(600, Math.max(15, parseInt(process.env.LIVE_ACTIVE_SECONDS || '60', 10) || 60)),
  RETENTION_DAYS: Math.min(1825, Math.max(7, parseInt(process.env.RETENTION_DAYS || '180', 10) || 180)),
  GEO_LOOKUP_MODE: process.env.GEO_LOOKUP_MODE || 'headers_then_ipwho',
  COOKIE_SECURE: process.env.COOKIE_SECURE || 'auto',
  PUBLIC_SITE_URL: (process.env.PUBLIC_SITE_URL || 'https://www.admission-360.com').replace(/\/$/, ''),
  DB_PATH: path.resolve(process.env.ADMIN_DB_PATH || path.join(SERVER_DIR, 'data', 'admission360.sqlite'))
};
