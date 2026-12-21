import { readdirSync, readFileSync, existsSync, statSync } from 'fs';
import { join, dirname, resolve } from 'path';

const distDir = resolve('dist');

function findHtmlFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...findHtmlFiles(full));
    } else if (entry.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

const htmlFiles = findHtmlFiles(distDir);
const attrRe = /\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;
const broken = [];
let checked = 0;

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  let m;
  while ((m = attrRe.exec(html)) !== null) {
    const raw = m[1].trim();
    if (
      !raw ||
      raw.startsWith('#') ||
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('tel:') ||
      raw.startsWith('data:') ||
      raw.startsWith('javascript:')
    ) {
      continue;
    }

    // Strip query string and hash
    const clean = raw.split('?')[0].split('#')[0];
    if (!clean || clean.includes('${')) continue; // Skip JS template expressions in the embedded offline demo.

    // Ignore bench photo optional assets if intentionally placeholder-guarded
    if (clean.startsWith('assets/bench-photo-')) continue;

    checked++;
    const targetPath = clean.startsWith('/')
      ? join(distDir, clean.slice(1))
      : resolve(dirname(file), clean);

    const ok =
      existsSync(targetPath) ||
      existsSync(join(targetPath, 'index.html'));

    if (!ok) {
      broken.push({ file: file.replace(distDir, 'dist'), raw, targetPath });
    }
  }
}

if (broken.length > 0) {
  console.error(`FAIL: Found ${broken.length} broken internal link(s) across ${htmlFiles.length} HTML file(s):`);
  for (const b of broken) {
    console.error(`  - ${b.file}: ${b.raw} -> missing (${b.targetPath})`);
  }
  process.exit(1);
} else {
  console.log(`OK: Checked ${checked} internal href/src link(s) across ${htmlFiles.length} HTML file(s) — 0 broken.`);
}
