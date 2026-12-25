/* 의존성 없는 GIF89a 인코더: 15bit 히스토그램 팔레트 + LZW */
export function encodeGIF(frames, W, H, delayMs) {
  const hist = new Map();
  for (const f of frames) for (let i = 0; i < f.length; i += 4) { const k = ((f[i] >> 3) << 10) | ((f[i + 1] >> 3) << 5) | (f[i + 2] >> 3); hist.set(k, (hist.get(k) || 0) + 1); }
  const pal = [...hist].sort((a, b) => b[1] - a[1]).slice(0, 256).map(([k]) => [((k >> 10) & 31) * 8.226, ((k >> 5) & 31) * 8.226, (k & 31) * 8.226].map(Math.round));
  const cache = new Map();
  const near = (k) => {
    if (cache.has(k)) return cache.get(k);
    const r = ((k >> 10) & 31) * 8.226, g = ((k >> 5) & 31) * 8.226, b = (k & 31) * 8.226; let best = 0, bd = 1e9;
    pal.forEach((p, i) => { const d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2; if (d < bd) { bd = d; best = i; } });
    cache.set(k, best); return best;
  };
  const out = []; const u16 = (v) => out.push(v & 255, v >> 8); const str = (s) => { for (const ch of s) out.push(ch.charCodeAt(0)); };
  str("GIF89a"); u16(W); u16(H); out.push(0xf7, 0, 0);
  for (let i = 0; i < 256; i++) out.push(...(pal[i] || [0, 0, 0]));
  out.push(0x21, 0xff, 11); str("NETSCAPE2.0"); out.push(3, 1, 0, 0, 0);
  for (const f of frames) {
    out.push(0x21, 0xf9, 4, 0); u16(Math.max(2, Math.round(delayMs / 10))); out.push(0, 0);
    out.push(0x2c); u16(0); u16(0); u16(W); u16(H); out.push(0, 8);
    let bits = 0, nb = 0, size = 9, next = 258, dict = new Map(); const bytes = [];
    const emit = (c) => { bits |= c << nb; nb += size; while (nb >= 8) { bytes.push(bits & 255); bits >>>= 8; nb -= 8; } };
    emit(256); let cur = -1;
    for (let i = 0; i < f.length; i += 4) {
      const px = near(((f[i] >> 3) << 10) | ((f[i + 1] >> 3) << 5) | (f[i + 2] >> 3));
      if (cur < 0) { cur = px; continue; }
      const key = (cur << 8) | px, hit = dict.get(key);
      if (hit !== undefined) { cur = hit; continue; }
      emit(cur);
      if (next < 4096) { dict.set(key, next); if (next === 1 << size && size < 12) size++; next++; }
      else { emit(256); dict = new Map(); size = 9; next = 258; }
      cur = px;
    }
    emit(cur); emit(257); if (nb) bytes.push(bits & 255);
    for (let i = 0; i < bytes.length; i += 255) { const b = bytes.slice(i, i + 255); out.push(b.length); for (const x of b) out.push(x); }
    out.push(0);
  }
  out.push(0x3b); return new Uint8Array(out);
}
