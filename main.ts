// boost-x-daily-20261202-0600 — hands the entry's post list to the grader.
//
// The entry is the four posts on X that POSTS.json names, not this code. The house reads POSTS.json
// from the repository and reads each post, and the @makefunai post it answers, on X itself.
//
// main.ts reads POSTS.json from MAKEFUN_BOT_DIR (an absolute path; /bot when unset), accepts only the
// list form {"posts": [...]} naming 1 to 4 https://x.com/<handle>/status/<id> addresses, and copies
// the file byte for byte into MAKEFUN_OUTPUT_DIR (/output when unset), creating that directory.
// Standard library only: no network, no child processes, no npm, nothing read from a secret.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = 'POSTS.json';
const MAX_POSTS = 4;

// X's own hosts, with the prefixes a copied link may carry. A look-alike such as x.com.evil.test or
// x.com@evil.test never matches: the host is compared whole, after URL parsing.
const HOSTS = new Set([
  'x.com',
  'www.x.com',
  'mobile.x.com',
  'twitter.com',
  'www.twitter.com',
  'mobile.twitter.com',
]);

// /<handle>/status/<id> and the /i/web/status/<id> form; a trailing slash, query or fragment is read past.
const HANDLE_STATUS = /^\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)\/?$/;
const WEB_STATUS = /^\/i\/web\/status\/([0-9]+)\/?$/;

class Refused extends Error {}

function refuse(reason: string): never {
  throw new Refused(reason);
}

// The post id an address names, or a refusal. Only https on X's own hosts, with no credentials and
// no port, and the id is digits only.
function postId(address: unknown, index: number): string {
  if (typeof address !== 'string') refuse(`posts[${index}] is not a string`);
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    refuse(`posts[${index}] is not an absolute URL: ${address}`);
  }
  if (url.protocol !== 'https:') refuse(`posts[${index}] is not https: ${address}`);
  if (url.username !== '' || url.password !== '') refuse(`posts[${index}] carries credentials: ${address}`);
  if (url.port !== '') refuse(`posts[${index}] names a port: ${address}`);
  if (!HOSTS.has(url.hostname)) refuse(`posts[${index}] is not on x.com or twitter.com: ${address}`);
  const direct = HANDLE_STATUS.exec(url.pathname);
  const web = direct ? null : WEB_STATUS.exec(url.pathname);
  if (!direct && !web) refuse(`posts[${index}] is not /<handle>/status/<id>: ${address}`);
  return direct ? direct[2] : (web as RegExpExecArray)[1];
}

// The ids POSTS.json names, in order, or a refusal. Nothing is written unless this returns.
function postIds(text: string): string[] {
  let value: unknown;
  try {
    value = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch (err) {
    refuse(`not valid JSON (${(err as Error).message})`);
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    refuse('the file must be a JSON object of the list form {"posts": [...]}');
  }
  const posts = (value as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) refuse('no "posts" array ({"url": ...} is not the list form)');
  if (posts.length < 1 || posts.length > MAX_POSTS) {
    refuse(`"posts" must name 1 to ${MAX_POSTS} posts, this list names ${posts.length}`);
  }
  const ids: string[] = [];
  for (let i = 0; i < posts.length; i += 1) {
    const id = postId(posts[i], i);
    const bare = id.replace(/^0+(?=[0-9])/, '');
    if (ids.includes(bare)) refuse(`posts[${i}] names post ${id} twice; each post is named once`);
    ids.push(bare);
  }
  return ids;
}

// MAKEFUN_BOT_DIR when set (the grader's /bot), else this file's own directory, so the program runs
// from any cwd outside the grader. A directory named explicitly is honoured as given: a missing
// POSTS.json there is a refusal, not a reason to look elsewhere.
function sourcePath(): string {
  const botDir = process.env.MAKEFUN_BOT_DIR;
  const dir = botDir !== undefined && botDir !== '' ? botDir : dirname(fileURLToPath(import.meta.url));
  return join(dir, FILE);
}

try {
  const source = sourcePath();
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const target = join(outputDir, FILE);

  let raw: Buffer;
  try {
    raw = readFileSync(source);
  } catch (err) {
    refuse(`cannot read ${source} (${(err as Error).message})`);
  }

  const ids = postIds(raw.toString('utf8'));

  // The grader reads /output as another user, so the copy is a fresh 0644 file rather than a copy of
  // the read-only 0444 file in /bot; /output itself is a root-owned mount point, so a chmod of it is
  // best-effort and its failure is not an error.
  try {
    mkdirSync(outputDir, { recursive: true, mode: 0o755 });
  } catch (err) {
    refuse(`cannot create ${outputDir} (${(err as Error).message})`);
  }
  try {
    chmodSync(outputDir, 0o755);
  } catch {
    // /output is a mount point owned by root: it already exists and is writable.
  }
  try {
    writeFileSync(target, raw, { mode: 0o644 });
    chmodSync(target, 0o644);
  } catch (err) {
    try {
      unlinkSync(target);
    } catch {
      // nothing was written
    }
    refuse(`cannot write ${target} (${(err as Error).message})`);
  }

  process.stdout.write(`${FILE}: ${ids.length} post${ids.length === 1 ? '' : 's'} handed over to ${target}\n`);
} catch (err) {
  const reason = err instanceof Refused ? err.message : `unexpected failure (${(err as Error).message})`;
  process.stderr.write(`${FILE} refused: ${reason}\n`);
  process.exitCode = 1;
}
