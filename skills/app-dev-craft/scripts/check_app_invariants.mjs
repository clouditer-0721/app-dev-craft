#!/usr/bin/env node
// Deterministic Harness checker for app-dev-craft:
// 1) ErrorCode 1-to-1 uniqueness & catalog registration
// 2) Strict Backend/Core <-> Frontend/UI layer boundary (single-file anchors OR multi-file dirs)

import fs from 'node:fs';
import path from 'node:path';

const targetArg = process.argv[2];
if (!targetArg) {
  console.error('Usage: node check_app_invariants.mjs <single-file-or-dir>');
  process.exit(2);
}

const targetPath = path.resolve(targetArg);
if (!fs.existsSync(targetPath)) {
  console.error(`Path not found: ${targetPath}`);
  process.exit(2);
}

const CODE_RE = /\bE-[A-Z]{2,5}-\d{3}\b/g;
const EXT_OK = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.html', '.vue', '.svelte', '.dart', '.kt']);
const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage']);

function collectFiles(p) {
  const st = fs.statSync(p);
  if (st.isFile()) return [p];
  const out = [];
  for (const entry of fs.readdirSync(p, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(p, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else if (EXT_OK.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

const files = collectFiles(targetPath);
const errors = [];
const warnings = [];

// --- Check 1: ErrorCatalog & 1-to-1 error code usage ---
const catalogCodes = new Map(); // code -> { file, line, msgLen }
const originUses = new Map();   // code -> [{ file, line }]

const CATALOG_ENTRY_RE = /['"`](E-[A-Z]{2,5}-\d{3})['"`]\s*:\s*\{[^}]*userMessage\s*:\s*['"`]([^'"`]*)['"`]/g;

for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8');
  const lines = raw.split(/\r?\n/);

  // Detect ErrorCatalog definitions
  let m;
  CATALOG_ENTRY_RE.lastIndex = 0;
  const catalogLineSet = new Set();
  while ((m = CATALOG_ENTRY_RE.exec(raw)) !== null) {
    const code = m[1];
    const msg = m[2];
    const lineNo = raw.slice(0, m.index).split(/\r?\n/).length;
    catalogLineSet.add(lineNo);
    if (catalogCodes.has(code)) {
      errors.push(`[ErrorCatalog] Duplicate definition of ${code} at ${file}:${lineNo}`);
    } else {
      catalogCodes.set(code, { file, line: lineNo, msgLen: msg.length });
    }
    if (msg.length > 24) {
      warnings.push(`[ErrorCatalog] userMessage too long (${msg.length} chars > 24) for ${code} at ${file}:${lineNo}`);
    }
  }

  // Detect throw/fail/createError usages (skip test files & catalog definition lines)
  const isTest = /\.(test|spec)\.[jt]sx?$/i.test(file);
  if (isTest) continue;

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    if (catalogLineSet.has(lineNo)) return;
    if (/^\s*\/\//.test(line)) return;

    const matches = line.match(CODE_RE);
    if (!matches) return;
    for (const code of matches) {
      // Only count actual creation/throw/emit sites, or flag all non-catalog occurrences
      if (!originUses.has(code)) originUses.set(code, []);
      originUses.get(code).push({ file, line: lineNo });
    }
  });
}

for (const [code, sites] of originUses.entries()) {
  if (catalogCodes.size > 0 && !catalogCodes.has(code)) {
    errors.push(`[ErrorCode] Unregistered code ${code} used at ${sites.map(s => `${path.basename(s.file)}:${s.line}`).join(', ')}`);
  }
  if (sites.length > 1) {
    errors.push(`[ErrorCode] Non-unique code ${code} referenced at ${sites.length} sites (must be 1-to-1): ${sites.map(s => `${path.basename(s.file)}:${s.line}`).join(', ')}`);
  }
}

// --- Check 2: Frontend/Backend layer boundaries ---
const BACKEND_FORBIDDEN = [
  { name: 'DOM access (document.)', re: /\bdocument\./ },
  { name: 'querySelector', re: /\bquerySelector(All)?\s*\(/ },
  { name: 'innerHTML', re: /\.innerHTML\b/ },
  { name: 'requestAnimationFrame', re: /\brequestAnimationFrame\s*\(/ },
];

const FRONTEND_FORBIDDEN = [
  { name: 'direct localStorage', re: /\blocalStorage\./ },
  { name: 'direct sessionStorage', re: /\bsessionStorage\./ },
  { name: 'direct indexedDB', re: /\bindexedDB\b/ },
  { name: 'direct fetch()', re: /\bfetch\s*\(/ },
];

function checkRules(codeBlock, rules, label, file, lineOffset = 0) {
  const lines = codeBlock.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/^\s*\/\//.test(line)) return;
    for (const r of rules) {
      if (r.re.test(line)) {
        errors.push(`[LayerBoundary:${label}] Forbidden ${r.name} at ${path.basename(file)}:${lineOffset + i + 1}`);
      }
    }
  });
}

for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8');
  const norm = file.replace(/\\/g, '/').toLowerCase();

  // Single-file anchor mode
  const l1Idx = raw.indexOf('LAYER 1: BACKEND');
  const l2Idx = raw.indexOf('LAYER 2: CONTRACT');
  const l3Idx = raw.indexOf('LAYER 3: FRONTEND');

  if (l1Idx !== -1 && l2Idx !== -1 && l3Idx !== -1) {
    const l1Block = raw.slice(l1Idx, l2Idx);
    const l3Block = raw.slice(l3Idx);
    const l1Offset = raw.slice(0, l1Idx).split(/\r?\n/).length - 1;
    const l3Offset = raw.slice(0, l3Idx).split(/\r?\n/).length - 1;

    checkRules(l1Block, BACKEND_FORBIDDEN, 'SingleFile-Backend', file, l1Offset);
    checkRules(l3Block, FRONTEND_FORBIDDEN, 'SingleFile-Frontend', file, l3Offset);
    continue;
  }

  // Multi-file directory mode
  if (/\/(core|backend|domain|server)\//.test(norm)) {
    checkRules(stripComments(raw), BACKEND_FORBIDDEN, 'Core/Backend', file, 0);
  } else if (/\/(ui|frontend|views|components)\//.test(norm)) {
    checkRules(stripComments(raw), FRONTEND_FORBIDDEN, 'UI/Frontend', file, 0);
  }
}

// --- Report ---
console.log(`Scanned ${files.length} file(s) | Catalog codes: ${catalogCodes.size} | Checked origins: ${originUses.size}`);
for (const w of warnings) console.warn(`WARN  ${w}`);
for (const e of errors) console.error(`FAIL  ${e}`);

if (errors.length > 0) {
  console.error(`\nInvariant check FAILED with ${errors.length} error(s).`);
  process.exit(1);
}
console.log('PASS  All app-dev-craft invariants satisfied.');
