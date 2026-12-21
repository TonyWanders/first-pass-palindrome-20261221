import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Longest palindromic substring length for each input line.
// Manacher's algorithm over the raw bytes: linear time, no marker
// characters, so lines holding ^, # or $ are handled like any other.
// Characters compare exactly as written: case, spaces and punctuation
// all count, and nothing is trimmed or folded.

function longestPalindrome(s: Buffer, start: number, end: number, d: Int32Array): number {
  const n = end - start;
  if (n === 0) return 0;
  let best = 1;

  // Odd lengths: d[i] counts palindromes centred at i, so the longest
  // centred there has length 2 * d[i] - 1.
  let left = 0;
  let right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(d[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      s[start + i - k] === s[start + i + k]
    ) {
      k++;
    }
    d[i] = k;
    if (2 * k - 1 > best) best = 2 * k - 1;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }

  // Even lengths: d[i] counts palindromes centred between i - 1 and i,
  // so the longest centred there has length 2 * d[i].
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(d[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      s[start + i - k - 1] === s[start + i + k]
    ) {
      k++;
    }
    d[i] = k;
    if (2 * k > best) best = 2 * k;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }

  return best;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) throw new Error("no .in file in the input directory");

const data = readFileSync(join(inputDir, inputName));
// Lines are at most 5,000 characters, so one radius array serves all.
// Sizing it to the whole file keeps even an over-spec line safe.
const radii = new Int32Array(Math.max(5000, data.length));
const answers: string[] = [];

let lineStart = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    answers.push(String(longestPalindrome(data, lineStart, i, radii)));
    lineStart = i + 1;
  }
}
// The spec ends every line with LF, so nothing follows the last one.
// If a final partial line ever appears, answer it rather than drop it.
if (lineStart < data.length) {
  answers.push(String(longestPalindrome(data, lineStart, data.length, radii)));
}

const outputName = inputName.slice(0, -3) + ".out";
writeFileSync(join(outputDir, outputName), answers.join("\n") + "\n");
