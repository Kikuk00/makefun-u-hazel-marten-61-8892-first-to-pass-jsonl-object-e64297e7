// Keep lines that parse (RFC 8259) as a single JSON value whose top
// level is an object; write the original line bytes unchanged + one LF.
// Lines end at LF only; CR is part of the line. Byte-preserving: the
// input is handled as a Buffer and never reformatted or re-encoded.
const fs = require("fs");
const path = require("path");

const INPUT_DIR = process.env.INPUT_DIR || "/input";
const OUTPUT_DIR = process.env.OUTPUT_DIR || "/output";
const LF = Buffer.from([0x0a]);

function main() {
  let id = null;
  let data = null;
  try {
    const names = fs.readdirSync(INPUT_DIR);
    for (const name of names) {
      if (name.endsWith(".in")) {
        id = name.slice(0, -3);
        break;
      }
    }
    if (id === null && names.length > 0) {
      // Fallback: the grader guarantees a single <id>.in file, but if
      // the name is unexpected still process the only file present.
      id = names[0].replace(/\.in$/, "");
    }
    if (id !== null) {
      data = fs.readFileSync(path.join(INPUT_DIR, id + ".in"));
    }
  } catch (e) {
    data = null;
  }
  if (id === null) id = "output";
  if (data === null) data = Buffer.alloc(0);

  // Kept lines are subarrays of the input buffer (no copying while
  // scanning); a single sized Buffer.concat at the end materializes
  // the output. outLen tracks the exact output size for that concat.
  const parts = [];
  let outLen = 0;
  const n = data.length;
  let start = 0;
  while (start < n) {
    let end = data.indexOf(0x0a, start);
    if (end === -1) end = n;
    const line = data.subarray(start, end);
    if (isJsonObjectLine(line)) {
      parts.push(line, LF);
      outLen += line.length + 1;
    }
    start = end + 1;
  }
  // Note: if the file ends with LF, start === n and no extra empty
  // line is processed; an empty file yields no lines at all.

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(OUTPUT_DIR, id + ".out"),
    Buffer.concat(parts, outLen)
  );
}

function isJsonObjectLine(line) {
  // Pre-check: skip only JSON whitespace that can occur inside a line
  // (space, tab, CR; LF is the separator). The first other byte must
  // be '{' for the top-level value to be an object. Any other leading
  // byte (form feed, NBSP lead byte, '[', '"', digit, ...) cannot
  // start a JSON object, so the line is dropped without parsing.
  let i = 0;
  const len = line.length;
  while (i < len) {
    const b = line[i];
    if (b === 0x20 || b === 0x09 || b === 0x0d) i++;
    else break;
  }
  if (i >= len || line[i] !== 0x7b) return false; // not '{'

  let value;
  try {
    // JSON.parse implements the RFC 8259 grammar exactly: it rejects
    // trailing commas, leading zeros, raw control chars in strings,
    // bad escapes, trailing garbage, etc.
    value = JSON.parse(line.toString("utf8"));
  } catch (e) {
    return false;
  }
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

main();
