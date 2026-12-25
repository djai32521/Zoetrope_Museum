# 🎠 조에트로프 박물관 (Zoetrope Museum)

> **Google AI Studio · Gemini API**와 Three.js로 만든 무료 3D 웹앱
> 1800년대 애니메이션 장난감 조에트로프를 손으로 튕겨 돌리고, 12장을 직접 그려 넣고, GIF와 종이 도안으로 가져갑니다.

**🔗 바로 사용:** https://djai32521.github.io/Zoetrope_Museum/
**🧪 데모 모드(API 키 없이 AI 설계 예시까지):** https://djai32521.github.io/Zoetrope_Museum/?demo

![슬릿 사이로 달리는 말이 보이는 3D 조에트로프](docs/slit_ko.png)

## 주요 기능

| 기능 | 설명 | API 키 |
|---|---|---|
| 🎠 3D 조에트로프 | 드럼을 잡아 튕기면 관성으로 돌고 마찰로 느려집니다. 속도·슬릿 폭·역회전 조절 | 불필요 |
| 👁 슬릿·잔상 계산 | 앞쪽 슬릿과 맞은편 그림을 잇는 광선, 지나간 슬릿의 잔상을 셰이더로 계산 | 불필요 |
| 💡 스트로보 조명 | 한 칸마다 번쩍이는 조명으로 위에서도 선명하게 보기 | 불필요 |
| 🖼 전시품 6종 | 말, 광대, 학, 고양이, 꽃, 아귀. 모두 코드로 그린 12프레임 | 불필요 |
| ✏️ 12프레임 작업실 | 붓·지우개·앞 장 비치기·복사·되돌리기, 장면 사이 변화량 막대 | 불필요 |
| 📷 이미지로 만들기 | 이미지 한 장을 흔들기·튀기기·회전·두근두근·뒤집기 12장으로 변환 | 불필요 |
| ✨ AI 루프 설계 | 말로 설명하면 Gemini가 도형 부품과 움직임을 JSON으로 설계 | 필요 |
| 🧐 큐레이터 조언 | 12장 시트를 보고 전시 안내문과 고칠 점 작성 | 필요 |
| 🎨 이미지 모델 | `gemini-nano-banana-3`가 그린 4×3 시트를 12장으로 자르기(선택) | 필요 |
| 📦 가져가기 | GIF, 12프레임 띠 PNG, 전시실 사진, **A4 300DPI 종이 조에트로프 도안** | 불필요 |

`?demo`의 AI 설계·조언은 **사전 준비된 예시**이며 실시간 생성 결과가 아닙니다.

## 사용 방법

1. 드럼을 잡고 왼쪽으로 튕기거나 **튕겨 돌리기**를 누릅니다(← → 키, 스페이스 멈춤).
2. **작업실**에서 12장을 그립니다. 막대그래프가 튀는 곳에 중간 자세를 넣으면 부드러워집니다.
3. AI 기능은 [Google AI Studio](https://aistudio.google.com/apikey)에서 받은 키를 **API 키** 버튼에 저장한 뒤 씁니다. 기본 모델은 `gemini-4-neon`, `gemini-4-carbon`·`gemini-helium`·직접 입력도 고를 수 있습니다.
4. **가져가기**에서 GIF나 종이 도안을 저장합니다.

## 핵심 아이디어: 정수 바퀴 움직임

Gemini에게 그림 12장이 아니라 부품과 파형을 받습니다. 모든 움직임의 `cycles`가 1~4의 정수라서 12번째 장 다음이 언제나 첫 장과 이어집니다.

```js
{ shape: "ellipse", color: "#e9dfc0", x: 50, y: 50, w: 36, h: 36, rot: 0, outline: true,
  motions: [{ prop: "y", wave: "bounce", amp: -8, cycles: 2, phase: 0 }] }
// value(p) = 기본값 + amp × wave(cycles × p + phase),  p = 프레임 / 12
```

## 로컬 실행

```bash
git clone https://github.com/djai32521/Zoetrope_Museum.git
cd Zoetrope_Museum
npx serve .
```

## 파일 구조

```
index.html    화면 구조 + SEO 메타태그
drum.js       Three.js 전시실, 슬릿·잔상 셰이더, 회전 물리
exhibits.js   전시품 6종 그림, AI 부품 명세 검증과 렌더러
app.js        작업실, Gemini 호출, 내보내기, 효과음
gif.js        의존성 없는 GIF89a 인코더
i18n.js       한국어/영어 문구, 데모 예시
```

## 개인정보

서버가 없습니다. API 키와 그림은 브라우저 localStorage에만 저장되고, AI 기능을 쓸 때만 Google Gemini API로 요청이 갑니다.

## 시리즈 · 라이선스

**AI Studio 신작 10선** 9번째 앱입니다. MIT License.

---

### English

**Zoetrope Museum** is a free 3D web app built with Three.js and the Gemini API. Flick a Victorian zoetrope and watch the pictures come alive through its slits, computed with real slit rays and afterimages in a shader. Draw your own 12 frames, turn an image into a 12-frame move, or let Gemini design a seamless loop as structured JSON. Export a GIF, a strip, or a printable A4 paper zoetrope. Everything except the AI features works without a key. The AI results in `?demo` are pre-made examples, not live output.
