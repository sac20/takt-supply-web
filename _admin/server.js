#!/usr/bin/env node
/**
 * Takt Supply — Local Admin Command Center Server
 * Corre exclusivamente en 127.0.0.1:3030 (privado, fuera de GitHub Pages gracias al prefijo _admin/).
 * Sin dependencias externas de runtime (Node 20+ nativo).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const PORT = Number(process.env.PORT || 3030);
const HOST = '127.0.0.1';
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(__dirname, 'public');
const CACHE_DIR = path.join(__dirname, '.cache');
const SHEETS_CACHE_FILE = path.join(CACHE_DIR, 'sheets.json');
const RAW_SHEETS_FILE = path.join(CACHE_DIR, 'raw_sheets.json');

const SPREADSHEET_ID = '1hL4VmE7ebQ97W-5yzcp8anWWFOx-wNSa0aSZWKwKZGI';
const GITHUB_REPO = 'sac20/takt-supply-web';
const LIVE_DOMAIN = 'https://taktsupply.de';

// Load optional .env.local if present
const ENV_LOCAL = {};
const envPath = path.join(ROOT_DIR, '.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) ENV_LOCAL[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

fs.mkdirSync(CACHE_DIR, { recursive: true });

// ---------- HELPERS ----------

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function execCmd(cmd, args, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { cwd: ROOT_DIR, timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) return reject(new Error(stderr || err.message));
      resolve(stdout);
    });
  });
}

// ---------- PARSERS: ROADMAP, DEPARTMENTS & CONFIG ----------

function parseMainJsConfig() {
  const mainJsPath = path.join(ROOT_DIR, 'assets', 'js', 'main.js');
  if (!fs.existsSync(mainJsPath)) return { rfqEndpoint: '', cfToken: '', whatsapp: '', email: '' };
  const src = fs.readFileSync(mainJsPath, 'utf8');
  const pick = (name) => {
    const m = src.match(new RegExp(`const\\s+${name}\\s*=\\s*['"]([^'"]*)['"]`));
    return m ? m[1] : '';
  };
  return {
    rfqEndpoint: pick('RFQ_ENDPOINT_URL'),
    cfToken: pick('CF_ANALYTICS_TOKEN'),
    whatsapp: pick('WHATSAPP_NUMBER'),
    email: pick('CONTACT_EMAIL')
  };
}

function parseRoadmap() {
  const p = path.join(ROOT_DIR, 'docs', 'ROADMAP.md');
  if (!fs.existsSync(p)) return [];
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
  let currentTier = 'P0';
  const items = [];

  for (const line of lines) {
    if (line.startsWith('## Prioridades P0')) currentTier = 'P0';
    else if (line.startsWith('## Prioridades P1')) currentTier = 'P1';
    else if (line.startsWith('## Prioridades P2')) currentTier = 'P2';

    if (line.startsWith('| `')) {
      const cols = line.split('|').map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 5) {
        const id = cols[0].replace(/`/g, '');
        const depto = cols[1];
        const tarea = cols[2].replace(/\*\*/g, '');
        const impacto = cols[3].replace(/\*/g, '');
        const estadoRaw = cols[4];
        const issueMatch = estadoRaw.match(/#(\d+)/);
        const status = /completado/i.test(estadoRaw)
          ? 'done'
          : /espera/i.test(estadoRaw)
            ? 'waiting'
            : 'pending';
        items.push({
          id,
          tier: currentTier,
          depto,
          tarea,
          impacto,
          estadoRaw,
          status,
          issueNumber: issueMatch ? Number(issueMatch[1]) : null
        });
      }
    }
  }
  return items;
}

function parseDepartmentDocs() {
  const depts = [
    { key: 'it', name: 'IT & Arquitectura', skill: 'takt-it', color: '#1D76DB', docPath: 'docs/it/README.md' },
    { key: 'marketing', name: 'Marketing & Conversión RFQ', skill: 'takt-marketing', color: '#FF6600', docPath: 'docs/marketing/README.md' },
    { key: 'seo', name: 'SEO Técnico & Contenidos', skill: 'takt-seo', color: '#0E8A16', docPath: 'docs/seo/README.md' },
    { key: 'legal', name: 'Legal & Cumplimiento (.de / CO)', skill: 'takt-legal', color: '#B60205', docPath: 'docs/legal/README.md' }
  ];

  return depts.map((d) => {
    const full = path.join(ROOT_DIR, d.docPath);
    const checklist = [];
    if (fs.existsSync(full)) {
      const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
      for (const line of lines) {
        const m = line.match(/^\s*-\s*\[([ xX])\]\s*(.+)$/);
        if (m) {
          checklist.push({
            done: m[1].toLowerCase() === 'x',
            text: m[2].replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          });
        }
      }
    }
    const doneCount = checklist.filter((c) => c.done).length;
    const totalCount = checklist.length;
    return {
      ...d,
      doneCount,
      totalCount,
      progressPct: totalCount ? Math.round((doneCount / totalCount) * 100) : 0,
      checklist
    };
  });
}

// ---------- GOOGLE SHEETS SYNC & NORMALIZATION ----------

function rowsToObjects(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const headers = rows[0].map((h) => String(h || '').trim());
  return rows.slice(1).map((row, idx) => {
    const obj = { _rowNumber: idx + 2 };
    headers.forEach((h, colIdx) => {
      if (h) obj[h] = row[colIdx] !== undefined ? String(row[colIdx]) : '';
    });
    return obj;
  }).filter((r) => Object.keys(r).some((k) => k !== '_rowNumber' && r[k] !== ''));
}

function parseGsheetsOutput(textOrObj) {
  if (typeof textOrObj !== 'string') return textOrObj;
  const trimmed = textOrObj.trim();
  if (!trimmed) return {};
  if (trimmed.startsWith('--- ')) {
    const map = {};
    const parts = trimmed.split(/^---\s+(.+?)\s+---\s*$/m);
    // parts: ["", "RFQ_Pipeline", "[...]", "SEO_Keywords_ES_DE", "[...]", ...]
    for (let i = 1; i < parts.length; i += 2) {
      const sheetName = parts[i].trim();
      const jsonChunk = (parts[i + 1] || '').trim();
      try {
        map[sheetName] = jsonChunk ? JSON.parse(jsonChunk) : [];
      } catch (_) {
        map[sheetName] = [];
      }
    }
    return map;
  }
  return JSON.parse(trimmed);
}

function normalizeRawSheets(rawInput) {
  const raw = parseGsheetsOutput(rawInput);
  // Handle different gsheets read-all --json shapes
  const map = {};
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const title = item.sheet || item.title || item.name;
      const rows = item.values || item.rows || item.data;
      if (title && Array.isArray(rows)) map[title] = rows;
    }
  } else if (raw && typeof raw === 'object') {
    if (raw.sheets && Array.isArray(raw.sheets)) {
      for (const s of raw.sheets) {
        const title = s.sheet || s.title || s.name;
        const rows = s.values || s.rows || s.data;
        if (title && Array.isArray(rows)) map[title] = rows;
      }
    } else {
      for (const [k, v] of Object.entries(raw)) {
        if (Array.isArray(v)) map[k] = v;
      }
    }
  }
  return {
    rfqs: rowsToObjects(map.RFQ_Pipeline || []),
    keywords: rowsToObjects(map.SEO_Keywords_ES_DE || []),
    landings: rowsToObjects(map.Plan_Landings_P2 || []).map((l) => {
      const slugEs = (l.Slug_ES || '').replace(/^\/|\/$/g, '');
      const slugDe = (l.Slug_DE || '').replace(/^\/|\/$/g, '');
      return {
        ...l,
        existsEs: slugEs ? fs.existsSync(path.join(ROOT_DIR, slugEs, 'index.html')) : false,
        existsDe: slugDe ? fs.existsSync(path.join(ROOT_DIR, slugDe, 'index.html')) : false
      };
    })
  };
}

async function loadSheetsData(forceRefresh = false) {
  const config = parseMainJsConfig();
  const adminKey = process.env.TAKTSUPPLY_ADMIN_KEY || ENV_LOCAL.TAKTSUPPLY_ADMIN_KEY || '';

  // 1. Try Apps Script Admin endpoint if TAKTSUPPLY_ADMIN_KEY is configured
  if (adminKey && config.rfqEndpoint) {
    try {
      const url = `${config.rfqEndpoint}?action=admin_read&key=${encodeURIComponent(adminKey)}`;
      const resp = await fetch(url, { headers: { Accept: 'application/json' } });
      if (resp.ok) {
        const json = await resp.json();
        if (json && json.ok && json.sheets) {
          const normalized = {
            ...normalizeRawSheets(json.sheets),
            source: 'apps-script-live',
            syncedAt: new Date().toISOString()
          };
          fs.writeFileSync(SHEETS_CACHE_FILE, JSON.stringify(normalized, null, 2));
          return normalized;
        }
      }
    } catch (_) { /* fallback */ }
  }

  // 2. Try gsheets CLI if available and authorized in current environment
  if (forceRefresh || !fs.existsSync(SHEETS_CACHE_FILE)) {
    try {
      const out = await execCmd('gsheets', ['readonly', 'read-all', SPREADSHEET_ID, '--json'], 10000);
      const normalized = {
        ...normalizeRawSheets(out),
        source: 'gsheets-cli-live',
        syncedAt: new Date().toISOString()
      };
      fs.writeFileSync(SHEETS_CACHE_FILE, JSON.stringify(normalized, null, 2));
      return normalized;
    } catch (_) { /* fallback to raw_sheets.json or cache */ }
  }

  // 3. Seed from raw_sheets.json if sheets.json not built yet
  if (!fs.existsSync(SHEETS_CACHE_FILE) && fs.existsSync(RAW_SHEETS_FILE)) {
    try {
      const rawText = fs.readFileSync(RAW_SHEETS_FILE, 'utf8');
      const normalized = {
        ...normalizeRawSheets(rawText),
        source: 'local-cache',
        syncedAt: fs.statSync(RAW_SHEETS_FILE).mtime.toISOString()
      };
      fs.writeFileSync(SHEETS_CACHE_FILE, JSON.stringify(normalized, null, 2));
      return normalized;
    } catch (_) { /* ignore */ }
  }

  // 4. Return cached sheets.json
  if (fs.existsSync(SHEETS_CACHE_FILE)) {
    const cached = JSON.parse(fs.readFileSync(SHEETS_CACHE_FILE, 'utf8'));
    // Re-evaluate local filesystem existence for P2 landings
    if (Array.isArray(cached.landings)) {
      cached.landings = cached.landings.map((l) => {
        const slugEs = (l.Slug_ES || '').replace(/^\/|\/$/g, '');
        const slugDe = (l.Slug_DE || '').replace(/^\/|\/$/g, '');
        return {
          ...l,
          existsEs: slugEs ? fs.existsSync(path.join(ROOT_DIR, slugEs, 'index.html')) : false,
          existsDe: slugDe ? fs.existsSync(path.join(ROOT_DIR, slugDe, 'index.html')) : false
        };
      });
    }
    return cached;
  }

  return { rfqs: [], keywords: [], landings: [], source: 'empty', syncedAt: null };
}

async function updateRfqRow({ rowNumber, estado, valorEur, seguimiento }) {
  const row = Number(rowNumber);
  if (!row || row < 2) throw new Error('Fila inválida');

  const config = parseMainJsConfig();
  const adminKey = process.env.TAKTSUPPLY_ADMIN_KEY || ENV_LOCAL.TAKTSUPPLY_ADMIN_KEY || '';
  let syncedRemote = false;
  let syncMethod = 'local-cache';

  // 1. Try Apps Script Admin update if key configured
  if (adminKey && config.rfqEndpoint) {
    try {
      const resp = await fetch(config.rfqEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'admin_update_rfq',
          key: adminKey,
          rowNumber: row,
          estado,
          valorEur,
          seguimiento
        })
      });
      if (resp.ok) {
        const j = await resp.json().catch(() => ({}));
        if (j && j.ok) {
          syncedRemote = true;
          syncMethod = 'apps-script-live';
        }
      }
    } catch (_) { /* try gsheets CLI next */ }
  }

  // 2. Try gsheets CLI
  if (!syncedRemote) {
    try {
      const escapeCell = (v) => String(v ?? '').replace(/,/g, '\\,').replace(/\|/g, ' ');
      const range = `RFQ_Pipeline!M${row}:O${row}`;
      const line = `${escapeCell(estado)},${escapeCell(valorEur)},${escapeCell(seguimiento)}`;
      await execCmd('gsheets', ['mutate', 'write', SPREADSHEET_ID, range, line], 10000);
      syncedRemote = true;
      syncMethod = 'gsheets-cli-live';
    } catch (_) { /* update local cache below */ }
  }

  // Always update local cache immediately for snappy UI
  const current = await loadSheetsData(false);
  current.rfqs = (current.rfqs || []).map((r) => {
    if (Number(r._rowNumber) === row) {
      return {
        ...r,
        Estado: estado,
        Valor_EUR: valorEur,
        Seguimiento: seguimiento
      };
    }
    return r;
  });
  current.syncedAt = new Date().toISOString();
  fs.writeFileSync(SHEETS_CACHE_FILE, JSON.stringify(current, null, 2));

  return { ok: true, syncedRemote, syncMethod };
}

// ---------- LIVE GITHUB API ----------

async function fetchGitHubSummary() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'TaktSupply-Admin-Dashboard/1.0'
  };
  const token = process.env.GITHUB_TOKEN || ENV_LOCAL.GITHUB_TOKEN || '';
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const [issuesResp, commitResp, runsResp] = await Promise.all([
      fetch(`https://api.github.com/repos/${GITHUB_REPO}/issues?state=all&per_page=50`, { headers }),
      fetch(`https://api.github.com/repos/${GITHUB_REPO}/commits/main`, { headers }),
      fetch(`https://api.github.com/repos/${GITHUB_REPO}/actions/runs?per_page=5`, { headers })
    ]);

    const issuesRaw = issuesResp.ok ? await issuesResp.json() : [];
    const commitRaw = commitResp.ok ? await commitResp.json() : null;
    const runsRaw = runsResp.ok ? await runsResp.json() : { workflow_runs: [] };

    const issues = Array.isArray(issuesRaw)
      ? issuesRaw
          .filter((i) => !i.pull_request)
          .map((i) => ({
            number: i.number,
            title: i.title,
            state: i.state,
            url: i.html_url,
            labels: (i.labels || []).map((l) => ({ name: l.name, color: l.color })),
            updatedAt: i.updated_at
          }))
      : [];

    const headCommit = commitRaw && commitRaw.sha
      ? {
          sha: commitRaw.sha.slice(0, 7),
          message: (commitRaw.commit && commitRaw.commit.message || '').split('\n')[0],
          date: commitRaw.commit && commitRaw.commit.author && commitRaw.commit.author.date,
          url: commitRaw.html_url
        }
      : null;

    const runs = Array.isArray(runsRaw.workflow_runs)
      ? runsRaw.workflow_runs.map((r) => ({
          id: r.id,
          name: r.name,
          status: r.status,
          conclusion: r.conclusion,
          createdAt: r.created_at,
          url: r.html_url
        }))
      : [];

    return { ok: true, issues, headCommit, runs };
  } catch (err) {
    return { ok: false, error: err.message, issues: [], headCommit: null, runs: [] };
  }
}

// ---------- LIVE PRODUCTION & DSGVO HEALTH AUDIT ----------

async function runLiveHealthAudit() {
  const targets = [
    { path: '/', label: 'Home Español (ES)', expectHtml: true, expectHreflang: true },
    { path: '/de/', label: 'Home Alemán (DE)', expectHtml: true, expectHreflang: true },
    { path: '/impressum/', label: 'Impressum (§ 5 DDG)', expectHtml: true, expectHreflang: false },
    { path: '/datenschutz/', label: 'Datenschutzerklärung (DSGVO)', expectHtml: true, expectHreflang: false },
    { path: '/sitemap.xml', label: 'Sitemap XML Multilingüe', expectHtml: false, expectHreflang: false },
    { path: '/robots.txt', label: 'Robots.txt', expectHtml: false, expectHreflang: false },
    { path: '/assets/og-image.png', label: 'Open Graph Image (1200×630)', expectHtml: false, expectHreflang: false }
  ];

  const results = await Promise.all(
    targets.map(async (t) => {
      const url = `${LIVE_DOMAIN}${t.path}`;
      const t0 = Date.now();
      try {
        const resp = await fetch(url, { redirect: 'follow' });
        const latencyMs = Date.now() - t0;
        const setCookie = resp.headers.get('set-cookie');
        let hasCanonical = null;
        let hasHreflang = null;
        let dsgvoLeaks = [];

        if (t.expectHtml) {
          const html = await resp.text();
          hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
          hasHreflang = t.expectHreflang ? /<link[^>]+hreflang=["']de-DE["']/i.test(html) : null;
          if (/fonts\.googleapis\.com/i.test(html)) dsgvoLeaks.push('fonts.googleapis.com');
          if (/fonts\.gstatic\.com/i.test(html)) dsgvoLeaks.push('fonts.gstatic.com');
          if (/cdn\.tailwindcss\.com/i.test(html)) dsgvoLeaks.push('cdn.tailwindcss.com');
        } else {
          await resp.arrayBuffer();
        }

        return {
          url,
          path: t.path,
          label: t.label,
          ok: resp.ok && dsgvoLeaks.length === 0 && !setCookie,
          status: resp.status,
          latencyMs,
          zeroCookies: !setCookie,
          hasCanonical,
          hasHreflang,
          dsgvoClean: dsgvoLeaks.length === 0,
          dsgvoLeaks
        };
      } catch (err) {
        return {
          url,
          path: t.path,
          label: t.label,
          ok: false,
          status: 0,
          latencyMs: Date.now() - t0,
          error: err.message
        };
      }
    })
  );

  return {
    checkedAt: new Date().toISOString(),
    domain: LIVE_DOMAIN,
    allOk: results.every((r) => r.ok),
    results
  };
}

// ---------- STATIC FILE SERVER ----------

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8'
};

function serveStaticFile(res, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.woff2' ? 'public, max-age=86400' : 'no-cache'
  });
  fs.createReadStream(filePath).pipe(res);
}

// ---------- HTTP ROUTER ----------

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${HOST}:${PORT}`);
    const pathname = parsedUrl.pathname;

    // API endpoints
    if (pathname === '/api/dashboard' && req.method === 'GET') {
      const force = parsedUrl.searchParams.get('refresh') === '1';
      const [sheets, github] = await Promise.all([
        loadSheetsData(force),
        fetchGitHubSummary()
      ]);
      const roadmap = parseRoadmap();
      const departments = parseDepartmentDocs();
      const config = parseMainJsConfig();
      const cnamePath = path.join(ROOT_DIR, 'CNAME');
      const cname = fs.existsSync(cnamePath) ? fs.readFileSync(cnamePath, 'utf8').trim() : '';

      return sendJson(res, 200, {
        ok: true,
        project: {
          name: 'Takt Supply',
          domain: LIVE_DOMAIN,
          cname,
          spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`,
          githubUrl: `https://github.com/${GITHUB_REPO}`,
          cloudflareUrl: 'https://dash.cloudflare.com',
          rfqConfigured: Boolean(config.rfqEndpoint),
          rfqEndpoint: config.rfqEndpoint,
          cfAnalyticsConfigured: Boolean(config.cfToken),
          cfTokenMasked: config.cfToken ? `${config.cfToken.slice(0, 6)}…${config.cfToken.slice(-4)}` : '',
          contactEmail: config.email,
          whatsapp: config.whatsapp
        },
        roadmap,
        departments,
        sheets,
        github
      });
    }

    if (pathname === '/api/health' && req.method === 'GET') {
      const report = await runLiveHealthAudit();
      return sendJson(res, 200, { ok: true, report });
    }

    if (pathname === '/api/rfq/update' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const result = await updateRfqRow(body);
      return sendJson(res, 200, result);
    }

    if (pathname === '/api/rfq/test' && req.method === 'POST') {
      const config = parseMainJsConfig();
      if (!config.rfqEndpoint) {
        return sendJson(res, 400, { ok: false, error: 'RFQ_ENDPOINT_URL no está configurado' });
      }
      const payload = {
        lang: 'es',
        name: 'Test Admin Dashboard',
        company: 'Takt Supply Control Panel',
        email: config.email || 'cotizaciones@taktsupply.de',
        city: 'Leipzig / Bogotá',
        phone: "'+49 174 1754020",
        incoterm: 'CIP Aeropuerto El Dorado (BOG)',
        fileName: '',
        items: [{ brand: 'Festo', part: 'MFH-5-1/4 (19758)', qty: '2', urgency: 'Urgente (1-2 semanas)' }],
        notes: 'Disparo de prueba desde Admin Dashboard'
      };
      await fetch(config.rfqEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const sheets = await loadSheetsData(true);
      return sendJson(res, 200, { ok: true, sheets });
    }

    // Serve shared repo assets (/assets/css/fonts.css, /assets/fonts/*, /favicon.svg) for 0 external requests
    if (pathname.startsWith('/assets/') || pathname === '/favicon.svg' || pathname === '/favicon.ico') {
      const safeRel = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
      return serveStaticFile(res, path.join(ROOT_DIR, safeRel));
    }

    // Serve Admin SPA static files
    const targetFile = pathname === '/' ? 'index.html' : pathname.slice(1);
    const resolved = path.resolve(PUBLIC_DIR, targetFile);
    if (!resolved.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    return serveStaticFile(res, resolved);
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\n========================================================`);
  console.log(`  TAKT SUPPLY — Admin Command Center`);
  console.log(`  URL Local Privada: http://${HOST}:${PORT}`);
  console.log(`  (100% local · Excluido de GitHub Pages en _admin/)`);
  console.log(`========================================================\n`);
});
