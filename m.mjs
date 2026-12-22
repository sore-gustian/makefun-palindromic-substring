// Longest palindromic substring length per line, by Manacher's algorithm
// run directly on the input bytes. Odd and even radii are computed in
// separate passes over each line, so no sentinel characters are needed:
// lines may contain ^, # and $ like any other printable character, and
// nothing is folded, trimmed or dropped. Radius arrays are reused across
// lines; the whole file is read once and answers are joined once.
import fs from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
const buf = fs.readFileSync(inDir + '/' + name);
const n = buf.length;

let cap = 5000;
let d1 = new Int32Array(cap);
let d2 = new Int32Array(cap);
const answers = [];
let pos = 0;

while (pos < n) {
  let e = buf.indexOf(10, pos);
  if (e < 0) e = n;
  const len = e - pos;
  if (len <= 1) {
    answers.push(len);
  } else {
    if (len > cap) {
      cap = len;
      d1 = new Int32Array(cap);
      d2 = new Int32Array(cap);
    }
    let best = 1;
    // Odd radii: d1[i] = number of palindromes centred at pos+i, so the
    // longest there spans 2*d1[i]-1.
    let l = 0, r = -1;
    for (let i = 0; i < len; i++) {
      let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
      while (i - k >= 0 && i + k < len && buf[pos + i - k] === buf[pos + i + k]) k++;
      d1[i] = k;
      if (2 * k - 1 > best) best = 2 * k - 1;
      if (i + k - 1 > r) { l = i - k + 1; r = i + k - 1; }
    }
    // Even radii: d2[i] = radius of the longest palindrome centred
    // between pos+i-1 and pos+i, spanning 2*d2[i].
    l = 0; r = -1;
    for (let i = 0; i < len; i++) {
      let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
      while (i - k - 1 >= 0 && i + k < len && buf[pos + i - k - 1] === buf[pos + i + k]) k++;
      d2[i] = k;
      if (2 * k > best) best = 2 * k;
      if (i + k - 1 > r) { l = i - k; r = i + k - 1; }
    }
    answers.push(best);
  }
  pos = e + 1;
}

fs.writeFileSync(outDir + '/' + name.slice(0, -2) + 'out',
  answers.length ? answers.join('\n') + '\n' : '');
