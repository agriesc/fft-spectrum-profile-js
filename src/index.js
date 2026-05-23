// Radial power-spectrum profile of a 32x32 grayscale reduction of an image (plain DFT).
const N = 32;
const BANDS = 8;

function reduce(width, height, rgba) {
  const out = [];
  for (let cy = 0; cy < N; cy++) {
    const y0 = Math.floor((cy * height) / N);
    const y1 = Math.max(y0 + 1, Math.floor(((cy + 1) * height) / N));
    for (let cx = 0; cx < N; cx++) {
      const x0 = Math.floor((cx * width) / N);
      const x1 = Math.max(x0 + 1, Math.floor(((cx + 1) * width) / N));
      let total = 0;
      let count = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * width + x) * 4;
          total += Math.floor((299 * rgba[i] + 587 * rgba[i + 1] + 114 * rgba[i + 2]) / 1000);
          count++;
        }
      }
      out.push(total / count);
    }
  }
  return out;
}

export function spectrumProfile(width, height, rgba) {
  const g = reduce(width, height, rgba);
  const cos = Array.from({ length: N }, (_, k) => Array.from({ length: N }, (_, n) => Math.cos((2 * Math.PI * k * n) / N)));
  const sin = Array.from({ length: N }, (_, k) => Array.from({ length: N }, (_, n) => Math.sin((2 * Math.PI * k * n) / N)));
  const rows = [];
  for (let y = 0; y < N; y++) {
    const re = new Array(N).fill(0);
    const im = new Array(N).fill(0);
    for (let k = 0; k < N; k++) {
      for (let n = 0; n < N; n++) {
        const v = g[y * N + n];
        re[k] += v * cos[k][n];
        im[k] -= v * sin[k][n];
      }
    }
    rows.push([re, im]);
  }
  const power = Array.from({ length: N }, () => new Array(N).fill(0));
  for (let u = 0; u < N; u++) {
    for (let k = 0; k < N; k++) {
      let re = 0;
      let im = 0;
      for (let y = 0; y < N; y++) {
        const a = rows[y][0][u];
        const b = rows[y][1][u];
        const c = cos[k][y];
        const s = -sin[k][y];
        re += a * c - b * s;
        im += a * s + b * c;
      }
      power[k][u] = re * re + im * im;
    }
  }
  const bands = new Array(BANDS).fill(0);
  let total = 0;
  let hf = 0;
  for (let v = 0; v < N; v++) {
    const fy = Math.min(v, N - v);
    for (let u = 0; u < N; u++) {
      const fx = Math.min(u, N - u);
      const r = Math.sqrt(fx * fx + fy * fy);
      if (r === 0) continue;
      const p = power[v][u];
      bands[Math.min(BANDS - 1, Math.floor(r / 2))] += p;
      total += p;
      if (r > 8) hf += p;
    }
  }
  if (total <= power[0][0] * 1e-12) return { bands: new Array(BANDS).fill(0), hf_ratio: 0.0 };
  const r6 = (x) => Math.round(x * 1e6) / 1e6;
  return { bands: bands.map((b) => r6(b / total)), hf_ratio: r6(hf / total) };
}
