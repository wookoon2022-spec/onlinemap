import * as THREE from 'three';

function makePixelTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

/** 1. 망월사역 3번 출구 상징: 테라코타-오렌지 격자 알루미늄 패널 */
export function createTerracottaPanelTexture(repeatX = 5, repeatY = 2) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#c46a29';
  ctx.fillRect(0, 0, 32, 32);
  // 미세한 패널 톤 차이
  ctx.fillStyle = '#cc7230';
  ctx.fillRect(1, 1, 14, 14);
  ctx.fillStyle = '#bd6324';
  ctx.fillRect(17, 17, 14, 14);
  // 밝은 회색/베이지 격자 줄눈 (실제 로드뷰 특징!)
  ctx.fillStyle = '#d9b99c';
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 16, 32, 1);
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(16, 0, 1, 32);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 2. 망월사역 1층 짙은 차콜그레이 직사각 금속 복합판넬 */
export function createCharcoalPanelTexture(repeatX = 3, repeatY = 1) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#474b50';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#4f545a';
  ctx.fillRect(1, 1, 30, 14);
  ctx.fillStyle = '#42464b';
  ctx.fillRect(1, 17, 30, 14);
  // 판넬 줄눈
  ctx.fillStyle = '#2d3136';
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 16, 32, 1);
  ctx.fillRect(0, 0, 1, 32);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 3. 망월사역 상부 연한 민트그레이 세로 골함석(리브 패널) */
export function createMintCorrugatedTexture(repeatX = 12, repeatY = 1) {
  const { c, ctx } = createCanvas(16, 32);
  for (let x = 0; x < 16; x++) {
    const m = x % 4;
    ctx.fillStyle = m === 0 ? '#aeb8b2' : m === 1 ? '#cdd6d0' : m === 2 ? '#dce3de' : '#bec8c2';
    ctx.fillRect(x, 0, 1, 32);
  }
  return makePixelTexture(c, repeatX, repeatY);
}

/** 4. 주황 패널 위 연속 가로 유리창 띠 (클레어스토리) */
export function createClerestoryGlassTexture(repeatX = 8, repeatY = 1) {
  const { c, ctx } = createCanvas(32, 24);
  // 실내 승강장/철골 어두운 청회색 배경
  ctx.fillStyle = '#3f5160';
  ctx.fillRect(0, 0, 32, 24);
  ctx.fillStyle = '#5f7688';
  ctx.fillRect(2, 3, 28, 8);
  // 대각선 유리 반사
  ctx.fillStyle = 'rgba(220, 242, 255, 0.25)';
  for (let i = 0; i < 24; i++) {
    ctx.fillRect(i, 23 - i, 4, 1);
  }
  // 실버/다크 알루미늄 프레임
  ctx.fillStyle = '#273038';
  ctx.fillRect(0, 0, 32, 2);
  ctx.fillRect(0, 22, 32, 2);
  ctx.fillRect(0, 0, 2, 24);
  ctx.fillRect(15, 0, 2, 24);
  ctx.fillRect(0, 11, 32, 2);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 5. 망월사역 남쪽 날개: 2층 청록 유리 커튼월 + 실버 멀리온 */
export function createCurtainWallTexture(repeatX = 3, repeatY = 2) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#375966';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#4c7585';
  ctx.fillRect(2, 2, 12, 12);
  ctx.fillRect(18, 2, 12, 12);
  ctx.fillStyle = '#3d6370';
  ctx.fillRect(2, 18, 12, 12);
  ctx.fillRect(18, 18, 12, 12);
  // 유리 반사
  ctx.fillStyle = 'rgba(210, 240, 248, 0.22)';
  ctx.fillRect(4, 4, 4, 8);
  ctx.fillRect(20, 19, 4, 8);
  // 실버 멀리온
  ctx.fillStyle = '#adb6bf';
  ctx.fillRect(0, 0, 32, 2);
  ctx.fillRect(0, 15, 32, 2);
  ctx.fillRect(0, 0, 2, 32);
  ctx.fillRect(15, 0, 2, 32);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 6. 출입구 3 포털 상단 코레일 블루 가로 간판 ("망월사 Mangwolsa | 출입구 3") */
export function createExit3FasciaTexture() {
  const { c, ctx } = createCanvas(256, 36);
  ctx.fillStyle = '#12468a';
  ctx.fillRect(0, 0, 256, 36);
  ctx.fillStyle = '#0b2d5c';
  ctx.fillRect(0, 0, 256, 2);
  ctx.fillRect(0, 34, 256, 2);

  // 좌측 1호선 원형 마크
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(18, 18, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#12468a';
  ctx.font = '900 10px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1', 18, 19);

  // 중앙 역명
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.fillText('망월사  Mangwolsa', 118, 14);
  ctx.fillStyle = '#bdd6f5';
  ctx.font = '10px "Malgun Gothic", sans-serif';
  ctx.fillText('望月寺 · マンウォルサ', 118, 27);

  // 우측 출입구 3
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.font = 'bold 11px "Malgun Gothic", sans-serif';
  ctx.fillText('출입구', 226, 13);
  ctx.fillStyle = '#cfe2fc';
  ctx.font = '8px "Arial", sans-serif';
  ctx.fillText('Entrance', 226, 25);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '900 22px "Arial Black", sans-serif';
  ctx.fillText('3', 241, 19);

  return makePixelTexture(c);
}

/** 7. 포털 우측 차콜 벽면 파란 표지판 ("망월사역 입구") */
export function createEntrancePlaqueTexture() {
  const { c, ctx } = createCanvas(96, 64);
  ctx.fillStyle = '#1655a8';
  ctx.fillRect(0, 0, 96, 64);
  ctx.strokeStyle = '#dbeaff';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 92, 60);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('망월사역', 48, 23);
  ctx.fillText('입구', 48, 45);
  return makePixelTexture(c);
}

/** 8. 실제 망월사역 3번 출구 앞 십자(+) 무늬 회색 보도블록! */
export function createCrossSidewalkTexture(repeatX = 12, repeatY = 3) {
  const { c, ctx } = createCanvas(32, 32);
  // 밝은 회색 기본 블록
  ctx.fillStyle = '#cfd1d6';
  ctx.fillRect(0, 0, 32, 32);

  // 잔잔한 블록 격자 줄눈 (4px 간격)
  ctx.fillStyle = '#bec1c8';
  for (let i = 0; i < 32; i += 4) {
    ctx.fillRect(i, 0, 1, 32);
    ctx.fillRect(0, i, 32, 1);
  }

  // 실제 로드뷰 시그니처: 짙은 회색 십자(+) 타일 모티프!
  ctx.fillStyle = '#9aa0a8';
  ctx.fillRect(12, 4, 8, 24);
  ctx.fillRect(4, 12, 24, 8);
  ctx.fillStyle = '#8b919a';
  ctx.fillRect(12, 12, 8, 8);

  return makePixelTexture(c, repeatX, repeatY);
}

/** 9. 서쪽 일반 보도블록 (베이지-그레이 직사각 블록) */
export function createWestSidewalkTexture(repeatX = 12, repeatY = 3) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#cfc9c0';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#c4beb4';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillRect(16, 16, 16, 16);
  ctx.fillStyle = '#aba59b';
  for (let i = 0; i < 32; i += 8) {
    ctx.fillRect(0, i, 32, 1);
    ctx.fillRect(i, 0, 1, 32);
  }
  return makePixelTexture(c, repeatX, repeatY);
}

/** 10. 노란 점자블록 */
export function createTactileTexture(repeatX = 24, repeatY = 1) {
  const { c, ctx } = createCanvas(16, 16);
  ctx.fillStyle = '#e6c23c';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = '#c4a124';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillStyle = '#f5de76';
  for (let y = 3; y <= 13; y += 4) ctx.fillRect(2, y, 12, 2);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 11. 호암로 아스팔트 */
export function createAsphaltTexture(repeatX = 16, repeatY = 2) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#484c52';
  ctx.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const h = (x * 37 + y * 91 + x * y * 13) % 29;
      if (h === 0) {
        ctx.fillStyle = '#575c64';
        ctx.fillRect(x, y, 1, 1);
      } else if (h === 1) {
        ctx.fillStyle = '#3c4046';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return makePixelTexture(c, repeatX, repeatY);
}

/** 12. 호암로 바닥 흰색 노면 글씨 ("호암로") */
export function createRoadTextTexture() {
  const { c, ctx } = createCanvas(128, 64);
  ctx.clearRect(0, 0, 128, 64);
  ctx.fillStyle = 'rgba(236, 240, 244, 0.88)';
  ctx.font = 'bold 34px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('호암로', 64, 34);
  return makePixelTexture(c);
}

/** 13. 실제 로드뷰 LED 전광판 ("불법주정차 단속지역") */
export function createLedGantryTexture() {
  const { c, ctx } = createCanvas(192, 32);
  ctx.fillStyle = '#181c20';
  ctx.fillRect(0, 0, 192, 32);
  ctx.strokeStyle = '#3a424a';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 190, 30);

  // LED 녹색/노란 점등 텍스트
  ctx.fillStyle = '#7bf564';
  ctx.font = 'bold 16px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('불법주정차 단속지역', 96, 17);
  return makePixelTexture(c);
}

/** 14. 보행자 횡단보도 / 과속방지턱 표지판 */
export function createCrosswalkSignTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#1663b8';
  ctx.fillRect(0, 0, 32, 32);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 28, 28);
  // 흰 삼각형 + 보행자 도트
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(16, 5);
  ctx.lineTo(27, 26);
  ctx.lineTo(5, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d242c';
  ctx.fillRect(15, 11, 3, 3);
  ctx.fillRect(14, 15, 4, 6);
  ctx.fillRect(13, 21, 2, 4);
  ctx.fillRect(17, 21, 2, 4);
  return makePixelTexture(c);
}

export function createBumpSignTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#f2c73d';
  ctx.fillRect(0, 0, 32, 32);
  ctx.strokeStyle = '#d43b2c';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 28, 28);
  // 과속방지턱 언덕
  ctx.fillStyle = '#1d2228';
  ctx.fillRect(5, 22, 22, 3);
  ctx.beginPath();
  ctx.arc(16, 22, 6, Math.PI, 0);
  ctx.fill();
  return makePixelTexture(c);
}

/** 15. 맞은편 실제 상가 1: [BROTHER Café] PC (양우내안애 팰리스 1층 코너) */
export function createBrotherPcSignTexture() {
  const { c, ctx } = createCanvas(192, 44);
  ctx.fillStyle = '#1e2126';
  ctx.fillRect(0, 0, 192, 44);
  // 상단 금색/노란 포인트 라인
  ctx.fillStyle = '#e5b842';
  ctx.fillRect(0, 0, 192, 5);
  ctx.fillRect(0, 40, 192, 4);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BROTHER Café', 78, 23);
  ctx.fillStyle = '#f5cb4c';
  ctx.font = '900 20px "Arial Black", sans-serif';
  ctx.fillText('PC', 164, 24);
  return makePixelTexture(c);
}

/** 16. 맞은편 실제 상가 2: 양우 부동산 세로 간판 (흰 바탕 빨간 굵은 글씨) */
export function createYangwooRealtyTexture() {
  const { c, ctx } = createCanvas(44, 128);
  ctx.fillStyle = '#f5f4ef';
  ctx.fillRect(0, 0, 44, 128);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 42, 126);

  ctx.fillStyle = '#cc2929';
  ctx.font = 'bold 19px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ['양', '우', '부', '동', '산'].forEach((ch, idx) => {
    ctx.fillText(ch, 22, 16 + idx * 20);
  });
  ctx.fillStyle = '#222';
  ctx.font = 'bold 8px "Arial", sans-serif';
  ctx.fillText('873-8900', 22, 118);
  return makePixelTexture(c);
}

/** 17. 맞은편 실제 상가 3: 크로스핏 이가 초록 데칼 */
export function createCrossfitSignTexture() {
  const { c, ctx } = createCanvas(128, 36);
  ctx.fillStyle = '#2b7a4b';
  ctx.fillRect(0, 0, 128, 36);
  ctx.fillStyle = '#f2f7f3';
  ctx.font = 'bold 15px "Malgun Gothic", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('크로스핏 이가', 64, 19);
  return makePixelTexture(c);
}

/** 18. 양우내안애 팰리스 베이지 석재 외벽 */
export function createBeigeStoneTexture(repeatX = 4, repeatY = 3) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#dfd6c5';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#cfc5b2';
  for (let y = 0; y < 32; y += 8) ctx.fillRect(0, y, 32, 1);
  for (let x = 0; x < 32; x += 16) ctx.fillRect(x, 0, 1, 32);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 19. 추산그랑빌 따뜻한 주황-황토 벽돌 외벽 */
export function createChusanBrickTexture(repeatX = 4, repeatY = 2) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#c88052';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#a8673e';
  for (let y = 0; y < 32; y += 4) {
    ctx.fillRect(0, y, 32, 1);
    const off = (y % 8 === 0) ? 0 : 4;
    for (let x = off; x < 32; x += 8) ctx.fillRect(x, y, 1, 4);
  }
  return makePixelTexture(c, repeatX, repeatY);
}

/** 20. 신한대 벧엘관 연회색 격자 석재 + 아치형 청록 유리창 */
export function createBethelWallTexture(repeatX = 3, repeatY = 2) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#d4d6d9';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#bfc3c8';
  for (let y = 0; y < 32; y += 8) ctx.fillRect(0, y, 32, 1);
  // 아치형 청록 유리창
  ctx.fillStyle = '#365a66';
  ctx.fillRect(6, 10, 20, 18);
  ctx.beginPath();
  ctx.arc(16, 10, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#588494';
  ctx.fillRect(9, 10, 6, 14);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 21. 일반 주거/상가 창문 */
export function createWindowTexture() {
  const { c, ctx } = createCanvas(48, 32);
  ctx.fillStyle = '#405664';
  ctx.fillRect(0, 0, 48, 32);
  ctx.fillStyle = '#607e90';
  ctx.fillRect(4, 4, 18, 22);
  ctx.fillStyle = '#4a6678';
  ctx.fillRect(26, 4, 18, 22);
  ctx.fillStyle = '#e4e8ec';
  ctx.fillRect(0, 0, 48, 3);
  ctx.fillRect(0, 29, 48, 3);
  ctx.fillRect(0, 0, 3, 32);
  ctx.fillRect(45, 0, 3, 32);
  ctx.fillRect(22, 0, 4, 32);
  return makePixelTexture(c);
}

/** 22. 철도 자갈 + 침목 + 레일 */
export function createRailTrackTexture(repeatX = 18, repeatY = 1) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#75716c';
  ctx.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 32; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      const h = (x * 13 + y * 29) % 7;
      ctx.fillStyle = h === 0 ? '#8c8781' : h === 1 ? '#5e5a55' : '#75716c';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.fillStyle = '#4f433b';
  for (let x = 2; x < 32; x += 8) ctx.fillRect(x, 4, 4, 24);
  ctx.fillStyle = '#c5ccd4';
  ctx.fillRect(0, 8, 32, 2);
  ctx.fillRect(0, 22, 32, 2);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 23. 잔디 */
export function createGrassTexture(repeatX = 12, repeatY = 12) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#85ba40';
  ctx.fillRect(0, 0, 32, 32);
  const pts = [[4, 5, '#99cc4f'], [16, 10, '#72a332'], [24, 20, '#99cc4f'], [8, 24, '#72a332']];
  for (const [x, y, col] of pts) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 3, 2);
  }
  return makePixelTexture(c, repeatX, repeatY);
}
