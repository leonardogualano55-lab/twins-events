// Lavora in sottofondo: scarica le immagini, le apre e le prepara gia' come le vuole la scheda grafica. Cosi' la pagina non si ferma mai ad aspettarle.
const f32 = new Float32Array(1), i32 = new Int32Array(f32.buffer);
const mezzo = v => { f32[0] = v; const x = i32[0], s = x >> 16 & 0x8000, e = (x >> 23 & 255) - 112; if (e <= 0) return s; if (e > 30) return s | 0x7bff; return (s | e << 10 | x >> 13 & 1023) + (x >> 12 & 1); };      // numero a 16 bit
const prendi = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.blob(); };
async function pixel(blob, o) { const b = await createImageBitmap(blob, { colorSpaceConversion: 'none', ...o }), c = new OffscreenCanvas(b.width, b.height), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(b, 0, 0); b.close(); return q.getImageData(0, 0, c.width, c.height); }

/* un fotogramma: luce a piena misura, colore a meta', com'e' gia' dentro il file. Pesa meno della meta' */
async function foto(blob) {
  if (typeof ImageDecoder === 'function') try {
    const d = new ImageDecoder({ data: await blob.arrayBuffer(), type: 'image/webp' }), { image: i } = await d.decode(), m = i.colorSpace;
    if (i.format === 'I420' && !m.fullRange && (m.matrix === 'smpte170m' || m.matrix === 'bt470bg')) {
      const w = i.visibleRect.width, h = i.visibleRect.height, W = w + 1 >> 1, H = h + 1 >> 1, t = new Uint8Array(i.allocationSize()), [a, u, v] = await i.copyTo(t); i.close(); d.close();
      let y = t.slice(a.offset, a.offset + w * h); if (a.stride !== w) for (let r = 0; r < h; r++) y.set(t.subarray(a.offset + r * a.stride, a.offset + r * a.stride + w), r * w);
      const c = new Uint8Array(W * H * 2); for (let r = 0, k = 0; r < H; r++) for (let x = 0, p = u.offset + r * u.stride, q = v.offset + r * v.stride; x < W; x++) { c[k++] = t[p++]; c[k++] = t[q++]; } return { w, h, y, c };
    } i.close(); d.close();
  } catch (_) {}
  const { data: p, width: w, height: h } = await pixel(blob), W = w + 1 >> 1, H = h + 1 >> 1, y = new Uint8Array(w * h), c = new Uint8Array(W * H * 2);
  for (let i = 0, k = 0; i < y.length; i++, k += 4) y[i] = 16.5 + .256788 * p[k] + .504129 * p[k + 1] + .097906 * p[k + 2];
  for (let r = 0, k = 0; r < H; r++) for (let x = 0; x < W; x++) { let R = 0, G = 0, B = 0; for (let j = 0; j < 4; j++) { const q = (Math.min(h - 1, r * 2 + (j >> 1)) * w + Math.min(w - 1, x * 2 + (j & 1))) * 4; R += p[q]; G += p[q + 1]; B += p[q + 2]; } R /= 4; G /= 4; B /= 4; c[k++] = 128.5 - .148223 * R - .290993 * G + .439216 * B; c[k++] = 128.5 + .439216 * R - .367788 * G - .071427 * B; }
  return { w, h, y, c };
}
/* le distanze: per ogni punto quanto e' vicino, quanto sta su un bordo e da che parte c'e' lo sfondo. Prima si rifaceva a ogni fotogramma */
async function rilievo(blob, min) {
  const { data: p, width: w, height: h } = await pixel(blob, { premultiplyAlpha: 'none' }), z = new Float32Array(w * h), o = new Uint16Array(w * h * 4); for (let i = 0; i < z.length; i++) z[i] = Math.max((p[i * 4] * 256 + p[i * 4 + 1]) / (65535 * min), .0027);
  for (let y = 0, k = 0; y < h; y++) { const su = Math.max(0, y - 1) * w, qui = y * w, giu = Math.min(h - 1, y + 1) * w; for (let x = 0; x < w; x++) {
    const a = Math.max(0, x - 1), b = Math.min(w - 1, x + 1), i = z[qui + x], l = z[qui + a], r = z[qui + b], s = z[giu + x], d = z[su + x], e1 = z[giu + a], e2 = z[su + b], e3 = z[giu + b], e4 = z[su + a], q = i + i;
    let t = (Math.max(Math.abs(l + r - q), Math.abs(s + d - q), Math.abs(e1 + e2 - q), Math.abs(e3 + e4 - q)) / Math.max(i, l, r, s, d, e1, e2, e3, e4) - .03) / .07; t = t < 0 ? 0 : t > 1 ? 1 : t; const X = l - r + .7 * (e1 - e2 + e4 - e3), Y = s - d + .7 * (e1 - e2 + e3 - e4), n = Math.max(Math.sqrt(X * X + Y * Y), 1e-6);
    o[k++] = mezzo(i); o[k++] = mezzo(t * t * (3 - 2 * t)); o[k++] = mezzo(X / n); o[k++] = mezzo(Y / n); } }
  return { w, h, d: o };
}
/* un oggetto con la trasparenza, colori gia' moltiplicati */
async function oggetto(blob) { const { data: p, width: w, height: h } = await pixel(blob, { premultiplyAlpha: 'premultiply' }); for (let i = 3; i < p.length; i += 4) { const a = p[i]; if (a < 255) { p[i - 3] = p[i - 3] * a / 255 + .5; p[i - 2] = p[i - 2] * a / 255 + .5; p[i - 1] = p[i - 1] * a / 255 + .5; } } return { w, h, d: new Uint8Array(p.buffer) }; }

onmessage = async ({ data: { id, url, z, min, f: uf, fz: uz, fmin } }) => {
  try {
    if (z === undefined) { const o = await oggetto(await prendi(url)); postMessage({ id, o }, [o.d.buffer]); return; }
    const [a, b, c, e] = await Promise.all([url, z, uf, uz].map(u => u ? prendi(u) : null)), f = await foto(a), r = b && await rilievo(b, min), s = c && await oggetto(c), fz = e && await rilievo(e, fmin); postMessage({ id, o: { f, z: r, s, fz } }, [f.y.buffer, f.c.buffer, ...[r, s, fz].filter(Boolean).map(x => x.d.buffer)]);      // s: cavo e lampadine, con la loro distanza
  } catch (e) { postMessage({ id, male: String(e) }); }
};
