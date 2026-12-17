import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const buf = readFileSync(inDir + '/' + name);
// Lookup: value for mod-97 (digit 0-9, letter 10-35), -1 = not alnum; upper-case byte or 0.
const VAL = new Int16Array(256).fill(-1);
const UP = new Uint8Array(256);
for (let d = 0; d < 10; d++) VAL[48 + d] = d;
for (let l = 0; l < 26; l++) { VAL[65 + l] = 10 + l; VAL[97 + l] = 10 + l; UP[65 + l] = 65 + l; UP[97 + l] = 65 + l; }
let out = Buffer.alloc(Math.max(1024, buf.length * 2));
let o = 0;
let len = 0, rem = 0, bad = 0;
let c0 = 88, c1 = 88;
const head = [0, 0, 0, 0];
const VALID = [86, 65, 76, 73, 68, 10];
const INVALID = [73, 78, 86, 65, 76, 73, 68, 10];
function emit() {
  // Append the first four characters (letters worth two digits) to the remainder.
  let r = rem;
  r = (r * 100 + head[0]) % 97;
  r = (r * 100 + head[1]) % 97;
  r = (r * 10 + head[2]) % 97;
  r = (r * 10 + head[3]) % 97;
  if (o + 11 > out.length) { const bigger = Buffer.alloc(out.length * 2); out.copy(bigger); out = bigger; }
  out[o++] = len < 2 ? 88 : c0; out[o++] = len < 2 ? 88 : c1; out[o++] = 32;
  const word = !bad && len >= 15 && len <= 34 && r === 1 ? VALID : INVALID;
  for (let i = 0; i < word.length; i++) out[o++] = word[i];
  len = 0; rem = 0; bad = 0; c0 = 88; c1 = 88;
}
for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b === 10) { emit(); continue; }
  if (b === 32) continue;
  const v = VAL[b];
  if (len < 2) {
    const up = UP[b];
    if (up && !bad) { if (len === 0) c0 = up; else c1 = up; }
    else { bad = 1; c0 = 88; c1 = 88; }
    head[len] = v;
  } else if (len < 4) {
    if (v < 0 || v > 9) bad = 1;
    head[len] = v;
  } else if (v < 0) bad = 1;
  else { rem = v > 9 ? rem * 100 + v : rem * 10 + v; if (rem > 10000000) rem %= 97; }
  len++;
}
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
