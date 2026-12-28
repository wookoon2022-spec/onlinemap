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

/** 1층 파란 골함석(코러게이트 메탈) 벽면 */
export function createCorrugatedTexture(repeatX = 4, repeatY = 1) {
  const { c, ctx } = createCanvas(32, 64);
  for (let x = 0; x < 32; x++) {
    const m = x % 4;
    if (m === 0) ctx.fillStyle = '#2d4560';
    else if (m === 1) ctx.fillStyle = '#3d5c7e';
    else if (m === 2) ctx.fillStyle = '#4a6d93';
    else ctx.fillStyle = '#365271';
    ctx.fillRect(x, 0, 1, 64);
  }
  // 미세한 가로 리벳/이음새 라인
  ctx.fillStyle = 'rgba(20, 30, 45, 0.25)';
  ctx.fillRect(0, 31, 32, 1);
  ctx.fillRect(0, 62, 32, 2);
  // 상단 그림자 그라데이션(처마 아래)
  ctx.fillStyle = 'rgba(15, 22, 34, 0.22)';
  ctx.fillRect(0, 0, 32, 6);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 2층 크림색 가로 패널 외벽 */
export function createUpperWallTexture(repeatX = 3, repeatY = 1) {
  const { c, ctx } = createCanvas(64, 64);
  ctx.fillStyle = '#ece6d9';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    ctx.fillStyle = '#dad2c2';
    ctx.fillRect(0, y + 7, 64, 1);
    ctx.fillStyle = '#f5f1e6';
    ctx.fillRect(0, y, 64, 1);
  }
  // 세로 패널 경계
  ctx.fillStyle = '#cfc7b6';
  ctx.fillRect(31, 0, 1, 64);
  return makePixelTexture(c, repeatX, repeatY);
}

/** 정면 대형 JUNK 간판 */
export function createFrontSignTexture() {
  const { c, ctx } = createCanvas(256, 72);

  // 배경: 위 흰색, 오른쪽 노란 박스, 아래 남색 띠
  ctx.fillStyle = '#f2f0e8';
  ctx.fillRect(0, 0, 172, 50);

  ctx.fillStyle = '#f2c744';
  ctx.fillRect(172, 0, 84, 50);

  ctx.fillStyle = '#2b476b';
  ctx.fillRect(0, 50, 256, 22);

  // 테두리/구분선
  ctx.fillStyle = '#1f2d3d';
  ctx.fillRect(0, 0, 256, 3);
  ctx.fillRect(0, 49, 256, 2);
  ctx.fillRect(171, 0, 2, 50);
  ctx.fillRect(0, 69, 256, 3);
  ctx.fillRect(0, 0, 3, 72);
  ctx.fillRect(253, 0, 3, 72);

  // 굵은 JUNK 타이포
  ctx.fillStyle = '#223b5c';
  ctx.font = '900 38px "Arial Black", "Impact", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('JUNK', 16, 28);

  // 노란 박스 텍스트
  ctx.fillStyle = '#1d2b3a';
  ctx.font = 'bold 14px "Meiryo", "Noto Sans JP", sans-serif';
  ctx.fillText('ジャンク', 184, 18);
  ctx.font = 'bold 10px "Meiryo", "Noto Sans JP", sans-serif';
  ctx.fillText('電化製品・ホビー', 176, 36);

  // 하단 남색 띠 텍스트
  ctx.fillStyle = '#f4f6f8';
  ctx.font = 'bold 12px "Meiryo", "Noto Sans JP", sans-serif';
  ctx.fillText('ジャンク・電化製品・ホビー   ゲーム/PC', 14, 61);

  return makePixelTexture(c);
}

/** 우측면 대형 JUNK 간판 */
export function createSideSignTexture() {
  const { c, ctx } = createCanvas(192, 72);

  ctx.fillStyle = '#2a4668';
  ctx.fillRect(0, 0, 192, 72);

  // 상단 노란 포인트 띠
  ctx.fillStyle = '#f2c744';
  ctx.fillRect(0, 0, 192, 8);
  ctx.fillRect(0, 64, 192, 8);

  // 테두리
  ctx.fillStyle = '#1b2836';
  ctx.fillRect(0, 0, 192, 2);
  ctx.fillRect(0, 70, 192, 2);
  ctx.fillRect(0, 0, 2, 72);
  ctx.fillRect(190, 0, 2, 72);

  // 굵은 흰색 JUNK
  ctx.fillStyle = '#f4f2ea';
  ctx.font = '900 36px "Arial Black", "Impact", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('JUNK', 16, 33);

  ctx.fillStyle = '#f4d464';
  ctx.font = 'bold 11px "Meiryo", "Noto Sans JP", sans-serif';
  ctx.fillText('買います・売ります', 18, 54);

  return makePixelTexture(c);
}

/** 쇼윈도 / 유리문 내부 진열대 텍스처 */
export function createShopWindowTexture(isDoor = false) {
  const { c, ctx } = createCanvas(64, 64);

  // 따뜻한 실내 배경
  ctx.fillStyle = '#5e564a';
  ctx.fillRect(0, 0, 64, 64);

  // 상단 형광등 빛 번짐
  ctx.fillStyle = '#7e7462';
  ctx.fillRect(4, 4, 56, 16);

  // 내부 선반 3단
  for (let sy of [20, 36, 52]) {
    ctx.fillStyle = '#3f3830';
    ctx.fillRect(4, sy, 56, 3);
    // 선반 위 물건들(박스, 모니터, 콘솔)
    const colors = ['#c8b99a', '#6d8aa6', '#c26c53', '#d9c46a', '#8aa37c', '#b5bcc4'];
    for (let x = 6; x < 54; x += 9) {
      const h = 6 + ((x * 7 + sy) % 7);
      const w = 6 + ((x + sy) % 3);
      ctx.fillStyle = colors[(x + sy) % colors.length];
      ctx.fillRect(x, sy - h, w, h);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x, sy - h, w, 1);
    }
  }

  // 유리 대각선 반사광
  ctx.fillStyle = 'rgba(210, 232, 245, 0.22)';
  for (let i = -16; i < 64; i++) {
    ctx.fillRect(i, 64 - i, 5, 1);
    ctx.fillRect(i + 10, 64 - i, 2, 1);
  }

  // 알루미늄 새시 프레임
  ctx.fillStyle = '#333b42';
  ctx.fillRect(0, 0, 64, 4);
  ctx.fillRect(0, 60, 64, 4);
  ctx.fillRect(0, 0, 4, 64);
  ctx.fillRect(60, 0, 4, 64);
  if (isDoor) {
    ctx.fillRect(30, 0, 4, 64); // 슬라이딩 중앙 프레임
    ctx.fillStyle = '#d4dce2';
    ctx.fillRect(27, 28, 2, 10); // 손잡이
    ctx.fillRect(35, 28, 2, 10);
  } else {
    ctx.fillRect(31, 0, 2, 64);
    ctx.fillRect(0, 32, 64, 2);
  }

  return makePixelTexture(c);
}

/** 2층 창문 텍스처 */
export function createUpperWindowTexture() {
  const { c, ctx } = createCanvas(48, 32);
  ctx.fillStyle = '#475769';
  ctx.fillRect(0, 0, 48, 32);
  // 실내 블라인드 느낌
  for (let y = 4; y < 28; y += 3) {
    ctx.fillStyle = y < 16 ? '#6a7c8f' : '#3a4857';
    ctx.fillRect(3, y, 42, 2);
  }
  // 유리 반사
  ctx.fillStyle = 'rgba(220, 240, 255, 0.25)';
  ctx.fillRect(6, 5, 10, 20);
  // 프레임
  ctx.fillStyle = '#2b323b';
  ctx.fillRect(0, 0, 48, 3);
  ctx.fillRect(0, 29, 48, 3);
  ctx.fillRect(0, 0, 3, 32);
  ctx.fillRect(45, 0, 3, 32);
  ctx.fillRect(23, 0, 2, 32);
  return makePixelTexture(c);
}

/** 보도블록 타일 (라벤더-그레이 톤) */
export function createSidewalkTexture(repeatX = 6, repeatY = 6) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#c5c1ce';
  ctx.fillRect(0, 0, 32, 32);

  // 2x2 사각 블록 명암 변화
  ctx.fillStyle = '#cbc8d4';
  ctx.fillRect(1, 1, 14, 14);
  ctx.fillStyle = '#bebac8';
  ctx.fillRect(17, 1, 14, 14);
  ctx.fillStyle = '#c0bcc9';
  ctx.fillRect(1, 17, 14, 14);
  ctx.fillStyle = '#cac6d3';
  ctx.fillRect(17, 17, 14, 14);

  // 줄눈
  ctx.fillStyle = '#9b97a6';
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 16, 32, 1);
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(16, 0, 1, 32);

  return makePixelTexture(c, repeatX, repeatY);
}

/** 아스팔트 도로 텍스처 */
export function createAsphaltTexture(repeatX = 8, repeatY = 4) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#4e5259';
  ctx.fillRect(0, 0, 32, 32);

  // 결정적(deterministic) 픽셀 자갈 노이즈
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const h = (x * 37 + y * 91 + x * y * 13) % 29;
      if (h === 0) {
        ctx.fillStyle = '#5c616a';
        ctx.fillRect(x, y, 1, 1);
      } else if (h === 1) {
        ctx.fillStyle = '#42464c';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return makePixelTexture(c, repeatX, repeatY);
}

/** 봄 잔디 텍스처 */
export function createGrassTexture(repeatX = 8, repeatY = 8) {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#8bc23c';
  ctx.fillRect(0, 0, 32, 32);

  // 밝은 잔디 패치 & 어두운 잔디 결
  const patches = [
    [3, 4, '#a2d24e'], [4, 4, '#a2d24e'], [14, 9, '#79ae2f'], [15, 9, '#79ae2f'],
    [22, 18, '#a6d652'], [23, 19, '#a6d652'], [7, 25, '#76ab2d'], [27, 6, '#a2d24e'],
    [11, 20, '#9fcf4b'], [19, 27, '#79ae2f'], [2, 15, '#79ae2f'], [26, 25, '#a2d24e']
  ];
  for (const [x, y, col] of patches) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 2, 2);
  }
  // 작은 들꽃 점
  ctx.fillStyle = '#f2eea2';
  ctx.fillRect(9, 12, 1, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(24, 14, 1, 1);

  return makePixelTexture(c, repeatX, repeatY);
}

/** 옥상 방수 콘크리트 텍스처 */
export function createRoofTexture() {
  const { c, ctx } = createCanvas(64, 64);
  ctx.fillStyle = '#b9bcc2';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#aeb1b8';
  for (let i = 0; i < 64; i += 16) {
    ctx.fillRect(i, 0, 1, 64);
    ctx.fillRect(0, i, 64, 1);
  }
  // 미세한 얼룩
  ctx.fillStyle = '#a4a8b0';
  ctx.fillRect(10, 12, 12, 8);
  ctx.fillRect(38, 36, 14, 10);
  return makePixelTexture(c, 2, 2);
}

/** 노보리 깃발 (ジャンク / 買取) */
export function createNoboriTexture(text, bg, fg, accent) {
  const { c, ctx } = createCanvas(32, 96);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 32, 96);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 32, 8);
  ctx.fillRect(0, 88, 32, 8);
  ctx.fillStyle = '#222';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 30, 94);

  ctx.fillStyle = fg;
  ctx.font = 'bold 16px "Meiryo", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...text];
  const step = 68 / Math.max(chars.length, 1);
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, 16, 18 + step * idx + step * 0.45);
  });
  return makePixelTexture(c);
}

/** 소형 세로 간판 (JUNK SHOP / 돌출 간판) */
export function createVerticalSignTexture(topLabel = 'JUNK', bottomLabel = 'SHOP') {
  const { c, ctx } = createCanvas(40, 80);
  ctx.fillStyle = '#2a4668';
  ctx.fillRect(0, 0, 40, 80);
  ctx.fillStyle = '#f2c744';
  ctx.fillRect(3, 3, 34, 38);
  ctx.fillStyle = '#1f2d3d';
  ctx.font = '900 11px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topLabel, 20, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(bottomLabel, 20, 58);
  return makePixelTexture(c);
}

/** 에어컨 실외기 정면 팬 그릴 텍스처 */
export function createACFrontTexture() {
  const { c, ctx } = createCanvas(32, 24);
  ctx.fillStyle = '#d8d6ce';
  ctx.fillRect(0, 0, 32, 24);
  ctx.fillStyle = '#b4b2a8';
  ctx.fillRect(0, 0, 32, 2);
  ctx.fillRect(0, 22, 32, 2);
  // 팬 원형 그릴
  ctx.fillStyle = '#3b4248';
  ctx.beginPath();
  ctx.arc(11, 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#626a72';
  for (let y = 6; y <= 18; y += 3) {
    ctx.fillRect(4, y, 14, 1);
  }
  // 오른쪽 라벨
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(22, 6, 7, 3);
  ctx.fillRect(22, 12, 7, 6);
  return makePixelTexture(c);
}
