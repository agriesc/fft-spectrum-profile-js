import { readFileSync } from "node:fs";

/** Read an 8-bit binary PPM (P6) file into { width, height, rgba }. Convert other formats first, e.g. `magick in.jpg out.ppm`. */
export function readPpm(path) {
  const data = readFileSync(path);
  const tokens = [];
  let pos = 0;
  while (tokens.length < 4) {
    while (pos < data.length && /\s/.test(String.fromCharCode(data[pos]))) pos++;
    if (data[pos] === 0x23) {
      while (pos < data.length && data[pos] !== 0x0a) pos++;
      continue;
    }
    const start = pos;
    while (pos < data.length && !/\s/.test(String.fromCharCode(data[pos]))) pos++;
    tokens.push(data.subarray(start, pos).toString("latin1"));
  }
  pos++;
  if (tokens[0] !== "P6" || Number(tokens[3]) !== 255) throw new Error("only 8-bit binary PPM (P6) files are supported");
  const width = Number(tokens[1]);
  const height = Number(tokens[2]);
  const rgba = new Uint8Array(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    rgba[p * 4] = data[pos + p * 3];
    rgba[p * 4 + 1] = data[pos + p * 3 + 1];
    rgba[p * 4 + 2] = data[pos + p * 3 + 2];
    rgba[p * 4 + 3] = 255;
  }
  return { width, height, rgba };
}
