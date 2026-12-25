/* 전시품 그림(코드로 직접 그린 12프레임 루프) + AI 부품 명세 렌더러 */
export const N = 12, FS = 320;
const TAU = Math.PI * 2, INK = "#2b1d16";
const sin = (p, ph = 0) => Math.sin((p + ph) * TAU), cos = (p, ph = 0) => Math.cos((p + ph) * TAU);

function path(c, fill, stroke, w, fn) {
  c.beginPath(); fn(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.stroke(); }
}
const ell = (c, x, y, rx, ry, fill, w = 4, rot = 0, stroke = INK) => path(c, fill, w ? stroke : null, w, () => c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU));
const limb = (c, pts, w, col) => { // 외곽선이 있는 굵은 선
  for (const [cw, cc] of [[w + 7, INK], [w, col]]) path(c, null, cc, cw, () => { c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); });
};
const joint = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l]; // a=0 아래, +앞(오른쪽)
const ground = (c, y, col = "#b8935a") => path(c, null, col, 4, () => { c.moveTo(0, y); c.lineTo(FS, y); });

/* 1. 달리는 말 */
function horse(c, p) {
  ground(c, 282);
  for (let k = 0; k < 4; k++) { const x = FS - (((p + k / 4) % 1) * (FS + 40)) + 20; path(c, null, "#8a9a5b", 4, () => { c.moveTo(x - 7, 280); c.lineTo(x - 10, 266); c.moveTo(x, 280); c.lineTo(x, 262); c.moveTo(x + 7, 280); c.lineTo(x + 11, 267); }); }
  const bob = -9 * sin(p, 0.12), tilt = 0.075 * cos(p, 0.1);
  c.save(); c.translate(150, 160 + bob); c.rotate(tilt);
  const leg = (hx, hy, ph, back, col) => {
    const s = sin(p, ph), a = s * 0.82, bend = Math.max(0, cos(p, ph)) * 1.25 + 0.12;
    const L1 = 46, L2 = 48, k = joint(hx, hy, a, L1), a2 = back ? a - bend * 0.95 + 0.1 : a - bend, f = joint(...k, a2, L2), h = joint(...f, a2 + 0.7, 11);
    limb(c, [[hx, hy], k], back ? 21 : 17, col); limb(c, [k, f], 10, col); limb(c, [f, h], 11, "#33231b");
  };
  const far = "#7a4526", near = "#a5613a";
  leg(46, 22, 0.1, false, far); leg(-52, 20, 0.52, true, far);
  const tw = 14 * sin(p, 0.3);
  path(c, "#33231b", INK, 4, () => { c.moveTo(-74, -20); c.quadraticCurveTo(-112, -46 + tw, -142, -14 + tw * 1.4); c.quadraticCurveTo(-116, -18 + tw, -106, 6 + tw); c.quadraticCurveTo(-100, -14, -72, -4); c.closePath(); });
  const nk = 5 * sin(p, 0.4);
  path(c, near, INK, 5, () => { // 몸 + 목 + 머리
    c.moveTo(-76, -8); c.bezierCurveTo(-80, -42, -38, -42, -8, -32); c.bezierCurveTo(16, -26, 34, -38, 50, -58);
    c.lineTo(76, -96 + nk); c.lineTo(80, -110 + nk); c.lineTo(90, -98 + nk); c.quadraticCurveTo(106, -88 + nk, 126, -66 + nk); c.quadraticCurveTo(130, -54 + nk, 116, -52 + nk); c.quadraticCurveTo(98, -58 + nk, 88, -62 + nk);
    c.quadraticCurveTo(78, -30, 72, 2); c.bezierCurveTo(68, 34, 30, 32, 2, 28); c.bezierCurveTo(-28, 26, -72, 48, -76, -8); c.closePath();
  });
  path(c, "#33231b", INK, 3, () => { c.moveTo(78, -104 + nk); c.quadraticCurveTo(44, -88 + tw * 0.6, 22, -62 + tw); c.quadraticCurveTo(36, -62, 34, -44); c.quadraticCurveTo(54, -52, 78, -92 + nk); c.closePath(); });
  ell(c, 98, -82 + nk, 3.4, 3.4, INK, 0); path(c, null, INK, 3, () => { c.moveTo(112, -58 + nk); c.lineTo(104, -61 + nk); });
  leg(48, 20, 0, false, near); leg(-50, 16, 0.42, true, near);
  path(c, "#b3282d", INK, 4, () => { c.moveTo(-26, -36); c.lineTo(14, -31); c.lineTo(10, 2); c.lineTo(-24, -2); c.closePath(); });
  path(c, null, "#e7b84a", 4, () => { c.moveTo(-22, -9); c.lineTo(10, -5); });
  c.restore();
}

/* 2. 저글링 광대 */
function juggler(c, p) {
  ground(c, 296);
  const X = 160, sq = 3 * cos(p * 3);
  for (const [s, col] of [[-1, "#b3282d"], [1, "#24506b"]]) { limb(c, [[X + s * 12, 214 + sq], [X + s * 25, 252], [X + s * 22, 286]], 20, col); ell(c, X + s * 32, 289, 19, 9, "#33231b", 4); }
  path(c, "#e7b84a", INK, 5, () => { c.moveTo(X - 33, 146 + sq); c.quadraticCurveTo(X, 134 + sq, X + 33, 146 + sq); c.lineTo(X + 29, 224 + sq); c.quadraticCurveTo(X, 236 + sq, X - 29, 224 + sq); c.closePath(); });
  path(c, "#b3282d", null, 0, () => { c.moveTo(X, 141 + sq); c.lineTo(X + 32, 148 + sq); c.lineTo(X + 27, 223 + sq); c.lineTo(X, 230 + sq); c.closePath(); });
  for (let k = 0; k < 3; k++) ell(c, X, 160 + k * 22 + sq, 5, 5, "#fff6df", 3);
  const hand = (s) => { const q = p * 3 + (s > 0 ? 0 : 0.5); return [X + s * (60 + 13 * Math.cos(q * TAU)), 192 + 13 * Math.sin(q * TAU)]; };
  for (const s of [-1, 1]) { const h = hand(s); limb(c, [[X + s * 30, 156 + sq], [X + s * 55, 202 + sq], h], 15, s < 0 ? "#e7b84a" : "#b3282d"); ell(c, ...h, 10, 10, "#f3cfa8", 4); }
  const hy = 106 + sq, tilt = 0.08 * sin(p);
  c.save(); c.translate(X, hy + 28); c.rotate(tilt); c.translate(0, -28);
  for (const s of [-1, 1]) ell(c, s * 30, -2, 13, 15, "#d9672b", 4);
  ell(c, 0, 0, 29, 31, "#fbeedd", 5);
  path(c, "#24506b", INK, 4, () => { c.moveTo(-20, -23); c.lineTo(5, -62); c.lineTo(20, -23); c.closePath(); }); ell(c, 5, -62, 7, 7, "#e7b84a", 3);
  for (const s of [-1, 1]) ell(c, s * 11, -5, 3.4, 5, INK, 0);
  ell(c, 0, 4, 7, 7, "#b3282d", 3); path(c, null, "#b3282d", 5, () => c.arc(0, 6, 15, 0.35, Math.PI - 0.35));
  c.restore();
  const cols = ["#b3282d", "#24506b", "#e7b84a"]; // 공 3개가 한 바퀴에 1/3씩 → 색까지 이어짐
  for (let k = 0; k < 3; k++) {
    const u = (p + k / 3) % 1, right = u < 0.5, v = (u % 0.5) / 0.5, s = right ? 1 : -1;
    const x = X + s * (64 - 128 * v), y = 178 - 4 * v * (1 - v) * 150;
    ell(c, x, y, 13, 13, cols[k], 4); ell(c, x - 4, y - 4, 3, 3, "#fff6df", 0);
  }
}

/* 3. 학의 날갯짓 */
function crane(c, p) {
  for (let k = 0; k < 3; k++) { const x = FS + 60 - (((p + k / 3) % 1) * (FS + 120)), y = 52 + k * 104; path(c, null, "#a9b9ae", 5, () => { c.moveTo(x - 32, y); c.quadraticCurveTo(x - 12, y - 14, x + 4, y); c.quadraticCurveTo(x + 18, y - 10, x + 34, y); }); }
  const f = cos(p), y = 172 + 15 * f; // 날개가 내려갈 때 몸이 뜬다
  const wing = (dx, col, k) => {
    const up = f * k, tipY = y - 8 - 112 * up, midY = y - 6 - 62 * (up + 0.28), bx = 152 + dx;
    path(c, col, INK, 5, () => { c.moveTo(bx + 34, y - 6); c.quadraticCurveTo(bx + 26, midY, bx - 26, tipY); c.quadraticCurveTo(bx - 42, tipY + 18, bx - 38, (tipY + y) / 2); c.quadraticCurveTo(bx - 40, y, bx - 22, y + 4); c.closePath(); });
    path(c, "#2f3a3f", INK, 3, () => { c.moveTo(bx - 26, tipY); c.quadraticCurveTo(bx - 42, tipY + 18, bx - 38, (tipY + y) / 2); c.quadraticCurveTo(bx - 26, (tipY + y) / 2 - 6 * up, bx - 14, (tipY + midY) / 2 + 4); c.closePath(); });
  };
  wing(16, "#d9d4c4", 0.9);
  limb(c, [[104, y + 6], [58, y + 16], [24, y + 14 + 3 * f]], 4, "#33231b");
  path(c, "#fbf6ea", INK, 5, () => { c.moveTo(88, y + 2); c.quadraticCurveTo(130, y - 26, 186, y - 12); c.quadraticCurveTo(222, y - 16, 262, y - 34 - 4 * f); c.lineTo(266, y - 24 - 4 * f); c.quadraticCurveTo(226, y + 2, 190, y + 14); c.quadraticCurveTo(130, y + 34, 88, y + 2); c.closePath(); });
  path(c, "#2f3a3f", INK, 3, () => { c.moveTo(94, y - 4); c.lineTo(62, y - 8); c.lineTo(66, y + 8); c.lineTo(98, y + 10); c.closePath(); });
  const hy = y - 33 - 4 * f; ell(c, 266, hy, 13, 11, "#fbf6ea", 5); path(c, "#e7b84a", INK, 3, () => { c.moveTo(277, hy - 4); c.lineTo(312, hy + 5); c.lineTo(276, hy + 6); c.closePath(); });
  path(c, "#b3282d", null, 0, () => c.ellipse(265, hy - 6, 9, 5, 0, 0, TAU)); ell(c, 270, hy, 2.4, 2.4, INK, 0);
  wing(0, "#fffaf0", 1);
}

/* 4. 공을 넘는 고양이 */
function cat(c, p) {
  ground(c, 280); const bx = FS + 30 - p * (FS + 60);
  ell(c, bx, 258, 22, 22, "#b3282d", 5); c.save(); c.translate(bx, 258); c.rotate(-p * TAU * 2); path(c, null, "#fff6df", 5, () => { c.arc(0, 0, 13, 0, Math.PI); }); c.restore();
  const j = Math.max(0, Math.cos((p - 0.5) * Math.PI * 1.5)) * (Math.abs(p - 0.5) < 1 / 3 ? 1 : 0), y = 222 - 118 * j, rot = Math.abs(p - 0.5) < 1 / 3 ? (p - 0.5) * 1.7 : 0;
  c.save(); c.translate(158, y); c.rotate(rot);
  const run = p * 2, col = "#4a4f57", dk = "#363a41";
  const lg = (x, ph, cc) => { const a = j > 0.05 ? (x > 0 ? 1.15 : -1.15) * Math.min(1, j * 1.6) : 0.55 * sin(run, ph); const k = joint(x, 12, a, 23); limb(c, [[x, 12], k, joint(...k, a * 0.6 - 0.12, 20)], 12, cc); };
  lg(38, 0.15, dk); lg(-42, 0.65, dk);
  path(c, null, INK, 19, () => { c.moveTo(-54, -4); c.quadraticCurveTo(-88, -14, -90, -48 + 10 * sin(p * 2)); }); path(c, null, col, 12, () => { c.moveTo(-54, -4); c.quadraticCurveTo(-88, -14, -90, -48 + 10 * sin(p * 2)); });
  ell(c, -4, 0, 60, 25, col, 5); lg(46, 0, col); lg(-36, 0.5, col);
  path(c, col, INK, 5, () => { c.moveTo(40, -36); c.lineTo(42, -62); c.lineTo(58, -48); c.lineTo(72, -49); c.lineTo(88, -62); c.lineTo(90, -34); c.closePath(); });
  ell(c, 65, -24, 29, 25, col, 5); path(c, col, null, 0, () => c.rect(46, -44, 38, 14));
  for (const s of [0, 21]) { ell(c, 60 + s, -28, 6, 7, "#e7d24a", 3); ell(c, 62 + s, -28, 2, 5, INK, 0); }
  ell(c, 73, -16, 4, 3, "#e8a0a0", 2); path(c, null, "#e7e0cf", 2, () => { for (const d of [-4, 2]) { c.moveTo(84, -14 + d); c.lineTo(104, -16 + d * 2); c.moveTo(56, -14 + d); c.lineTo(40, -14 + d * 2); } });
  path(c, null, "#b3282d", 8, () => { c.moveTo(42, -6); c.quadraticCurveTo(54, 6, 72, 3); }); ell(c, 58, 6, 5, 5, "#e7b84a", 3);
  c.restore();
}

/* 5. 피고 지는 꽃 */
function flower(c, p) {
  const o = 0.5 - 0.5 * cos(p), sway = 7 * sin(p), X = 160 + sway, Y = 128;
  path(c, null, INK, 15, () => { c.moveTo(160, 262); c.quadraticCurveTo(152 - sway, 200, X, Y); }); path(c, null, "#5c7a3c", 8, () => { c.moveTo(160, 262); c.quadraticCurveTo(152 - sway, 200, X, Y); });
  for (const s of [-1, 1]) { const a = 0.5 + 0.35 * o; path(c, "#6f9148", INK, 4, () => { const tx = 158 + s * 74 * Math.sin(a + 0.4), ty = 222 - 60 * Math.cos(a + 0.4); c.moveTo(158, 226); c.quadraticCurveTo(158 + s * 22, ty - 14, tx, ty); c.quadraticCurveTo(158 + s * 50, 232, 158, 226); }); }
  const pet = (n, len, wid, col, off) => { for (let k = 0; k < n; k++) { const full = (k / n) * TAU + off, m = Math.atan2(Math.sin(full), Math.cos(full)), a = m * (0.14 + 0.86 * o); c.save(); c.translate(X, Y); c.rotate(a); path(c, col, INK, 4, () => { const L = len * (0.62 + 0.38 * o), w = wid * (0.5 + 0.5 * o); c.moveTo(0, 4); c.bezierCurveTo(-w, -L * 0.35, -w * 0.9, -L, 0, -L); c.bezierCurveTo(w * 0.9, -L, w, -L * 0.35, 0, 4); }); c.restore(); } };
  pet(9, 92, 30, "#c23b4e", 0.17); pet(8, 66, 23, "#e4798a", 0.4);
  if (o > 0.25) { ell(c, X, Y, 25 * o, 25 * o, "#e7b84a", 4); for (let k = 0; k < 8; k++) ell(c, X + 13 * o * Math.cos(k * 0.785), Y + 13 * o * Math.sin(k * 0.785), 2.4 * o, 2.4 * o, "#8a5a1c", 0); }
  path(c, "#a5563a", INK, 5, () => { c.moveTo(112, 256); c.lineTo(208, 256); c.lineTo(194, 306); c.lineTo(126, 306); c.closePath(); }); path(c, "#bd6a48", INK, 5, () => c.rect(105, 244, 110, 19));
}

/* 6. 등 켜는 아귀와 물방울 */
function fish(c, p) {
  for (let k = 0; k < 5; k++) { const u = (p + k / 5) % 1; ell(c, 46 + k * 57 + 8 * sin(p, k / 5), 320 - u * 340, 5 + (k % 3) * 3, 5 + (k % 3) * 3, "#cfe6e4", 3, 0, "#3d6b72"); }
  for (let k = 0; k < 5; k++) path(c, null, "#4d7f5b", 9, () => { const x = 24 + k * 68; c.moveTo(x, 320); c.bezierCurveTo(x + 14 * sin(p, k / 5), 296, x - 14 * sin(p, k / 5), 276, x + 14 * sin(p, k / 5 + 0.2), 252 + (k % 2) * 14); });
  const y = 160 + 11 * sin(p), tl = 0.55 * sin(p * 2);
  c.save(); c.translate(150, y); c.rotate(0.05 * cos(p));
  c.save(); c.translate(-74, 0); c.scale(0.62 + 0.38 * Math.cos(tl * 2), 1); path(c, "#d9672b", INK, 5, () => { c.moveTo(8, 0); c.quadraticCurveTo(-30, -52, -62, -48); c.quadraticCurveTo(-42, 0, -60, 46); c.quadraticCurveTo(-28, 48, 8, 0); }); c.restore();
  path(c, "#d9672b", INK, 5, () => { c.moveTo(-46, -44); c.quadraticCurveTo(-20, -90 + 8 * sin(p * 2), 34, -58); c.lineTo(28, -40); c.closePath(); });
  ell(c, 0, 0, 88, 56, "#24707a", 5); path(c, "#7cb8b0", null, 0, () => { c.ellipse(4, 22, 72, 30, 0, 0, Math.PI); });
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) path(c, null, "#17505a", 3, () => c.arc(-46 + k * 24 + (r % 2) * 10, -22 + r * 18, 10, -1.1, 1.1));
  const m = 0.5 + 0.5 * sin(p * 2);
  path(c, "#5a1f28", INK, 4, () => { c.moveTo(88, 2); c.quadraticCurveTo(58, 4 - 4 * m, 46, 14); c.quadraticCurveTo(58, 24 + 14 * m, 78, 24 + 8 * m); c.closePath(); });
  path(c, "#fff6df", INK, 2, () => { c.moveTo(60, 7); c.lineTo(65, 17); c.lineTo(70, 5); c.moveTo(74, 5); c.lineTo(78, 14); c.lineTo(83, 4); });
  ell(c, 46, -18, 15, 15, "#fff6df", 4); ell(c, 50, -18, 6.5, 6.5, INK, 0); ell(c, 52, -21, 2, 2, "#fff", 0);
  const lx = 104 + 6 * sin(p), ly = -58 + 7 * cos(p); path(c, null, INK, 5, () => { c.moveTo(24, -52); c.quadraticCurveTo(60, -112, lx, ly); });
  c.globalAlpha = 0.28 + 0.2 * m; ell(c, lx, ly, 26, 26, "#ffe27a", 0); c.globalAlpha = 1; ell(c, lx, ly, 11, 11, "#ffd84a", 4);
  const fin = 0.45 * sin(p * 2, 0.2); c.save(); c.translate(0, 16); c.rotate(fin); path(c, "#d9672b", INK, 4, () => { c.moveTo(6, 0); c.quadraticCurveTo(-34, 6, -36, 34); c.quadraticCurveTo(0, 34, 6, 0); }); c.restore();
  c.restore();
}

export const EXHIBITS = [
  { id: "horse", draw: horse, paper: "#f2e2bd", rpm: 62 },
  { id: "juggler", draw: juggler, paper: "#e9ddc6", rpm: 50 },
  { id: "crane", draw: crane, paper: "#cfdccd", rpm: 48 },
  { id: "cat", draw: cat, paper: "#f0d9b0", rpm: 56 },
  { id: "flower", draw: flower, paper: "#dfe3cb", rpm: 40 },
  { id: "fish", draw: fish, paper: "#a9cdca", rpm: 46 },
];

/* ---------- AI 부품 명세 → 12프레임 ----------
 * 움직임을 "정수 바퀴 수"의 파형으로만 받기 때문에 12번째 → 1번째 이음매가 구조적으로 맞는다. */
export const SHAPES = ["ellipse", "rect", "triangle", "star", "line", "heart", "arc"];
export const PROPS = ["x", "y", "rot", "scale", "sx", "sy", "alpha"];
export const WAVES = ["sin", "cos", "bounce", "spin", "travel"];
const num = (v, lo, hi, d) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d);
const hex = (v, d = "#2b1d16") => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
export function cleanSpec(s) {
  const parts = (Array.isArray(s?.parts) ? s.parts : []).slice(0, 28).filter((q) => SHAPES.includes(q.shape)).map((q) => ({
    shape: q.shape, color: hex(q.color, "#b3282d"), outline: q.outline !== false,
    x: num(q.x, -20, 120, 50), y: num(q.y, -20, 120, 50), w: num(q.w, 1, 140, 20), h: num(q.h, 1, 140, 20), rot: num(q.rot, -360, 360, 0),
    motions: (Array.isArray(q.motions) ? q.motions : []).slice(0, 4).filter((m) => PROPS.includes(m.prop) && WAVES.includes(m.wave)).map((m) => ({ prop: m.prop, wave: m.wave, amp: num(m.amp, -140, 140, 0), cycles: Math.round(num(m.cycles, 1, 4, 1)), phase: num(m.phase, 0, 1, 0) })),
  }));
  if (!parts.length) throw new Error("empty spec");
  return { title: String(s.title || "Untitled").slice(0, 40), placard: String(s.placard || "").slice(0, 400), tip: String(s.tip || "").slice(0, 200), paper: hex(s.paper, "#efe0bf"), rpm: num(s.rpm, 20, 110, 50), parts };
}
const wave = (m, p) => {
  const u = (p * m.cycles + m.phase) % 1;
  return m.amp * ({ sin: Math.sin(u * TAU), cos: Math.cos(u * TAU), bounce: Math.abs(Math.sin(u * Math.PI)), spin: u, travel: u - 0.5 })[m.wave];
};
export function drawSpec(c, spec, p) {
  const S = FS / 100;
  for (const q of spec.parts) {
    const v = { x: q.x, y: q.y, rot: q.rot, scale: 1, sx: 1, sy: 1, alpha: 1 };
    for (const m of q.motions) {
      const w = wave(m, p);
      if (m.prop === "rot") v.rot += m.wave === "spin" ? Math.sign(m.amp || 1) * 360 * ((p * m.cycles + m.phase) % 1) : w; // spin은 항상 온바퀴
      else if (m.prop === "x" || m.prop === "y") v[m.prop] += w; else v[m.prop] += Math.abs(m.amp) > 3 ? w / 100 : w;
    }
    c.save(); c.globalAlpha = Math.min(1, Math.max(0, v.alpha)); c.translate(v.x * S, v.y * S); c.rotate((v.rot * Math.PI) / 180);
    c.scale(Math.max(0.02, v.scale * v.sx), Math.max(0.02, v.scale * v.sy));
    const w = (q.w * S) / 2, h = (q.h * S) / 2, st = q.outline ? INK : null;
    const pathOf = {
      ellipse: () => c.ellipse(0, 0, w, h, 0, 0, TAU), rect: () => c.roundRect(-w, -h, w * 2, h * 2, Math.min(w, h) * 0.25),
      triangle: () => { c.moveTo(0, -h); c.lineTo(w, h); c.lineTo(-w, h); c.closePath(); },
      star: () => { for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.45 : 1, a = (k / 10) * TAU - TAU / 4; c.lineTo(Math.cos(a) * w * r, Math.sin(a) * h * r); } c.closePath(); },
      heart: () => { c.moveTo(0, h); c.bezierCurveTo(-w * 1.9, -h * 0.25, -w * 0.75, -h * 1.5, 0, -h * 0.4); c.bezierCurveTo(w * 0.75, -h * 1.5, w * 1.9, -h * 0.25, 0, h); },
      line: () => { c.moveTo(-w, 0); c.lineTo(w, 0); }, arc: () => c.arc(0, 0, w, 0, Math.PI),
    }[q.shape];
    if (q.shape === "line" || q.shape === "arc") { if (st) path(c, null, st, h * 2 + 6, pathOf); path(c, null, q.color, Math.max(2, h * 2), pathOf); }
    else path(c, q.color, st, 4, pathOf);
    c.restore();
  }
}
