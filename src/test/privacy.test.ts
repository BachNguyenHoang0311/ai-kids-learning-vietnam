import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Guard against re-introducing the upstream owner's personal data (name, photos, profile
 * image). LICENSE is excluded on purpose: the MIT copyright notice must be kept.
 */
const ROOT = join(__dirname, '..', '..');
const SCAN = ['src', 'public', 'index.html', 'README.md', 'api', 'vercel.json'];
const FORBIDDEN = [/kashika/i, /2025-02-26/];
const SELF = 'privacy.test.ts';

function walk(path: string): string[] {
  const st = statSync(path);
  if (st.isFile()) return [path];
  return readdirSync(path).flatMap((name) => walk(join(path, name)));
}

describe('privacy', () => {
  const files = SCAN.flatMap((p) => walk(join(ROOT, p))).filter((f) => !f.endsWith(SELF));

  it('ships no personal photo folders', () => {
    expect(files.some((f) => /[\\/](gallery|profile)[\\/]/.test(f.replace(ROOT, '')))).toBe(false);
    expect(files.some((f) => /\.(jpe?g|JPG)$/.test(f))).toBe(false);
  });

  it.each(FORBIDDEN.map((r) => [r.source, r] as const))('contains no identifying string %s', (_label, pattern) => {
    const hits = files.filter((f) => /\.(tsx?|js|json|html|md|webmanifest|svg|css)$/.test(f) && pattern.test(readFileSync(f, 'utf8')));
    expect(hits.map((h) => h.replace(ROOT, ''))).toEqual([]);
  });
});
