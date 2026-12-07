import zlib from 'node:zlib';
import { getEntityConfig, listEntities, slugify } from './edu-crud.mjs';
import { recordAudit } from './rbac.mjs';

/* ==================== RFC-4180 CSV PARSER & WRITER ==================== */

export function parseCsv(text) {
  let clean = String(text || '');
  if (clean.charCodeAt(0) === 0xFEFF) clean = clean.slice(1);
  const rows = [];
  let row = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i++;
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else if (ch === '\n') {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  const nonEmpty = rows.filter(r => r.some(c => String(c).trim() !== ''));
  if (!nonEmpty.length) return { headers: [], records: [] };
  const headers = nonEmpty[0].map(h => String(h || '').trim());
  const records = nonEmpty.slice(1).map((r, idx) => {
    const obj = {};
    headers.forEach((h, cIdx) => {
      if (h) obj[h] = r[cIdx] !== undefined ? String(r[cIdx]).trim() : '';
    });
    return { rowNum: idx + 2, raw: obj };
  });
  return { headers, records };
}

export function buildCsv(headers, rows) {
  const escCell = v => {
    const s = String(v ?? '');
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [headers.map(escCell).join(',')];
  for (const r of rows) {
    lines.push(headers.map(h => escCell(r[h])).join(','));
  }
  return `\ufeff${lines.join('\r\n')}`;
}

/* ==================== NATIVE ZERO-DEP XLSX READER & WRITER ==================== */

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function readZipEntries(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054B50) { eocd = i; break; }
  }
  if (eocd === -1) throw new Error('Invalid XLSX archive: missing ZIP end-of-central-directory.');
  const cdOffset = buf.readUInt32LE(eocd + 16);
  const totalEntries = buf.readUInt16LE(eocd + 10);
  const files = new Map();
  let off = cdOffset;

  for (let i = 0; i < totalEntries && off + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(off) !== 0x02014B50) break;
    const compMethod = buf.readUInt16LE(off + 10);
    const compSize = buf.readUInt32LE(off + 20);
    const nameLen = buf.readUInt16LE(off + 28);
    const extraLen = buf.readUInt16LE(off + 30);
    const cmtLen = buf.readUInt16LE(off + 32);
    const lfhOffset = buf.readUInt32LE(off + 42);
    const name = buf.subarray(off + 46, off + 46 + nameLen).toString('utf8');
    off += 46 + nameLen + extraLen + cmtLen;

    const lfhNameLen = buf.readUInt16LE(lfhOffset + 26);
    const lfhExtraLen = buf.readUInt16LE(lfhOffset + 28);
    const dataStart = lfhOffset + 30 + lfhNameLen + lfhExtraLen;
    const rawSlice = buf.subarray(dataStart, dataStart + compSize);
    const data = compMethod === 0 ? Buffer.from(rawSlice)
      : (compMethod === 8 ? zlib.inflateRawSync(rawSlice) : null);
    if (data) files.set(name.replace(/\\/g, '/'), data);
  }
  return files;
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(parseInt(d, 10)))
    .replace(/&amp;/g, '&');
}

function encodeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colRefToIndex(ref) {
  const letters = String(ref || '').replace(/\d+/g, '').toUpperCase();
  let n = 0;
  for (let i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64);
  return Math.max(0, n - 1);
}

function indexToColRef(idx) {
  let n = idx + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export function parseXlsx(buffer) {
  const files = readZipEntries(buffer);
  const sharedStrings = [];
  const ssBuf = files.get('xl/sharedStrings.xml');
  if (ssBuf) {
    const ssXml = ssBuf.toString('utf8');
    for (const si of ssXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/gi)) {
      const inner = si[1];
      const pieces = [...inner.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/gi)].map(m => decodeXmlEntities(m[1]));
      sharedStrings.push(pieces.join(''));
    }
  }

  let sheetKey = 'xl/worksheets/sheet1.xml';
  if (!files.has(sheetKey)) {
    const first = [...files.keys()].find(k => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k));
    if (!first) throw new Error('No worksheet found inside XLSX file.');
    sheetKey = first;
  }

  const sheetXml = files.get(sheetKey).toString('utf8');
  const rows = [];
  for (const rMatch of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/gi)) {
    const rowArr = [];
    for (const cMatch of rMatch[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/gi)) {
      const attrs = cMatch[1];
      const inner = cMatch[2];
      const refM = attrs.match(/\br="([^"]+)"/i);
      const typeM = attrs.match(/\bt="([^"]+)"/i);
      const cIdx = refM ? colRefToIndex(refM[1]) : rowArr.length;
      const cellType = typeM ? typeM[1] : '';

      let val = '';
      if (cellType === 'inlineStr') {
        val = [...inner.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/gi)].map(m => decodeXmlEntities(m[1])).join('');
      } else {
        const vM = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/i);
        const rawV = vM ? decodeXmlEntities(vM[1]) : '';
        if (cellType === 's') {
          val = sharedStrings[parseInt(rawV, 10)] ?? '';
        } else if (cellType === 'b') {
          val = rawV === '1' ? 'TRUE' : 'FALSE';
        } else {
          val = rawV;
        }
      }
      rowArr[cIdx] = String(val).trim();
    }
    if (rowArr.some(v => v && v.trim() !== '')) rows.push(rowArr);
  }

  if (!rows.length) return { headers: [], records: [] };
  const headers = rows[0].map(h => String(h || '').trim());
  const records = rows.slice(1).map((r, idx) => {
    const obj = {};
    headers.forEach((h, i) => {
      if (h) obj[h] = r[i] !== undefined ? String(r[i]).trim() : '';
    });
    return { rowNum: idx + 2, raw: obj };
  });
  return { headers, records };
}

export function buildXlsx(headers, rows, sheetName = 'Export') {
  const cleanSheet = String(sheetName || 'Export').replace(/[\\/*?:[\]]/g, '').slice(0, 31) || 'Export';
  const strings = [];
  const strMap = new Map();
  const intern = s => {
    const val = String(s ?? '');
    if (strMap.has(val)) return strMap.get(val);
    const idx = strings.length;
    strings.push(val);
    strMap.set(val, idx);
    return idx;
  };

  const sheetRowsXml = [];
  const emitRow = (rowIndex, cells) => {
    const cXml = cells.map((val, cIdx) => {
      const ref = `${indexToColRef(cIdx)}${rowIndex}`;
      if (typeof val === 'number' && Number.isFinite(val)) {
        return `<c r="${ref}"><v>${val}</v></c>`;
      }
      const sIdx = intern(val);
      return `<c r="${ref}" t="s"><v>${sIdx}</v></c>`;
    }).join('');
    sheetRowsXml.push(`<row r="${rowIndex}">${cXml}</row>`);
  };

  emitRow(1, headers);
  rows.forEach((r, i) => {
    emitRow(i + 2, headers.map(h => r[h] ?? ''));
  });

  const files = [
    {
      name: '[Content_Types].xml',
      data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`, 'utf8')
    },
    {
      name: '_rels/.rels',
      data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`, 'utf8')
    },
    {
      name: 'xl/workbook.xml',
      data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="${encodeXml(cleanSheet)}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`, 'utf8')
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`, 'utf8')
    },
    {
      name: 'xl/styles.xml',
      data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
</styleSheet>`, 'utf8')
    },
    {
      name: 'xl/sharedStrings.xml',
      data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strings.length}" uniqueCount="${strings.length}">
${strings.map(s => `<si><t xml:space="preserve">${encodeXml(s)}</t></si>`).join('')}
</sst>`, 'utf8')
    },
    {
      name: 'xl/worksheets/sheet1.xml',
      data: Buffer.from(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${sheetRowsXml.join('')}</sheetData>
</worksheet>`, 'utf8')
    }
  ];

  // Assemble ZIP
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const f of files) {
    const nameBuf = Buffer.from(f.name, 'utf8');
    const comp = zlib.deflateRawSync(f.data);
    const crc = crc32(f.data);

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034B50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0x0800, 6);
    lfh.writeUInt16LE(8, 8);
    lfh.writeUInt16LE(0, 10);
    lfh.writeUInt16LE(0, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(comp.length, 18);
    lfh.writeUInt32LE(f.data.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);
    localParts.push(lfh, nameBuf, comp);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014B50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0x0800, 8);
    cdh.writeUInt16LE(8, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(comp.length, 20);
    cdh.writeUInt32LE(f.data.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42);
    cdParts.push(cdh, nameBuf);

    offset += lfh.length + nameBuf.length + comp.length;
  }

  const cdBuf = Buffer.concat(cdParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054B50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

/* ==================== COLUMN MAPPING & VALIDATION ==================== */

const COLUMN_ALIASES = {
  external_code: ['external_code', 'code', 'id_code', 'college_code', 'course_code', 'exam_code'],
  name: ['name', 'college_name', 'university_name', 'course_name', 'exam_name', 'scholarship_name'],
  title: ['title', 'career_title', 'admission_title', 'fee_title'],
  official_name: ['official_name', 'legal_name'],
  short_name: ['short_name', 'short', 'abbr', 'acronym'],
  slug: ['slug', 'url_slug'],
  primary_stream: ['primary_stream', 'stream', 'discipline'],
  stream: ['stream', 'primary_stream', 'discipline'],
  ownership_type: ['ownership_type', 'ownership', 'type'],
  institution_type: ['institution_type', 'inst_type'],
  country: ['country'],
  state: ['state', 'province'],
  city: ['city', 'town'],
  district: ['district'],
  pin_code: ['pin_code', 'pincode', 'postal_code'],
  address: ['address'],
  establishment_year: ['establishment_year', 'est', 'established', 'established_year'],
  established_year: ['established_year', 'establishment_year', 'est'],
  accreditation: ['accreditation', 'naac', 'approvals'],
  official_website: ['official_website', 'officialurl', 'website', 'url', 'official_url'],
  admissions_url: ['admissions_url', 'admissionsurl', 'portal_url', 'official_portal_url'],
  courses_summary: ['courses_summary', 'courses', 'programmes'],
  exams_summary: ['exams_summary', 'exams'],
  fees_display: ['fees_display', 'fees', 'annual_fee_display'],
  fee_annual_min: ['fee_annual_min', 'feenum', 'annual_fee', 'fee_min'],
  fee_annual_max: ['fee_annual_max', 'fee_max'],
  total_fee_display: ['total_fee_display', 'totalfee', 'total_fee'],
  education_level: ['education_level', 'level'],
  duration: ['duration'],
  eligibility_criteria: ['eligibility_criteria', 'eligibility'],
  fee_range_display: ['fee_range_display', 'feerange', 'fee_range'],
  conducting_authority: ['conducting_authority', 'authority', 'full'],
  exam_level: ['exam_level', 'level'],
  important_dates: ['important_dates', 'date', 'dates'],
  exam_pattern: ['exam_pattern', 'pattern'],
  academic_year: ['academic_year', 'year', 'session'],
  academic_session: ['academic_session', 'session'],
  status: ['status'],
  verification_status: ['verification_status', 'verification']
};

export function inferColumnMap(headers, entityType) {
  const cfg = getEntityConfig(entityType);
  if (!cfg) return {};
  const validFields = new Set([...cfg.textFields, ...cfg.intFields, ...cfg.floatFields, 'status', 'verification_status']);
  const map = {};
  for (const h of headers) {
    const norm = String(h || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (validFields.has(norm)) {
      map[h] = norm;
      continue;
    }
    for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
      if (validFields.has(field) && aliases.includes(norm)) {
        map[h] = field;
        break;
      }
    }
  }
  return map;
}

export function parseUploadPayload({ filename = '', format = '', contentBase64 = '', text = '' }) {
  const isXlsx = format === 'xlsx' || /\.xlsx$/i.test(filename);
  if (isXlsx) {
    const buf = contentBase64 ? Buffer.from(String(contentBase64).replace(/^data:[^;]+;base64,/, ''), 'base64') : Buffer.alloc(0);
    return { format: 'xlsx', ...parseXlsx(buf) };
  }
  const csvText = text || (contentBase64 ? Buffer.from(String(contentBase64).replace(/^data:[^;]+;base64,/, ''), 'base64').toString('utf8') : '');
  return { format: 'csv', ...parseCsv(csvText) };
}

function mapAndValidateRow(db, cfg, entityType, rowNum, rawObj, columnMap, seenKeys, mode) {
  const mapped = {};
  for (const [srcCol, targetField] of Object.entries(columnMap)) {
    if (!targetField || targetField === '__ignore__') continue;
    if (rawObj[srcCol] !== undefined) mapped[targetField] = String(rawObj[srcCol]).trim();
  }

  // Fallback direct field copies if headers already match
  for (const reqField of cfg.requiredFields) {
    if (!mapped[reqField] && rawObj[reqField]) mapped[reqField] = String(rawObj[reqField]).trim();
  }

  for (const reqField of cfg.requiredFields) {
    if (!mapped[reqField]) {
      return { ok: false, error: `Missing required field "${reqField}"`, rowNum, raw: rawObj };
    }
  }

  for (const intF of cfg.intFields) {
    if (mapped[intF] !== undefined && mapped[intF] !== '') {
      const n = Number(String(mapped[intF]).replace(/,/g, ''));
      if (!Number.isFinite(n)) {
        return { ok: false, error: `Invalid numeric value for "${intF}": "${mapped[intF]}"`, rowNum, raw: rawObj };
      }
      mapped[intF] = Math.round(n);
    }
  }

  if (cfg.hasSlug) {
    mapped.slug = slugify(mapped.slug || mapped[cfg.labelField]);
  }
  if (mapped.status && !['draft', 'published', 'archived'].includes(mapped.status.toLowerCase())) {
    return { ok: false, error: `Invalid status "${mapped.status}"`, rowNum, raw: rawObj };
  }
  mapped.status = (mapped.status || 'draft').toLowerCase();
  if (mapped.verification_status && !['unverified', 'pending_review', 'verified', 'needs_update', 'outdated'].includes(mapped.verification_status.toLowerCase())) {
    return { ok: false, error: `Invalid verification_status "${mapped.verification_status}"`, rowNum, raw: rawObj };
  }

  // Duplicate detection inside file + database lookup key
  const dedupeKey = mapped.external_code
    ? `code:${mapped.external_code.toLowerCase()}`
    : (cfg.hasSlug && mapped.slug ? `slug:${mapped.slug}` : `lbl:${String(mapped[cfg.labelField]).toLowerCase()}:${String(mapped.city || '').toLowerCase()}`);

  if (seenKeys.has(dedupeKey)) {
    return { ok: false, isDuplicate: true, error: `Duplicate row within upload (${dedupeKey})`, rowNum, raw: rawObj };
  }
  seenKeys.add(dedupeKey);

  let matchRow = null;
  if (mapped.external_code && cfg.textFields.includes('external_code')) {
    matchRow = db.prepare(`SELECT id, slug FROM ${cfg.table} WHERE external_code = ?`).get(mapped.external_code);
  }
  if (!matchRow && cfg.hasSlug && mapped.slug && entityType !== 'taxonomies') {
    matchRow = db.prepare(`SELECT id, slug FROM ${cfg.table} WHERE slug = ?`).get(mapped.slug);
  }
  if (!matchRow && entityType === 'colleges' && mapped.name && mapped.city) {
    matchRow = db.prepare('SELECT id, slug FROM colleges WHERE LOWER(name) = ? AND LOWER(city) = ?').get(mapped.name.toLowerCase(), mapped.city.toLowerCase());
  }

  if (mode === 'insert' && matchRow) {
    return { ok: false, isDuplicate: true, error: `Existing record matched ID #${matchRow.id} in insert-only mode`, rowNum, raw: rawObj };
  }
  if (mode === 'update' && !matchRow) {
    return { ok: false, error: `No matching existing record found to update`, rowNum, raw: rawObj };
  }

  return { ok: true, mapped, existingId: matchRow?.id || null, rowNum, raw: rawObj };
}

export function previewImport(db, opts = {}) {
  const entityType = String(opts.entity || 'colleges').toLowerCase();
  const cfg = getEntityConfig(entityType);
  if (!cfg) return { ok: false, status: 400, error: `Unsupported entity: ${entityType}` };

  const parsed = parseUploadPayload(opts);
  const columnMap = opts.columnMap && Object.keys(opts.columnMap).length
    ? opts.columnMap
    : inferColumnMap(parsed.headers, entityType);
  const mode = ['insert', 'update', 'upsert', 'preview'].includes(opts.mode) ? opts.mode : 'upsert';

  const seenKeys = new Set();
  let validCount = 0;
  let invalidCount = 0;
  let duplicateCount = 0;
  let insertCount = 0;
  let updateCount = 0;
  const sampleErrors = [];
  const samplePreview = [];

  for (const r of parsed.records) {
    const res = mapAndValidateRow(db, cfg, entityType, r.rowNum, r.raw, columnMap, seenKeys, mode);
    if (!res.ok) {
      invalidCount++;
      if (res.isDuplicate) duplicateCount++;
      if (sampleErrors.length < 30) sampleErrors.push({ rowNum: r.rowNum, error: res.error, raw: r.raw });
    } else {
      validCount++;
      if (res.existingId) updateCount++;
      else insertCount++;
      if (samplePreview.length < 15) samplePreview.push({ rowNum: r.rowNum, action: res.existingId ? 'update' : 'insert', mapped: res.mapped });
    }
  }

  return {
    ok: true,
    entityType,
    format: parsed.format,
    mode,
    headers: parsed.headers,
    columnMap,
    availableFields: [...cfg.textFields, ...cfg.intFields, ...cfg.floatFields, 'status', 'verification_status'],
    totalRows: parsed.records.length,
    validCount,
    invalidCount,
    duplicateCount,
    insertCount,
    updateCount,
    samplePreview,
    sampleErrors
  };
}

function applyRowToDb(db, cfg, entityType, mapped, existingId, actorName) {
  const now = Date.now();
  const cols = [];
  const vals = [];
  const allowedCols = new Set([...cfg.textFields, ...cfg.intFields, ...cfg.floatFields, 'status', ...(entityType !== 'fees' && entityType !== 'taxonomies' ? ['verification_status'] : [])]);

  for (const [k, v] of Object.entries(mapped)) {
    if (!allowedCols.has(k)) continue;
    cols.push(k);
    vals.push(k === 'external_code' && !v ? null : v);
  }
  if (!cols.includes('status')) {
    cols.push('status');
    vals.push('draft');
  }
  if (entityType !== 'taxonomies' && !cols.includes('updated_by')) {
    cols.push('updated_by');
    vals.push(actorName);
  }

  if (existingId) {
    const sets = cols.map(c => `${c} = ?`).concat('updated_at = ?');
    db.prepare(`UPDATE ${cfg.table} SET ${sets.join(', ')} WHERE id = ?`).run(...vals, now, existingId);
    return { action: 'updated', id: existingId };
  }

  if (entityType !== 'taxonomies') {
    cols.push('created_by');
    vals.push(actorName);
  }
  cols.push('created_at', 'updated_at');
  vals.push(now, now);
  const placeholders = cols.map(() => '?').join(', ');
  const res = db.prepare(`INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${placeholders})`).run(...vals);
  return { action: 'inserted', id: Number(res.lastInsertRowid) };
}

export async function runBulkImportSyncOrAsync(db, opts = {}, session = null, { asyncBg = false } = {}) {
  const entityType = String(opts.entity || 'colleges').toLowerCase();
  const cfg = getEntityConfig(entityType);
  if (!cfg) return { ok: false, status: 400, error: `Unsupported entity: ${entityType}` };

  const mode = ['insert', 'update', 'upsert', 'preview'].includes(opts.mode) ? opts.mode : 'upsert';
  const actor = session?.username || 'admin';
  const parsed = opts.records ? { format: 'retry', headers: opts.headers || [], records: opts.records } : parseUploadPayload(opts);
  const columnMap = opts.columnMap && Object.keys(opts.columnMap).length
    ? opts.columnMap
    : inferColumnMap(parsed.headers, entityType);

  if (mode === 'preview') {
    return previewImport(db, opts);
  }

  const now = Date.now();
  const jobRes = db.prepare(`
    INSERT INTO background_jobs (
      job_type, entity_type, status, total_rows, mode, filename,
      params_json, created_by, created_at, started_at
    ) VALUES ('import', ?, 'running', ?, ?, ?, ?, ?, ?, ?)
  `).run(
    entityType,
    parsed.records.length,
    mode,
    String(opts.filename || 'upload.csv').slice(0, 140),
    JSON.stringify({ columnMap, mode }),
    actor,
    now,
    now
  );
  const jobId = Number(jobRes.lastInsertRowid);

  const execute = async () => {
    const CHUNK = 250;
    const seenKeys = new Set();
    let processed = 0;
    let inserted = 0;
    let updated = 0;
    let failed = 0;
    let duplicates = 0;
    const errorRows = [];

    for (let start = 0; start < parsed.records.length; start += CHUNK) {
      const slice = parsed.records.slice(start, start + CHUNK);
      db.exec('BEGIN');
      try {
        for (const r of slice) {
          processed++;
          const check = mapAndValidateRow(db, cfg, entityType, r.rowNum, r.raw, columnMap, seenKeys, mode);
          if (!check.ok) {
            failed++;
            if (check.isDuplicate) duplicates++;
            if (errorRows.length < 2000) {
              errorRows.push({ rowNum: r.rowNum, error: check.error, raw: r.raw });
            }
            continue;
          }
          db.exec('SAVEPOINT sp_row');
          try {
            const applied = applyRowToDb(db, cfg, entityType, check.mapped, check.existingId, actor);
            if (applied.action === 'inserted') inserted++;
            else updated++;
            db.exec('RELEASE sp_row');
          } catch (rowErr) {
            db.exec('ROLLBACK TO sp_row');
            db.exec('RELEASE sp_row');
            failed++;
            if (errorRows.length < 2000) {
              errorRows.push({ rowNum: r.rowNum, error: rowErr.message, raw: r.raw });
            }
          }
        }
        db.exec('COMMIT');
      } catch (chunkErr) {
        try { db.exec('ROLLBACK'); } catch { }
        failed += slice.length;
        if (errorRows.length < 2000) {
          errorRows.push({ rowNum: slice[0]?.rowNum || 0, error: `Batch transaction failed: ${chunkErr.message}`, raw: {} });
        }
      }

      db.prepare(`
        UPDATE background_jobs SET processed_rows = ?, success_rows = ?, failed_rows = ?, skipped_rows = ?
        WHERE id = ?
      `).run(processed, inserted + updated, failed, duplicates, jobId);

      if (start + CHUNK < parsed.records.length) {
        await new Promise(resolve => setImmediate(resolve));
      }
    }

    const finalStatus = failed === 0 ? 'completed' : ((inserted + updated) > 0 ? 'partial' : 'failed');
    const summary = { totalRows: parsed.records.length, inserted, updated, failed, duplicates };
    db.prepare(`
      UPDATE background_jobs
      SET status = ?, processed_rows = ?, success_rows = ?, failed_rows = ?, skipped_rows = ?,
          summary_json = ?, errors_json = ?, finished_at = ?
      WHERE id = ?
    `).run(finalStatus, processed, inserted + updated, failed, duplicates, JSON.stringify(summary), JSON.stringify(errorRows), Date.now(), jobId);

    recordAudit(db, session, {
      action: 'bulk_import',
      entityType,
      entityId: jobId,
      entityLabel: `${opts.filename || 'import'} (${inserted + updated} ok / ${failed} failed)`,
      meta: summary
    });
    return { ok: true, jobId, status: finalStatus, summary, errors: errorRows.slice(0, 50) };
  };

  if (asyncBg) {
    setImmediate(() => { execute().catch(() => { }); });
    return { ok: true, queued: true, jobId, totalRows: parsed.records.length };
  }
  return execute();
}

export async function retryImportJob(db, jobId, session = null) {
  const job = db.prepare('SELECT * FROM background_jobs WHERE id = ? AND job_type = ?').get(jobId, 'import');
  if (!job) return { ok: false, status: 404, error: 'Import job not found.' };
  const errors = JSON.parse(job.errors_json || '[]');
  if (!errors.length) return { ok: false, status: 400, error: 'No failed records recorded in this job.' };
  const params = JSON.parse(job.params_json || '{}');
  const records = errors.filter(e => e && e.raw && Object.keys(e.raw).length).map(e => ({ rowNum: e.rowNum, raw: e.raw }));
  if (!records.length) return { ok: false, status: 400, error: 'Failed rows contain no retryable payload.' };

  return runBulkImportSyncOrAsync(db, {
    entity: job.entity_type,
    mode: params.mode || 'upsert',
    columnMap: params.columnMap || {},
    filename: `retry-job-${jobId}-${job.filename}`,
    headers: Object.keys(records[0].raw),
    records
  }, session, { asyncBg: false });
}

export function listBackgroundJobs(db, limit = 30) {
  return db.prepare(`
    SELECT id, job_type, entity_type, status, total_rows, processed_rows,
           success_rows, failed_rows, skipped_rows, mode, filename,
           summary_json, created_by, created_at, started_at, finished_at
    FROM background_jobs
    ORDER BY id DESC
    LIMIT ?
  `).all(Math.min(100, Math.max(5, parseInt(limit, 10) || 30)));
}

export function getBackgroundJob(db, id) {
  const row = db.prepare('SELECT * FROM background_jobs WHERE id = ?').get(id);
  if (!row) return null;
  return {
    ...row,
    summary: JSON.parse(row.summary_json || '{}'),
    errors: JSON.parse(row.errors_json || '[]')
  };
}

export function getJobErrorReportCsv(db, id) {
  const job = getBackgroundJob(db, id);
  if (!job) return null;
  const rows = (job.errors || []).map(e => ({
    rowNum: e.rowNum,
    error: e.error,
    ...e.raw
  }));
  const headerSet = new Set(['rowNum', 'error']);
  rows.forEach(r => Object.keys(r).forEach(k => headerSet.add(k)));
  const headers = [...headerSet];
  return {
    filename: `import-errors-job-${id}.csv`,
    contentType: 'text/csv; charset=utf-8',
    body: buildCsv(headers, rows)
  };
}

/* ==================== EXPORT SYSTEM (FILTERED / SELECTED / ALL) ==================== */

export function exportEntitiesData(db, opts = {}) {
  const entityType = String(opts.entity || 'colleges').toLowerCase();
  const cfg = getEntityConfig(entityType);
  if (!cfg) return { ok: false, status: 400, error: `Unknown entity: ${entityType}` };

  const format = String(opts.format || 'csv').toLowerCase() === 'xlsx' ? 'xlsx' : 'csv';
  let rows = [];

  if (Array.isArray(opts.ids) && opts.ids.length) {
    const cleanIds = opts.ids.map(n => parseInt(n, 10)).filter(n => Number.isFinite(n) && n > 0);
    if (cleanIds.length) {
      const ph = cleanIds.map(() => '?').join(', ');
      rows = db.prepare(`SELECT * FROM ${cfg.table} WHERE id IN (${ph}) ORDER BY id ASC`).all(...cleanIds);
    }
  } else {
    // Stream in chunks up to 25,000 filtered rows cleanly
    const res = listEntities(db, entityType, { ...(opts.filters || {}), page: 1, pageSize: 100 });
    rows = res.items || [];
    const totalPages = Math.min(250, res.totalPages || 1);
    for (let p = 2; p <= totalPages; p++) {
      const nxt = listEntities(db, entityType, { ...(opts.filters || {}), page: p, pageSize: 100 });
      rows.push(...(nxt.items || []));
    }
  }

  const defaultHeaders = Object.keys(rows[0] || { id: '', name: '', slug: '', status: '' })
    .filter(k => !['internal_notes', 'schema_json', 'extra_json'].includes(k));
  const headers = Array.isArray(opts.fields) && opts.fields.length ? opts.fields : defaultHeaders;
  const stamp = new Date().toISOString().slice(0, 10);

  if (format === 'xlsx') {
    return {
      ok: true,
      filename: `a360-${entityType}-${stamp}.xlsx`,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      body: buildXlsx(headers, rows, entityType),
      count: rows.length
    };
  }
  return {
    ok: true,
    filename: `a360-${entityType}-${stamp}.csv`,
    contentType: 'text/csv; charset=utf-8',
    body: buildCsv(headers, rows),
    count: rows.length
  };
}
