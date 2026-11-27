// Entry point for the mf-doppio-poster make.fun entry.
//
// The grader runs this with Node 22 in a sandbox with no network. It reads
// POST.json (the address of the X post that carries the poster) from the
// repository root, checks it really names an X post, and copies it byte for
// byte into the output directory, so the house can read it and score the
// post's engagement.
//
// Inputs come from the environment:
//   MAKEFUN_BOT_DIR     - the repository root (defaults to ".")
//   MAKEFUN_OUTPUT_DIR  - where POST.json is written (defaults to "/output")
//
// A bad POST.json is a hard failure: the program prints a clear error and
// exits 1 instead of handing the house a file it cannot use.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// An X post address: https://x.com/<handle>/status/<digits>, twitter.com
// allowed too, with an optional www. or mobile. prefix, an optional
// /i/web/status/<id> form, and anything after the id (query or fragment)
// read past.
const POST_URL = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:[^/?#]+\/status\/\d+|i\/web\/status\/\d+)(?:[?#].*)?$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "POST.json");

let raw: string;
try {
  raw = readFileSync(sourcePath, "utf8");
} catch {
  fail(`cannot read ${sourcePath}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail("POST.json is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  fail("POST.json must be a JSON object with a url field");
}
const url = (parsed as Record<string, unknown>).url;
if (typeof url !== "string" || url.length === 0) {
  fail('POST.json must have a "url" string field');
}
if (!POST_URL.test(url)) {
  fail(`POST.json url is not an X post address: ${url}`);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POST.json"), raw);
