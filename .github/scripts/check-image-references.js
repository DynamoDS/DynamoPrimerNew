#!/usr/bin/env node
/**
 * Validates that every relative image reference in the repo's Markdown files
 * points to a file that exists in the git tree, comparing paths case-sensitively.
 *
 * Why: Windows and macOS are case-insensitive, so a reference like `Aa_Foo.jpg`
 * renders locally even when the file is `AA_Foo.jpg`. GitBook Git Sync is
 * case-sensitive, so the image breaks on the published Primer (see DYN-11119).
 *
 * Usage: node .github/scripts/check-image-references.js
 * Exit code 1 if any reference is a case mismatch or points to a missing file.
 * No dependencies; requires Node 18+ and git.
 */
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

// Directories that are not published content.
const IGNORED_PREFIXES = [".agents/", ".github/", ".claude/"];

const tracked = execFileSync("git", ["ls-files", "-z"], {
  encoding: "utf8",
  maxBuffer: 256 * 1024 * 1024,
})
  .split("\0")
  .filter(Boolean);

const exact = new Set(tracked);
const byLower = new Map();
for (const f of tracked) {
  const key = f.toLowerCase();
  if (!byLower.has(key)) byLower.set(key, f);
}

// ![alt](path), ![alt](<path with spaces>), and <img src="path">
const mdImage = /!\[[^\]]*\]\((?:<([^>]+)>|([^)\s]+))/g;
const htmlImage = /<img\b[^>]*?\bsrc=["']([^"']+)["']/gi;

function isExternal(ref) {
  return /^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(ref);
}

function decode(ref) {
  const noQuery = ref.split(/[?#]/)[0].replace(/\\&/g, "&"); // GitBook escapes & as \&
  try {
    return decodeURIComponent(noQuery);
  } catch {
    return noQuery;
  }
}

const problems = [];
let checked = 0;

for (const file of tracked) {
  if (!file.toLowerCase().endsWith(".md")) continue;
  if (IGNORED_PREFIXES.some((p) => file.startsWith(p))) continue;

  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    const refs = [];
    for (const m of line.matchAll(mdImage)) refs.push(m[1] || m[2]);
    for (const m of line.matchAll(htmlImage)) refs.push(m[1]);

    for (const raw of refs) {
      if (!raw || isExternal(raw)) continue;
      const rel = decode(raw);
      // Repo-root-relative if it starts with "/", otherwise relative to the page.
      const resolved = rel.startsWith("/")
        ? path.posix.normalize(rel.slice(1))
        : path.posix.normalize(path.posix.join(path.posix.dirname(file), rel));
      checked++;
      if (exact.has(resolved)) continue;

      const match = byLower.get(resolved.toLowerCase());
      problems.push({
        file,
        line: idx + 1,
        ref: rel,
        kind: match ? "case" : "missing",
        actual: match,
      });
    }
  });
}

for (const p of problems) {
  const msg =
    p.kind === "case"
      ? `Image path casing mismatch: "${p.ref}" should be "${path.posix.relative(
          path.posix.dirname(p.file),
          p.actual
        )}"`
      : `Image not found in repo: "${p.ref}"`;
  // GitHub Actions annotation (shows inline on the PR); harmless in a terminal.
  console.log(`::error file=${p.file},line=${p.line}::${msg}`);
  console.log(`${p.file}:${p.line}  ${msg}`);
}

const caseCount = problems.filter((p) => p.kind === "case").length;
console.log(
  `\nChecked ${checked} image references: ${caseCount} casing mismatches, ${
    problems.length - caseCount
  } missing.`
);
process.exit(problems.length ? 1 : 0);
