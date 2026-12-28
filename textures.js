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

/** 1호선 망월사역 메인 역명판 */
export function createStationSignTexture() {
  const { c, ctx } = createCanvas(256, 64);
  ctx.fillStyle = '#0f4c97'; // 1호선 딥블루
  ctx.fillRect(0, 0, 256, 64);

  // 상단 밝은 포인트 라인 + 테두리
  ctx.fillStyle = '#2c72c4';
  ctx.fillRect(0, 0, 256, 6);
  ctx.fillStyle = '#0a2e5c';
  ctx.fillRect(0, 60, 256, 4);
  ctx.fillRect(0, 0, 3, 64);
  ctx.fillRect(253, 0, 3, 64);

  // 1호선 원형 배지 (108)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(34, 32, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f4c97';
  ctx.font = '900 15px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('108', 34, 33);

  // 한글 역명 + 신한대 병기
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.fillText('망월사역', 62, 27);

  ctx.fillStyle = '#cfe4ff';
  ctx.font = 'bold 12px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.fillText('(신한대)  MANGWOLSA', 64, 48);

  // 우측 3번 출구 배지
  ctx.fillStyle = '#f5c73d';
  ctx.fillRect(204, 14, 38, 36);
  ctx.fillStyle = '#182433';
  ctx.textAlign = 'center';
  ctx.font = '900 18px "Arial Black", sans-serif';
  ctx.fillText('3', 223, 27);
  ctx.font = 'bold 9px "Malgun Gothic", sans-serif';
  ctx.fillText('출구', 223, 43);

  return makePixelTexture(c);
}

/** 3번 출구 폴사인 */
export function createExitPoleTexture() {
  const { c, ctx } = createCanvas(64, 96);
  ctx.fillStyle = '#253140';
  ctx.fillRect(0, 0, 64, 96);
  // 노란 출구번호 박스
  ctx.fillStyle = '#f5c73d';
  ctx.fillRect(4, 4, 56, 44);
  ctx.fillStyle = '#1b2430';
  ctx.font = '900 28px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('3', 32, 26);
  // 하단 1호선 파란 안내
  ctx.fillStyle = '#0f4c97';
  ctx.fillRect(4, 52, 56, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px "Malgun Gothic", sans-serif';
  ctx.fillText('망월사역', 32, 66);
  ctx.fillStyle = '#d4e8ff';
  ctx.font = 'bold 9px "Malgun Gothic", sans-serif';
  ctx.fillText('신한대 방면', 32, 82);
  return makePixelTexture(c);
}

/** 망월사역 신축 역사 유리 커튼월 + 내부 에스컬레이터/개찰구 */
export function createStationGlassTexture(isEntrance = false) {
  const { c, ctx } = createCanvas(96, 64);
  // 따뜻한 역사 실내 배경
  ctx.fillStyle = '#738294';
  ctx.fillRect(0, 0, 96, 64);
  ctx.fillStyle = '#9aaaba';
  ctx.fillRect(4, 4, 88, 22);

  // 내부 천장 LED 조명 바
  ctx.fillStyle = '#f5f2dc';
  ctx.fillRect(10, 8, 26, 3);
  ctx.fillRect(58, 8, 26, 3);

  // 개찰구/안내판 실루엣
  ctx.fillStyle = '#0f4c97';
  ctx.fillRect(28, 16, 40, 7);
  ctx.fillStyle = '#e8eef5';
  ctx.fillRect(34, 18, 28, 3);

  if (isEntrance) {
    // 자동 출입문 + 노란 바닥 유도선
    ctx.fillStyle = '#475566';
    ctx.fillRect(16, 26, 64, 34);
    ctx.fillStyle = '#d8b24c';
    ctx.fillRect(42, 54, 12, 6);
    // 개찰구 기둥
    ctx.fillStyle = '#cfd6de';
    for (let x = 24; x <= 68; x += 14) {
      ctx.fillRect(x, 42, 4, 16);
    }
  } else {
    // 대각선 에스컬레이터 실루엣
    ctx.fillStyle = '#495461';
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(14 + i * 5, 52 - i * 3, 18, 4);
    }
  }

  // 유리 반사광
  ctx.fillStyle = 'rgba(215, 238, 255, 0.25)';
  for (let i = -10; i < 96; i++) {
    ctx.fillRect(i, 64 - i, 6, 1);
    ctx.fillRect(i + 14, 64 - i, 2, 1);
  }

  // 알루미늄 커튼월 멀리온(프레임)
  ctx.fillStyle = '#2d3742';
  ctx.fillRect(0, 0, 96, 4);
  ctx.fillRect(0, 60, 96, 4);
  ctx.fillRect(0, 0, 4, 64);
  ctx.fillRect(92, 0, 4, 64);
  ctx.fillRect(31, 0, 3, 64);
  ctx.fillRect(62, 0, 3, 64);
  ctx.fillRect(0, 26, 96, 3);

  return makePixelTexture(c);
}

/** 역사 징크 메탈 외벽 패널 */
export function createZincWallTexture(repeatX = 3, repeatY = 1) {
  const { c, ctx } = createCanvas(32, 64);
  for (let x = 0; x < 32; x++) {
    const m = x % 8;
    ctx.fillStyle = m === 0 ? '#505a66' : m === 1 ? '#707c8a' : '#626d7a';
    ctx.fillRect(x, 0, 1, 64);
  }
  ctx.fillStyle = 'rgba(20, 26, 34, 0.28)';
  ctx.fillRect(0, 31, 32, 1);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 24H 대학가 편의점 간판 (삼색 띠 + 24H 편의점) */
export function createConvenienceSignTexture() {
  const { c, ctx } = createCanvas(192, 52);
  ctx.fillStyle = '#f5f6f2';
  ctx.fillRect(0, 0, 192, 52);

  // 한국 편의점 감성 상/하단 컬러 띠 (보라 + 연두 + 하늘)
  ctx.fillStyle = '#5e3c99';
  ctx.fillRect(0, 0, 192, 9);
  ctx.fillStyle = '#7ec845';
  ctx.fillRect(0, 42, 192, 10);

  // 테두리
  ctx.fillStyle = '#1f2630';
  ctx.fillRect(0, 0, 192, 2);
  ctx.fillRect(0, 50, 192, 2);
  ctx.fillRect(0, 0, 2, 52);
  ctx.fillRect(190, 0, 2, 52);

  // 24H 배지
  ctx.fillStyle = '#5e3c99';
  ctx.fillRect(10, 13, 44, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('24H', 32, 26);

  // 편의점 텍스트
  ctx.fillStyle = '#293040';
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.fillText('망월 편의점', 62, 26);

  return makePixelTexture(c);
}

/** 2층 망월사 스터디카페 간판 */
export function createStudyCafeSignTexture() {
  const { c, ctx } = createCanvas(192, 40);
  ctx.fillStyle = '#2b3e4f';
  ctx.fillRect(0, 0, 192, 40);
  ctx.fillStyle = '#e8c468';
  ctx.fillRect(0, 0, 192, 3);
  ctx.fillRect(0, 37, 192, 3);
  ctx.fillStyle = '#f7f4eb';
  ctx.font = 'bold 16px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2F  망월 스터디카페', 96, 21);
  return makePixelTexture(c);
}

/** 편의점 쇼윈도 (음료 냉장고 + 진열대 + 따뜻한 실내광) */
export function createConvenienceWindowTexture(isDoor = false) {
  const { c, ctx } = createCanvas(64, 64);
  ctx.fillStyle = '#e8e2cc';
  ctx.fillRect(0, 0, 64, 64);
  // 상단 밝은 형광등
  ctx.fillStyle = '#fff9df';
  ctx.fillRect(4, 4, 56, 12);

  // 상품 진열대 3단 (알록달록 과자/음료)
  const itemCols = ['#e0584c', '#4c9ce0', '#f2c94c', '#5bb86a', '#9c6ade', '#f2994a'];
  for (let sy of [22, 37, 52]) {
    ctx.fillStyle = '#8f8776';
    ctx.fillRect(4, sy, 56, 3);
    for (let x = 6; x < 56; x += 6) {
      ctx.fillStyle = itemCols[(x + sy) % itemCols.length];
      ctx.fillRect(x, sy - 9, 4, 9);
    }
  }
  // 유리 반사
  ctx.fillStyle = 'rgba(220, 245, 255, 0.28)';
  for (let i = -12; i < 64; i++) {
    ctx.fillRect(i, 64 - i, 5, 1);
  }
  // 프레임
  ctx.fillStyle = '#333b44';
  ctx.fillRect(0, 0, 64, 4);
  ctx.fillRect(0, 60, 64, 4);
  ctx.fillRect(0, 0, 4, 64);
  ctx.fillRect(60, 0, 4, 64);
  if (isDoor) {
    ctx.fillRect(30, 0, 4, 64);
    ctx.fillStyle = '#7ec845';
    ctx.fillRect(4, 34, 56, 3); // 자동문 안전 띠
  }
  return makePixelTexture(c);
}

/** 호원 분식집 간판 */
export function createBunsikSignTexture() {
  const { c, ctx } = createCanvas(192, 52);
  ctx.fillStyle = '#f5ede0';
  ctx.fillRect(0, 0, 192, 52);
  ctx.fillStyle = '#d44835';
  ctx.fillRect(0, 0, 192, 10);
  ctx.fillRect(0, 44, 192, 8);
  ctx.fillStyle = '#1f2329';
  ctx.fillRect(0, 0, 192, 2);
  ctx.fillRect(0, 50, 192, 2);

  // 빨간 동그라미 마크
  ctx.fillStyle = '#d44835';
  ctx.beginPath();
  ctx.arc(26, 27, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5d6';
  ctx.font = 'bold 13px "Malgun Gothic", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('맛', 26, 28);

  ctx.fillStyle = '#2c221e';
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.fillText('호원 떡볶이·김밥', 46, 27);
  return makePixelTexture(c);
}

/** 2층 대학가 복사·프린트 간판 */
export function createCopyShopSignTexture() {
  const { c, ctx } = createCanvas(192, 40);
  ctx.fillStyle = '#2c66a8';
  ctx.fillRect(0, 0, 192, 40);
  ctx.fillStyle = '#f5cf47';
  ctx.fillRect(0, 34, 192, 6);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2F  신한 복사·제본·프린트', 96, 18);
  return makePixelTexture(c);
}

/** 분식집 쇼윈도 (따뜻한 주황 실내 + 메뉴판 + 김 모락모락 느낌) */
export function createBunsikWindowTexture() {
  const { c, ctx } = createCanvas(64, 64);
  ctx.fillStyle = '#f2c97d';
  ctx.fillRect(0, 0, 64, 64);
  // 벽면 노란 메뉴판들
  ctx.fillStyle = '#fff5d6';
  ctx.fillRect(8, 8, 14, 16);
  ctx.fillRect(25, 8, 14, 16);
  ctx.fillRect(42, 8, 14, 16);
  ctx.fillStyle = '#c94332';
  ctx.fillRect(10, 11, 10, 2);
  ctx.fillRect(27, 11, 10, 2);
  ctx.fillRect(44, 11, 10, 2);
  // 조리대 카운터
  ctx.fillStyle = '#9c6844';
  ctx.fillRect(4, 38, 56, 22);
  ctx.fillStyle = '#d94d38';
  ctx.fillRect(10, 32, 16, 6); // 떡볶이 철판
  ctx.fillStyle = '#d8dee6';
  ctx.fillRect(34, 31, 18, 7); // 어묵통
  // 프레임
  ctx.fillStyle = '#4a3326';
  ctx.fillRect(0, 0, 64, 4);
  ctx.fillRect(0, 60, 64, 4);
  ctx.fillRect(0, 0, 4, 64);
  ctx.fillRect(60, 0, 4, 64);
  ctx.fillRect(31, 0, 2, 64);
  return makePixelTexture(c);
}

/** 신한대학교 정문 현판 */
export function createShinhanGateTexture() {
  const { c, ctx } = createCanvas(160, 48);
  ctx.fillStyle = '#183668';
  ctx.fillRect(0, 0, 160, 48);
  ctx.fillStyle = '#d9b55c';
  ctx.fillRect(3, 3, 154, 42);
  ctx.fillStyle = '#183668';
  ctx.fillRect(5, 5, 150, 38);

  ctx.fillStyle = '#f8f4e6';
  ctx.font = 'bold 20px "Malgun Gothic", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('신한대학교', 80, 20);
  ctx.fillStyle = '#ebd07e';
  ctx.font = 'bold 9px "Arial", sans-serif';
  ctx.fillText('SHINHAN UNIVERSITY', 80, 36);
  return makePixelTexture(c);
}

/** 버스 정류장 노선 안내판 */
export function createBusShelterSignTexture() {
  const { c, ctx } = createCanvas(128, 36);
  ctx.fillStyle = '#1f5ea8';
  ctx.fillRect(0, 0, 128, 36);
  ctx.fillStyle = '#6ec264';
  ctx.fillRect(0, 28, 128, 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px "Malgun Gothic", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('망월사역 · 신한대', 64, 15);
  return makePixelTexture(c);
}

/** 경기옛길(경흥길) 안내판 */
export function createTrailBoardTexture() {
  const { c, ctx } = createCanvas(80, 64);
  ctx.fillStyle = '#efe6d5';
  ctx.fillRect(0, 0, 80, 64);
  ctx.fillStyle = '#4c7548';
  ctx.fillRect(0, 0, 80, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 9px "Malgun Gothic", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('경기옛길 경흥길', 40, 10);
  // 미니 지도 선
  ctx.strokeStyle = '#c94a3c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 50);
  ctx.lineTo(36, 32);
  ctx.lineTo(66, 24);
  ctx.stroke();
  ctx.fillStyle = '#2d4b73';
  ctx.fillRect(10, 48, 6, 6);
  ctx.fillStyle = '#6c8c54';
  ctx.fillRect(46, 38, 22, 16);
  return makePixelTexture(c);
}

/** 적벽돌 외벽 */
export function createBrickWallTexture(repeatX = 3, repeatY = 2) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#b97257';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#9c5b43';
  for (let y = 0; y < 32; y += 4) {
    ctx.fillRect(0, y, 32, 1);
    const offset = (y % 8 === 0) ? 0 : 4;
    for (let x = offset; x < 32; x += 8) {
      ctx.fillRect(x, y, 1, 4);
    }
  }
  ctx.fillStyle = '#c88367';
  ctx.fillRect(2, 5, 5, 2);
  ctx.fillRect(18, 17, 5, 2);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 크림 타일 외벽 */
export function createCreamTileWallTexture(repeatX = 3, repeatY = 2) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#eae4d7';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#d6cfc0';
  for (let y = 0; y < 32; y += 8) ctx.fillRect(0, y, 32, 1);
  for (let x = 0; x < 32; x += 16) ctx.fillRect(x, 0, 1, 32);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 한국형 초록색 우레탄 방수 옥상 */
export function createGreenRoofTexture(repeatX = 2, repeatY = 2) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#4f946a';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#44825c';
  for (let i = 0; i < 32; i += 8) {
    ctx.fillRect(i, 0, 1, 32);
    ctx.fillRect(0, i, 32, 1);
  }
  ctx.fillStyle = '#5da479';
  ctx.fillRect(4, 6, 8, 5);
  ctx.fillRect(19, 18, 7, 6);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 2층 창문 */
export function createUpperWindowTexture() {
  const { c, ctx } = createCanvas(48, 32);
  ctx.fillStyle = '#44586c';
  ctx.fillRect(0, 0, 48, 32);
  for (let y = 4; y < 28; y += 3) {
    ctx.fillStyle = y < 15 ? '#6d859c' : '#384959';
    ctx.fillRect(3, y, 42, 2);
  }
  ctx.fillStyle = 'rgba(220, 240, 255, 0.25)';
  ctx.fillRect(6, 5, 10, 20);
  ctx.fillStyle = '#29323b';
  ctx.fillRect(0, 0, 48, 3);
  ctx.fillRect(0, 29, 48, 3);
  ctx.fillRect(0, 0, 3, 32);
  ctx.fillRect(45, 0, 3, 32);
  ctx.fillRect(23, 0, 2, 32);
  return makePixelTexture(c);
}

/** 보도블록 타일 */
export function createSidewalkTexture(repeatX = 10, repeatY = 10) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#c6c2ce';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#ccc8d4';
  ctx.fillRect(1, 1, 14, 14);
  ctx.fillStyle = '#bfbbc8';
  ctx.fillRect(17, 1, 14, 14);
  ctx.fillStyle = '#c1bdc9';
  ctx.fillRect(1, 17, 14, 14);
  ctx.fillStyle = '#cbc7d3';
  ctx.fillRect(17, 17, 14, 14);
  ctx.fillStyle = '#9c98a6';
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 16, 32, 1);
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(16, 0, 1, 32);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 노란 점자블록 (한국 보도블록 핵심 디테일!) */
export function createTactileTexture(repeatX = 20, repeatY = 1) {
  const { c, ctx } = createCanvas(16, 16);
  ctx.fillStyle = '#e8c43a';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = '#c7a424';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillStyle = '#f7df74';
  for (let y = 3; y <= 13; y += 4) {
    ctx.fillRect(2, y, 12, 2);
  }
  return makePixelTexture(c, repeatX, repeatY);
}

/** 아스팔트 도로 */
export function createAsphaltTexture(repeatX = 12, repeatY = 4) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#4b4f57';
  ctx.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const h = (x * 37 + y * 91 + x * y * 13) % 29;
      if (h === 0) {
        ctx.fillStyle = '#5a5f68';
        ctx.fillRect(x, y, 1, 1);
      } else if (h === 1) {
        ctx.fillStyle = '#3f434a';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return makePixelTexture(c, repeatX, repeatY);
}

/** 철도 자갈 + 침목 + 레일 */
export function createRailTrackTexture(repeatX = 18, repeatY = 1) {
  const { c, ctx } = createCanvas(32, 32);
  // 자갈 노반
  ctx.fillStyle = '#75716c';
  ctx.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 32; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      const h = (x * 13 + y * 29) % 7;
      ctx.fillStyle = h === 0 ? '#8c8781' : h === 1 ? '#5e5a55' : '#75716c';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  // 침목 (세로 방향)
  ctx.fillStyle = '#4f433b';
  for (let x = 2; x < 32; x += 8) {
    ctx.fillRect(x, 4, 4, 24);
  }
  // 레일 2줄 (가로 방향)
  ctx.fillStyle = '#c5ccd4';
  ctx.fillRect(0, 8, 32, 2);
  ctx.fillRect(0, 22, 32, 2);
  ctx.fillStyle = '#3a4048';
  ctx.fillRect(0, 10, 32, 1);
  ctx.fillRect(0, 24, 32, 1);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 봄 잔디 */
export function createGrassTexture(repeatX = 14, repeatY = 14) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#8bc23c';
  ctx.fillRect(0, 0, 32, 32);
  const patches = [
    [3, 4, '#a2d24e'], [14, 9, '#79ae2f'], [22, 18, '#a6d652'],
    [7, 25, '#76ab2d'], [27, 6, '#a2d24e'], [11, 20, '#9fcf4b'],
    [19, 27, '#79ae2f'], [2, 15, '#79ae2f'], [26, 25, '#a2d24e'],
  ];
  for (const [x, y, col] of patches) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = '#f2eea2';
  ctx.fillRect(9, 12, 1, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(24, 14, 1, 1);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 에어컨 실외기 정면 팬 그릴 */
export function createACFrontTexture() {
  const { c, ctx } = createCanvas(32, 24);
  ctx.fillStyle = '#d8d6ce';
  ctx.fillRect(0, 0, 32, 24);
  ctx.fillStyle = '#b4b2a8';
  ctx.fillRect(0, 0, 32, 2);
  ctx.fillRect(0, 22, 32, 2);
  ctx.fillStyle = '#3b4248';
  ctx.beginPath();
  ctx.arc(11, 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#626a72';
  for (let y = 6; y <= 18; y += 3) ctx.fillRect(4, y, 14, 1);
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(22, 6, 7, 3);
  ctx.fillRect(22, 12, 7, 6);
  return makePixelTexture(c);
}
