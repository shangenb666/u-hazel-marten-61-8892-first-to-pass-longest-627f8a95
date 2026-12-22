// Longest palindromic substring length per line, Manacher's algorithm.
// Input is printable ASCII, one string per LF-terminated line; characters
// compare exactly (case, spaces and punctuation all count). Reads the
// only /input/<id>.in file and writes /output/<id>.out; the env dirs
// MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override, as grade-local hands them.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

// Radii arrays reused across lines, grown to the longest line seen.
// odd[i]  = radius count of odd palindromes centred at i (length 2*odd[i]-1)
// even[i] = radius of even palindromes centred between i-1 and i (2*even[i])
let odd = new Int32Array(1024);
let even = new Int32Array(1024);

function longest(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n < 2) return n;
  if (n > odd.length) {
    odd = new Int32Array(n);
    even = new Int32Array(n);
  }
  let best = 1; // any single character is a palindrome

  // Odd-length palindromes.
  let left = 0, right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(odd[left + right - i], right - i + 1);
    while (i - k >= 0 && i + k < n && buf[start + i - k] === buf[start + i + k]) k++;
    odd[i] = k;
    if (2 * k - 1 > best) best = 2 * k - 1;
    if (i + k - 1 > right) { left = i - k + 1; right = i + k - 1; }
  }

  // Even-length palindromes.
  left = 0; right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (i - k - 1 >= 0 && i + k < n &&
           buf[start + i - k - 1] === buf[start + i + k]) k++;
    even[i] = k;
    if (2 * k > best) best = 2 * k;
    if (i + k - 1 > right) { left = i - k; right = i + k - 1; }
  }
  return best;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const file = readdirSync(inputDir).find((name) => name.endsWith(".in"))!;
const buf = readFileSync(inputDir + "/" + file);

const answers: string[] = [];
let lineStart = 0;
for (let i = 0; i < buf.length; i++) {
  if (buf[i] === 10) { // LF ends a line; an empty line answers 0
    answers.push(String(longest(buf, lineStart, i)));
    lineStart = i + 1;
  }
}
if (lineStart < buf.length) {
  answers.push(String(longest(buf, lineStart, buf.length)));
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputDir + "/" + file.slice(0, -3) + ".out",
  answers.length ? answers.join("\n") + "\n" : "");
