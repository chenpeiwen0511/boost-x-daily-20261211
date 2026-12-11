// Entry point for make.fun's "Boost make.fun's newest posts on X" bounty.
// The entry is the list of posts in POSTS.json; this program only has to hand
// that file to the grader at /output/POSTS.json, byte for byte, and exit 0.
// Node 22.18+ runs this file directly (types are stripped, no build step).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const botDir = resolve(process.env.MAKEFUN_BOT_DIR ?? process.cwd());
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const sourcePath = join(botDir, 'POSTS.json');
const targetPath = join(outputDir, 'POSTS.json');

function assertPostList(bytes: Buffer): void {
  const parsed = JSON.parse(bytes.toString('utf8')) as { posts?: unknown };
  if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
    throw new Error('POSTS.json must hold a non-empty "posts" array');
  }
  for (const post of parsed.posts) {
    if (typeof post !== 'string' || !/^https:\/\/(x|twitter)\.com\//.test(post)) {
      throw new Error(`not a post address: ${String(post)}`);
    }
  }
}

function main(): void {
  const bytes = readFileSync(sourcePath);
  assertPostList(bytes);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(targetPath, bytes);
  process.stdout.write(`copied ${bytes.length} bytes to ${targetPath}\n`);
}

try {
  main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(`POSTS.json could not be copied: ${message}\n`);
  process.exit(1);
}
