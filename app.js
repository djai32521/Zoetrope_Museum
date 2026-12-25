/* 조에트로프 박물관 — UI, 12프레임 작업실, Gemini 설계/비평, 내보내기 */
import { I18N, demoSpec, demoMatch, DEMO_CRIT } from "./i18n.js";
import { EXHIBITS, N, FS, SHAPES, PROPS, WAVES, cleanSpec, drawSpec } from "./exhibits.js";
import { encodeGIF } from "./gif.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const qs = new URLSearchParams(location.search), DEMO = qs.has("demo");
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem("zoe." + k); localStorage.setItem("zoe." + k, v); } catch { return null; } };
const lsLang = qs.get("lang") || LS("lang");
const st = { lang: lsLang === "en" ? "en" : "ko", key: LS("key") || "", model: LS("model") || "gemini-4-neon", ex: "horse", cur: 0, tool: "brush", color: "#2b1d16", paper: "#f2e2bd", title: null, undo: [], muted: LS("muted") !== "0", spec: null };
const t = (k) => I18N[st.lang][k] ?? k;
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const toast = (m) => { const e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove("on"), 2800); };
const mk = (w, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const frames = Array.from({ length: N }, () => mk(FS)); // 투명 그림 12장 (종이색은 합성할 때)
let hall = null;

/* ---------- 띠 만들기 ---------- */
const paint = (c, i, size = FS) => { c.fillStyle = st.paper; c.fillRect(0, 0, size, size); c.drawImage(frames[i], 0, 0, size, size); };
function refresh(save = true) {
  if (hall) {
    const a = hall.stripC.getContext("2d"), r = hall.rawC.getContext("2d"), an = $("#anam").checked;
    a.fillStyle = st.paper; a.fillRect(0, 0, 3840, 320);
    for (let i = 0; i < N; i++) { // 역순으로 붙인다: 드럼이 정방향으로 돌면 1→12 순서로 지나감
      const x = (N - 1 - i) * FS; r.save(); r.translate(x, 0); r.beginPath(); r.rect(0, 0, FS, FS); r.clip(); paint(r, i); r.restore();
      if (an) a.drawImage(r.canvas, x, 0, FS, FS, x + 4, 62, FS - 8, 196); else a.drawImage(r.canvas, x, 0, FS, FS, x + 2, 0, FS - 4, FS);
      a.fillStyle = "rgba(90,60,30,.35)"; a.fillRect(x - 1, 0, 2, 320);
    }
    hall.updateStrip();
  }
  drawThumbs(); drawPad(); gauge(); if (!$('[data-p="out"]').hidden) sheetPreview();
  if (save && !DEMO && st.ex === "mine") { const s = mk(FS * N, FS), c = s.getContext("2d"); frames.forEach((f, i) => c.drawImage(f, i * FS, 0)); LS("strip", s.toDataURL()); LS("paper", st.paper); LS("title", st.title ? JSON.stringify(st.title) : ""); }
}
function fillFrames(draw) { frames.forEach((f, i) => { const c = f.getContext("2d"); c.clearRect(0, 0, FS, FS); c.save(); draw(c, i / N, i); c.restore(); }); st.undo = []; }
function plate() {
  const [a, b] = st.ex === "mine" ? st.title || [t("mine"), t("mineB")] : t("ex")[st.ex];
  $("#plT").textContent = a; $("#plB").textContent = b; hall?.setPlate(a, st.ex === "mine" ? "12 frames" : "No. " + (EXHIBITS.findIndex((e) => e.id === st.ex) + 1) + " · 12 frames");
}
function setRpm(r) { $("#rpm").value = r; hall?.setRPM(+r); }
function loadExhibit(id) { const e = EXHIBITS.find((x) => x.id === id); st.ex = id; st.paper = e.paper; st.spec = null; st.title = null; fillFrames(e.draw); $("#paperIn").value = st.paper; setRpm(e.rpm); mark(); plate(); refresh(false); }
const mark = () => $$("#exList button").forEach((b) => b.classList.toggle("on", b.dataset.id === st.ex));
function mine(title) { st.ex = "mine"; if (title !== undefined) st.title = title; mark(); plate(); }

/* ---------- 작업실 ---------- */
const pad = $("#pad"), pc = pad.getContext("2d");
function drawPad() {
  pc.fillStyle = st.paper; pc.fillRect(0, 0, FS, FS);
  if ($("#onion").checked) { pc.globalAlpha = 0.22; pc.drawImage(frames[(st.cur + N - 1) % N], 0, 0); pc.globalAlpha = 1; }
  pc.drawImage(frames[st.cur], 0, 0);
}
function drawThumbs() { $$("#thumbs canvas").forEach((c, i) => paint(c.getContext("2d"), i, c.width)); $$("#thumbs button").forEach((b, i) => b.classList.toggle("on", i === st.cur)); }
function gauge() { // 32×32로 줄여 이웃한 장의 차이를 잰다
  const g = mk(32), c = g.getContext("2d", { willReadFrequently: true });
  const px = frames.map((_, i) => { paint(c, i, 32); return c.getImageData(0, 0, 32, 32).data; });
  const d = px.map((a, i) => { const b = px[(i + 1) % N]; let s = 0; for (let k = 0; k < a.length; k += 4) s += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]); return s / 3072 / 7.65; });
  const mx = Math.max(...d), avg = d.reduce((a, b) => a + b, 0) / N, hot = d.indexOf(mx), jump = mx > avg * 1.9 && mx > 0.4;
  $("#bars").innerHTML = d.map((v, i) => `<i class="${jump && i === hot ? "hot" : ""}" style="height:${mx ? Math.max(6, (v / mx) * 100) : 4}%" title="${i + 1}→${((i + 1) % N) + 1}"></i>`).join("");
  $("#jumpTxt").textContent = mx < 0.02 ? t("jumpNone") : jump ? t("jumpHot")(hot + 1, ((hot + 1) % N) + 1) : t("jumpOk");
  return { d, hot: hot + 1, jump };
}
const pushUndo = () => { const c = mk(FS); c.getContext("2d").drawImage(frames[st.cur], 0, 0); st.undo.push([st.cur, c]); if (st.undo.length > 30) st.undo.shift(); };
let stroke = null;
const at = (e) => { const b = pad.getBoundingClientRect(); return [((e.clientX - b.x) / b.width) * FS, ((e.clientY - b.y) / b.height) * FS]; };
function dab(a, b) { const c = frames[st.cur].getContext("2d"); c.save(); c.globalCompositeOperation = st.tool === "erase" ? "destination-out" : "source-over"; c.strokeStyle = st.color; c.lineWidth = +$("#bsize").value * (st.tool === "erase" ? 2 : 1); c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + 0.01, b[1]); c.stroke(); c.restore(); drawPad(); }
pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture(e.pointerId); pushUndo(); if (st.ex !== "mine") mine(null); stroke = at(e); dab(stroke, stroke); });
pad.addEventListener("pointermove", (e) => { if (!stroke) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(q); dab(stroke, p); stroke = p; } });
for (const ev of ["pointerup", "pointercancel"]) pad.addEventListener(ev, () => { if (stroke) { stroke = null; refresh(); } });
$("#undoBtn").onclick = () => { const u = st.undo.pop(); if (!u) return; st.cur = u[0]; const c = frames[u[0]].getContext("2d"); c.clearRect(0, 0, FS, FS); c.drawImage(u[1], 0, 0); refresh(); };
$("#copyBtn").onclick = () => { pushUndo(); mine(st.title); const c = frames[st.cur].getContext("2d"); c.clearRect(0, 0, FS, FS); c.drawImage(frames[(st.cur + N - 1) % N], 0, 0); refresh(); };
$("#clearBtn").onclick = () => { pushUndo(); mine(st.title); frames[st.cur].getContext("2d").clearRect(0, 0, FS, FS); refresh(); };
$("#blankBtn").onclick = () => { mine(null); fillFrames(() => {}); st.cur = 0; refresh(); };
$("#paperIn").oninput = (e) => { st.paper = e.target.value; mine(st.title); refresh(); };
$("#onion").onchange = drawPad;
$$("#toolSeg button").forEach((b) => (b.onclick = () => { st.tool = b.dataset.tool; $$("#toolSeg button").forEach((x) => x.classList.toggle("on", x === b)); }));
["#2b1d16", "#b3282d", "#d9672b", "#e7b84a", "#6f9148", "#24707a", "#24506b", "#7a4e8c", "#e4798a", "#fff6df"].forEach((c, i) => { const b = document.createElement("button"); b.style.background = c; b.ariaLabel = c; b.className = i ? "" : "on"; b.onclick = () => { st.color = c; st.tool = "brush"; $$("#toolSeg button").forEach((x) => x.classList.toggle("on", x.dataset.tool === "brush")); $$("#colors button").forEach((x) => x.classList.toggle("on", x === b)); }; $("#colors").append(b); });
for (let i = 0; i < N; i++) { const b = document.createElement("button"); b.append(mk(96)); b.insertAdjacentHTML("beforeend", `<i>${i + 1}</i>`); b.onclick = () => { st.cur = i; drawPad(); drawThumbs(); }; $("#thumbs").append(b); }

/* 사진 → 12프레임 (키 불필요) */
function animateImage(img, move) {
  const s = Math.min(230 / img.width, 230 / img.height), w = img.width * s, h = img.height * s;
  fillFrames((c, p) => {
    const a = p * Math.PI * 2; c.translate(160, 160);
    if (move === "swing") { c.translate(0, -h / 2); c.rotate(0.3 * Math.sin(a)); c.translate(0, h / 2); }
    if (move === "bounce") { const b = Math.abs(Math.sin(a / 2)), q = Math.max(0, 1 - b * 4) * 0.16; c.translate(0, 34 - 72 * b); c.translate(0, h / 2); c.scale(1 + q, 1 - q); c.translate(0, -h / 2); }
    if (move === "spin") { c.scale(0.86, 0.86); c.rotate(a); }
    if (move === "pulse") { const k = 0.9 + 0.13 * Math.max(0, Math.sin(a * 2)) * (p < 0.5 ? 1 : 0.55); c.scale(k, k); }
    if (move === "flip") c.scale(Math.cos(a) || 0.02, 1);
    c.drawImage(img, -w / 2, -h / 2, w, h);
  });
}
$("#photoIn").onchange = async (e) => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { const img = await createImageBitmap(f); animateImage(img, $("#photoMove").value); mine([f.name.replace(/\.\w+$/, "").slice(0, 24), t("moves")[$("#photoMove").value]]); refresh(); } catch { toast(t("badImg")); } };

/* ---------- Gemini ---------- */
const API = "https://generativelanguage.googleapis.com/v1beta/models/";
async function gemini(model, parts, config) {
  const r = await fetch(API + encodeURIComponent(model) + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": st.key }, body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: config }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || `HTTP ${r.status}`);
  return j.candidates?.[0]?.content?.parts || [];
}
const json = async (parts, schema, temperature) => JSON.parse((await gemini(st.model, parts, { temperature, responseMimeType: "application/json", responseSchema: schema })).map((p) => p.text || "").join(""));
const LOOP_SCHEMA = { type: "OBJECT", required: ["title", "placard", "tip", "paper", "rpm", "parts"], properties: {
  title: { type: "STRING" }, placard: { type: "STRING" }, tip: { type: "STRING" }, paper: { type: "STRING", description: "#rrggbb" }, rpm: { type: "INTEGER" },
  parts: { type: "ARRAY", minItems: 3, maxItems: 28, items: { type: "OBJECT", required: ["shape", "color", "x", "y", "w", "h", "rot", "outline", "motions"], properties: {
    shape: { type: "STRING", enum: SHAPES }, color: { type: "STRING" }, x: { type: "NUMBER" }, y: { type: "NUMBER" }, w: { type: "NUMBER" }, h: { type: "NUMBER" }, rot: { type: "NUMBER" }, outline: { type: "BOOLEAN" },
    motions: { type: "ARRAY", maxItems: 4, items: { type: "OBJECT", required: ["prop", "wave", "amp", "cycles", "phase"], properties: { prop: { type: "STRING", enum: PROPS }, wave: { type: "STRING", enum: WAVES }, amp: { type: "NUMBER" }, cycles: { type: "INTEGER" }, phase: { type: "NUMBER" } } } } } } } } };
function applySpec(raw) { const s = cleanSpec(raw); st.spec = s; st.paper = s.paper; $("#paperIn").value = s.paper; fillFrames((c, p) => drawSpec(c, s, p)); mine([s.title, s.placard + (s.tip ? " " + s.tip : "")]); setRpm(s.rpm); refresh(); return s; }
const stat = (m) => ($("#aiStat").textContent = m);
$("#aiBtn").onclick = async () => {
  const q = $("#aiIn").value.trim() || t("aiPh").replace(/^[^:]*[:.]\s*|^e\.g\. /, "");
  if (!st.key) {
    if (!DEMO) return toast(t("needKey")), openKey();
    const i = demoMatch(q); if (i < 0) return stat(t("demoOnly"));
    stat(t("aiWait")); await new Promise((r) => setTimeout(r, 700)); applySpec(demoSpec(st.lang, i)); return stat(t("demoTag"));
  }
  stat(t("aiWait")); $("#aiBtn").disabled = true;
  try {
    const s = applySpec(await json([{ text: `너는 빅토리아 시대 조에트로프 띠를 설계하는 애니메이터다. 요청: "${q}"
100×100 좌표(왼쪽 위 0,0, y는 아래로 증가)에 도형 부품 8~24개를 뒤에서 앞 순서로 쌓아 한 장면을 만들고, 부품마다 0~4개의 움직임을 준다. x,y는 부품 중심, w,h는 전체 크기, rot은 도(degree).
움직임: value = 기본값 + wave(cycles×진행도 + phase)×amp. cycles는 한 바퀴(12장) 동안의 반복 횟수로 1~4의 정수. sin/cos 왕복, bounce는 위로 튀기(y는 amp를 음수로), spin은 rot 전용 온바퀴 회전, travel은 x/y로 화면을 가로지르기(amp 120 이상).
x,y의 amp는 좌표 단위, rot은 도, scale/sx/sy/alpha는 배율(0.1 = 10%). 함께 움직여야 하는 부품(얼굴의 눈과 몸 등)에는 같은 motions를 준다. 원 궤도는 x에 sin, y에 cos을 같은 cycles로 준다.
요청한 주제가 실루엣만 봐도 읽히게 크게 그리고(화면의 60% 이상), 색은 종이색과 뚜렷이 구분한다. rpm은 35~65. title, placard(박물관 안내문 2문장), tip(감상 팁 1문장)은 ${st.lang === "ko" ? "한국어" : "English"}로 쓴다.` }], LOOP_SCHEMA, 0.8));
    stat(t("done")(s.title, s.parts.length));
  } catch (e) { stat("⚠ " + e.message); } finally { $("#aiBtn").disabled = false; }
};
/* 선택 기능: 이미지 모델이 그린 4×3 시트를 12장으로 자르기 */
async function sliceSheet(b64, mime) {
  const img = await createImageBitmap(await (await fetch(`data:${mime};base64,${b64}`)).blob()), w = img.width / 4, h = img.height / 3;
  fillFrames((c, p, i) => c.drawImage(img, (i % 4) * w + w * 0.02, Math.floor(i / 4) * h + h * 0.02, w * 0.96, h * 0.96, 0, 0, FS, FS));
}
$("#imgBtn").onclick = async () => {
  if (!st.key) { if (DEMO) return stat(t("imgDemo")); toast(t("needKey")); return openKey(); }
  const q = $("#aiIn").value.trim(); if (!q) return $("#aiIn").focus();
  stat(t("imgWait")); $("#imgBtn").disabled = true;
  try {
    const parts = await gemini("gemini-nano-banana-3", [{ text: `A 4 columns × 3 rows sprite sheet, 12 equal cells, no borders, no text, plain cream background. Victorian zoetrope ink-and-watercolour style. One seamless looping animation of: ${q}. Read left to right, top to bottom; same subject, same size and position in every cell; only the motion changes; frame 12 leads back into frame 1.` }], { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "4:3" } });
    const im = parts.find((p) => p.inlineData); if (!im) throw new Error("no image");
    await sliceSheet(im.inlineData.data, im.inlineData.mimeType); mine([q.slice(0, 24), "gemini-nano-banana-3"]); refresh(); stat(t("doneImg"));
  } catch (e) { stat("⚠ " + e.message); } finally { $("#imgBtn").disabled = false; }
};
const CRIT_SCHEMA = { type: "OBJECT", required: ["title", "placard", "notes", "rpm"], properties: { title: { type: "STRING" }, placard: { type: "STRING" }, notes: { type: "ARRAY", minItems: 2, maxItems: 4, items: { type: "STRING" } }, rpm: { type: "INTEGER" } } };
function contactSheet() { const s = mk(1024, 768), c = s.getContext("2d"); frames.forEach((_, i) => { c.save(); c.translate((i % 4) * 256, Math.floor(i / 4) * 256); paint(c, i, 256); c.fillStyle = "#2b1d16"; c.font = "700 22px Georgia"; c.fillText(i + 1, 8, 26); c.restore(); }); return s; }
$("#critBtn").onclick = async () => {
  const box = $("#crit"); if (!st.key && !DEMO) return toast(t("needKey")), openKey();
  box.hidden = false; box.textContent = t("critWait"); $("#critBtn").disabled = true;
  try {
    let r; const g = gauge();
    if (!st.key) { await new Promise((x) => setTimeout(x, 700)); r = DEMO_CRIT[st.lang]; }
    else r = await json([{ inlineData: { mimeType: "image/jpeg", data: contactSheet().toDataURL("image/jpeg", 0.88).split(",")[1] } }, { text: `이 시트는 조에트로프에 넣을 12프레임이다(왼쪽→오른쪽, 위→아래, 번호 표시). 이웃 장 변화량(1→2 … 12→1): ${g.d.map((x) => x.toFixed(2)).join(", ")}.
박물관 큐레이터로서 title(작품명), placard(보이는 내용에 근거한 안내문 2~3문장), notes(더 매끄러운 루프를 위한 구체적 조언 2~4개, 프레임 번호를 짚을 것), rpm(어울리는 회전 속도 30~80)을 ${st.lang === "ko" ? "한국어" : "English"}로 써라. 보이지 않는 내용은 지어내지 말 것.` }], CRIT_SCHEMA, 0.6);
    box.innerHTML = `<b>${esc(r.title)}</b><div>${esc(r.placard)}</div><ul>${(r.notes || []).map((n) => `<li>${esc(n)}</li>`).join("")}</ul>${st.key ? "" : `<small>${esc(t("demoTag"))}</small>`}`; box.scrollIntoView({ block: "nearest" });
    if (st.key) setRpm(Math.min(110, Math.max(20, +r.rpm || 50)));
  } catch (e) { box.textContent = "⚠ " + e.message; } finally { $("#critBtn").disabled = false; }
};

/* ---------- 내보내기 ---------- */
const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t("saveOk")); };
const curRpm = () => Math.max(15, Math.abs(+$("#rpm").value) || 50);
function makeGIF() { const c = mk(FS), x = c.getContext("2d", { willReadFrequently: true }); const seq = +$("#rpm").value < 0 ? [...frames.keys()].reverse() : [...frames.keys()]; return encodeGIF(seq.map((i) => { paint(x, i); return x.getImageData(0, 0, FS, FS).data; }), FS, FS, 60000 / (curRpm() * N)); }
$("#gifBtn").onclick = () => save(new Blob([makeGIF()], { type: "image/gif" }), "zoetrope.gif");
$("#stripBtn").onclick = () => { const s = mk(FS * N, FS), c = s.getContext("2d"); frames.forEach((_, i) => { c.save(); c.translate(i * FS, 0); paint(c, i); c.restore(); }); s.toBlob((b) => save(b, "zoetrope_strip.png")); };
$("#snapBtn").onclick = async () => { if (hall) save(await (await fetch(hall.snapshot())).blob(), "zoetrope_museum.png"); };
/* A4 가로 300DPI: 44mm × 12 = 528mm → 지름 168mm. 위 절반 슬릿(폭 4mm), 아래 그림 */
function sheet(scale = 1) {
  const mm = (3508 / 297) * scale, s = mk(Math.round(3508 * scale), Math.round(2480 * scale)), c = s.getContext("2d"), F = 44;
  c.fillStyle = "#fff"; c.fillRect(0, 0, s.width, s.height); c.scale(mm, mm);
  for (let r = 0; r < 2; r++) {
    const x0 = 11, y0 = 9 + r * 88;
    for (let k = 0; k < 6; k++) {
      const i = r * 6 + k, slot = 5 - k, x = x0 + slot * F; // 안쪽을 보게 말았을 때 순서가 맞도록 오른쪽→왼쪽
      c.fillStyle = "#efe6d2"; c.fillRect(x, y0, F, 36); c.fillStyle = "#111"; c.fillRect(x + F / 2 - 2, y0 + 5, 4, 28);
      c.save(); c.translate(x, y0 + 36); c.beginPath(); c.rect(0, 0, F, F); c.clip(); c.scale(F / FS, F / FS); c.fillStyle = st.paper; c.fillRect(0, 0, FS, FS); if ($("#anam").checked) c.drawImage(frames[i], 0, 62, FS, 196); else c.drawImage(frames[i], 0, 0); c.restore();
      c.fillStyle = "#6b5030"; c.font = "3px Georgia"; c.fillText(i + 1, x + 1.5, y0 + 39.5);
    }
    c.fillStyle = "#ddd"; c.fillRect(x0 + 6 * F, y0, 9, 80); c.fillStyle = "#333"; c.font = "700 6px sans-serif"; c.fillText(r ? "A" : "B", x0 + 6 * F + 2.4, y0 + 42); c.fillText(r ? "B" : "A", x0 - 7, y0 + 42);
    c.strokeStyle = "#444"; c.lineWidth = 0.25; c.strokeRect(x0, y0, 6 * F + 9, 80); c.setLineDash([1.5, 1.2]); c.strokeRect(x0, y0, 6 * F, 80); c.setLineDash([]);
  }
  c.fillStyle = "#222"; c.font = '3.9px "Pretendard","Malgun Gothic",sans-serif'; t("sheetNote").forEach((x, i) => c.fillText(x, 12 + (i % 2) * 138, 189 + Math.floor(i / 2) * 7));
  c.fillRect(12, 201, 50, 0.5); c.fillRect(12, 199.8, 0.4, 2.9); c.fillRect(61.6, 199.8, 0.4, 2.9); c.font = "3.2px sans-serif"; c.fillText("50 mm", 64, 202.2);
  return s;
}
function sheetPreview() { const p = $("#sheetPrev"); p.getContext("2d").drawImage(sheet(0.2), 0, 0, p.width, p.height); }
$("#sheetBtn").onclick = () => sheet().toBlob((b) => save(b, "paper_zoetrope_A4_300dpi.png"));

/* ---------- 소리: 나무 드럼의 '딸깍'과 오르골 ---------- */
let ac = null, note = 0;
const tone = (f, d, v, type = "sine", when = 0) => { const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + when; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.0001, T + d); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + d); };
const TUNE = [76, 0, 79, 0, 84, 83, 79, 0, 77, 0, 81, 0, 79, 76, 72, 0, 74, 0, 77, 0, 81, 79, 74, 0, 76, 79, 77, 74, 72, 0, 0, 0];
function onSlit(w) { if (st.muted || !ac) return; tone(190 + Math.random() * 40, 0.03, 0.035, "triangle"); if (Math.abs(w) > 1.2) { const m = TUNE[Math.floor(note++ / 2) % TUNE.length]; if (m && note % 2) { const f = 440 * 2 ** ((m - 69) / 12); tone(f, 0.9, 0.05); tone(f * 3.01, 0.25, 0.014); } } }
$("#muteBtn").onclick = () => { st.muted = !st.muted; LS("muted", st.muted ? "1" : "0"); if (!st.muted) { ac ??= new AudioContext(); ac.resume(); } $("#muteBtn").textContent = st.muted ? "🔇" : "🔊"; };
addEventListener("pointerdown", () => { if (!st.muted) { ac ??= new AudioContext(); ac.resume(); } });

/* ---------- 조작부 ---------- */
$("#rpm").oninput = (e) => hall?.setRPM(+e.target.value);
$("#pushBtn").onclick = () => hall?.push(1); $("#revBtn").onclick = () => hall?.push(-1);
$("#stopBtn").onclick = () => { $("#rpm").value = 0; hall?.stop(); };
$("#slitW").oninput = (e) => { if (hall) hall.U.slitW.value = e.target.value / 1000; };
$("#strobe").onchange = (e) => { if (hall) hall.S.strobe = e.target.checked; $("#anam").checked = !e.target.checked; if (e.target.checked) setView("top"); else setView("slit"); refresh(false); };
$("#anam").onchange = () => refresh(false);
const setView = (v) => { hall?.view(v); $$("#viewSeg button").forEach((b) => b.classList.toggle("on", b.dataset.v === v)); };
$$("#viewSeg button").forEach((b) => (b.onclick = () => setView(b.dataset.v)));
function setTab(k) { $$("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.t === k)); $$(".pane").forEach((p) => (p.hidden = p.dataset.p !== k)); if (k === "out") sheetPreview(); }
$$("#tabs button").forEach((b) => (b.onclick = () => setTab(b.dataset.t)));
addEventListener("keydown", (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $("#keyDlg").open) return; if (e.key === "ArrowLeft") hall?.push(1); if (e.key === "ArrowRight") hall?.push(-1); if (e.code === "Space" && e.target.tagName !== "BUTTON") { e.preventDefault(); $("#stopBtn").click(); } });
let hud = 0, pv = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (!$('[data-p="out"]').hidden) { const dt = Math.min(100, now - (loop.l || now)); pv += (dt / 60000) * curRpm() * N * (+$("#rpm").value < 0 ? -1 : 1); paint($("#prev").getContext("2d"), ((Math.floor(pv) % N) + N) % N); }
  loop.l = now; if (now - hud < 200 || !hall) return; hud = now;
  const r = (hall.S.omega / (Math.PI * 2)) * 60, f = (Math.abs(r) * N) / 60; $("#rpmNow").textContent = Math.round(r); $("#fpsNow").textContent = f.toFixed(1);
  $("#why").textContent = t(hall.S.strobe && f > 1 ? "whyS" : f < 0.6 ? "why0" : f < 6 ? "why1" : f > 17.5 ? "why3" : r < 0 ? "whyR" : "why2");
}

/* ---------- 언어 / 키 ---------- */
const MODELS = ["gemini-4-neon", "gemini-4-carbon", "gemini-helium"];
function openKey() { $("#keyIn").value = st.key; const c = !MODELS.includes(st.model); $("#modelSel").value = c ? "custom" : st.model; $("#modelCustom").hidden = !c; $("#modelCustom").value = c ? st.model : ""; $("#keyDlg").showModal(); }
$("#keyBtn").onclick = openKey; $("#modelSel").onchange = (e) => ($("#modelCustom").hidden = e.target.value !== "custom");
$("#keySave").onclick = () => { st.key = $("#keyIn").value.trim(); st.model = $("#modelSel").value === "custom" ? $("#modelCustom").value.trim() || MODELS[0] : $("#modelSel").value; LS("key", st.key); LS("model", st.model); toast(t("saved")); };
function applyLang() {
  document.documentElement.lang = st.lang; $$("[data-i]").forEach((e) => (e.textContent = t(e.dataset.i))); $("#aiIn").placeholder = t("aiPh"); $("#langBtn").textContent = st.lang === "ko" ? "EN" : "한국어"; $("#muteBtn").textContent = st.muted ? "🔇" : "🔊";
  $("#exList").innerHTML = ""; EXHIBITS.forEach((e) => { const b = document.createElement("button"); b.dataset.id = e.id; const c = mk(FS), x = c.getContext("2d"); x.fillStyle = e.paper; x.fillRect(0, 0, FS, FS); e.draw(x, 4 / N); b.append(c); b.insertAdjacentHTML("beforeend", `<span>${esc(t("ex")[e.id][0])}</span>`); b.onclick = () => loadExhibit(e.id); $("#exList").append(b); });
  $("#aiChips").innerHTML = ""; t("chips").forEach((q) => { const b = document.createElement("button"); b.textContent = q; b.onclick = () => { $("#aiIn").value = q; $("#aiBtn").click(); }; $("#aiChips").append(b); });
  const mv = $("#photoMove").value; $("#photoMove").innerHTML = Object.entries(t("moves")).map(([k, v]) => `<option value="${k}">${v}</option>`).join(""); if (mv) $("#photoMove").value = mv;
  mark(); plate(); gauge(); if (!$('[data-p="out"]').hidden) sheetPreview();
}
$("#langBtn").onclick = () => { st.lang = st.lang === "ko" ? "en" : "ko"; LS("lang", st.lang); applyLang(); };

/* ---------- 시작 ---------- */
applyLang();
try { const m = await import("./drum.js"); hall = m.createHall($("#view"), { onSlit }); } catch (e) { console.warn(e); $("#view").innerHTML = `<p class="nogl">${esc(t("webgl"))}</p>`; }
const saved = !DEMO && LS("strip");
if (saved) {
  const img = new Image(); img.src = saved; await img.decode().catch(() => {});
  if (img.width === FS * N) { st.paper = LS("paper") || st.paper; $("#paperIn").value = st.paper; fillFrames((c, p, i) => c.drawImage(img, i * FS, 0, FS, FS, 0, 0, FS, FS)); let ti = null; try { ti = JSON.parse(LS("title") || "null"); } catch {} mine(ti); setRpm(50); refresh(false); } else loadExhibit("horse");
} else loadExhibit("horse");
requestAnimationFrame(loop);
window.zoe = { st, hall: () => hall, frames, makeGIF, sheet, gauge, applySpec, setRpm, setView, setTab, loadExhibit, animateImage };
