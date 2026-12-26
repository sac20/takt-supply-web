#!/usr/bin/env node
/**
 * Takt Supply — Automated QA, SEO & DSGVO Compliance Guard (IT-03)
 * Ejecutable localmente (`npm run qa`) y en GitHub Actions (.github/workflows/qa.yml).
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DOMAIN = 'https://taktsupply.de';
const IGNORED_DIRS = new Set(['node_modules', '.git', '_admin', '.agents', 'docs', 'scripts', 'src']);
const FORBIDDEN_CDNS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdn.tailwindcss.com',
  'googletagmanager.com',
  'google-analytics.com'
];

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}

function warn(msg) {
  warnings.push(msg);
}

function collectPublicHtml(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectPublicHtml(full, acc);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

function routeFromHtmlPath(absPath) {
  const rel = path.relative(ROOT, absPath).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function localTargetExists(urlPath) {
  const clean = urlPath.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(ROOT, 'index.html'));
  const rel = clean.replace(/^\/+/, '');
  const exact = path.join(ROOT, rel);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) return true;
  const dirIndex = path.join(ROOT, rel, 'index.html');
  if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) return true;
  return false;
}

// 1. Check CNAME & robots.txt
const cnamePath = path.join(ROOT, 'CNAME');
if (!fs.existsSync(cnamePath) || fs.readFileSync(cnamePath, 'utf8').trim() !== 'taktsupply.de') {
  fail('CNAME debe existir y contener exactamente "taktsupply.de".');
}

const robotsPath = path.join(ROOT, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  fail('Falta robots.txt en raíz.');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes(`Sitemap: ${DOMAIN}/sitemap.xml`)) {
    fail(`robots.txt debe declarar "Sitemap: ${DOMAIN}/sitemap.xml".`);
  }
}

// 2. Scan all public HTML pages
const htmlFiles = collectPublicHtml(ROOT).sort();
if (htmlFiles.length === 0) fail('No se encontraron páginas HTML públicas.');

const discoveredRoutes = new Set();

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file);
  const route = routeFromHtmlPath(file);
  discoveredRoutes.add(route);
  const html = fs.readFileSync(file, 'utf8');

  // DSGVO forbidden third-party CDNs
  for (const cdn of FORBIDDEN_CDNS) {
    if (html.toLowerCase().includes(cdn)) {
      fail(`[DSGVO] ${rel} contiene recurso externo prohibido: ${cdn}`);
    }
  }

  // Essential SEO tags
  if (!/<title>[^<]+<\/title>/i.test(html)) fail(`[SEO] ${rel} no tiene <title>.`);
  if (!/<meta\s+name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)) {
    fail(`[SEO] ${rel} no tiene <meta name="description">.`);
  }
  const expectedCanonical = `${DOMAIN}${route}`;
  const canonicalMatch = html.match(/<link\s+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  if (!canonicalMatch) {
    fail(`[SEO] ${rel} no tiene <link rel="canonical">.`);
  } else if (canonicalMatch[1] !== expectedCanonical) {
    fail(`[SEO] ${rel} canonical="${canonicalMatch[1]}" no coincide con "${expectedCanonical}".`);
  }

  // Exactly 1 H1
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) fail(`[SEO/A11y] ${rel} tiene ${h1Count} etiquetas <h1> (debe ser exactamente 1).`);

  // JSON-LD syntax validation
  const ldMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  ldMatches.forEach((m, idx) => {
    try {
      JSON.parse(m[1]);
    } catch (err) {
      fail(`[Schema.org] JSON-LD #${idx + 1} inválido en ${rel}: ${err.message}`);
    }
  });

  // Internal href / src checks (root-relative paths)
  const attrMatches = [...html.matchAll(/\b(?:href|src)=["'](\/[^"']*)["']/gi)];
  for (const m of attrMatches) {
    const target = m[1];
    if (target.startsWith('//')) continue;
    if (!localTargetExists(target)) {
      fail(`[Link roto] ${rel} apunta a "${target}" pero no existe en el repositorio.`);
    }
  }

  // Verify Cloudflare Web Analytics or main.js present
  if (!html.includes('beacon.min.js') && !html.includes('/assets/js/main.js')) {
    warn(`[Analytics] ${rel} no incluye ni /assets/js/main.js ni Cloudflare Web Analytics.`);
  }
}

// 3. Validate sitemap.xml
const sitemapPath = path.join(ROOT, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  fail('Falta sitemap.xml en raíz.');
} else {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const sitemapRoutes = new Set();

  for (const loc of locs) {
    if (!loc.startsWith(DOMAIN)) {
      fail(`[Sitemap] URL fuera de dominio canónico: ${loc}`);
      continue;
    }
    const r = loc.slice(DOMAIN.length) || '/';
    sitemapRoutes.add(r);
    if (!localTargetExists(r)) {
      fail(`[Sitemap] La URL ${loc} no corresponde a ningún archivo local.`);
    }
  }

  for (const r of discoveredRoutes) {
    if (!sitemapRoutes.has(r)) {
      fail(`[Sitemap] La página pública "${r}" falta en sitemap.xml.`);
    }
  }
}

// 4. Verify compiled CSS & local fonts exist
if (!fs.existsSync(path.join(ROOT, 'assets/css/styles.css'))) {
  fail('Falta assets/css/styles.css (ejecuta npm run build:css).');
}
if (!fs.existsSync(path.join(ROOT, 'assets/css/fonts.css'))) {
  fail('Falta assets/css/fonts.css.');
}

// Summary Output
console.log(`\n=== TAKT SUPPLY QA GUARD (IT-03) ===`);
console.log(`Páginas públicas auditadas: ${htmlFiles.length}`);
htmlFiles.forEach((f) => console.log(`  ✓ ${routeFromHtmlPath(f)} (${path.relative(ROOT, f)})`));

if (warnings.length) {
  console.log(`\nAdvertencias (${warnings.length}):`);
  warnings.forEach((w) => console.log(`  ⚠ ${w}`));
}

if (errors.length) {
  console.error(`\nErrores detectados (${errors.length}):`);
  errors.forEach((e) => console.error(`  ✗ ${e}`));
  process.exit(1);
}

console.log(`\nRESULTADO: 100% PASS (0 fugas DSGVO, SEO/canonical/JSON-LD/sitemap/enlaces OK).\n`);
