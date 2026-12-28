import * as THREE from 'three';

function makePixelTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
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

/** 한국형 초록색 우레탄 방수 옥상 텍스처 */
export function createGreenRoofTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#4e9168';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#45845d';
  for (let i = 0; i < 32; i += 8) {
    ctx.fillRect(i, 0, 1, 32);
    ctx.fillRect(0, i, 32, 1);
  }
  ctx.fillStyle = '#5da177';
  ctx.fillRect(4, 5, 6, 4);
  ctx.fillRect(18, 19, 7, 5);
  return makePixelTexture(c, 0.25, 0.25);
}

/** 콘크리트 회색 옥상 (아파트/공공/역사) */
export function createConcreteRoofTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#c2c5cc';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#b2b6be';
  for (let i = 0; i < 32; i += 8) {
    ctx.fillRect(i, 0, 1, 32);
    ctx.fillRect(0, i, 32, 1);
  }
  return makePixelTexture(c, 0.22, 0.22);
}

/** 아파트 외벽 (밝은 아이보리/베이지 + 베란다 창문 격자) */
export function createApartmentWallTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#ebe6dc';
  ctx.fillRect(0, 0, 32, 32);

  // 층 구분 띠 (2층 단위)
  ctx.fillStyle = '#d6cfc2';
  ctx.fillRect(0, 0, 32, 2);
  ctx.fillRect(0, 16, 32, 2);

  // 베란다 창문 (어두운 유리 + 하이라이트)
  for (const wy of [4, 20]) {
    for (const wx of [3, 18]) {
      ctx.fillStyle = '#485b6e';
      ctx.fillRect(wx, wy, 11, 8);
      ctx.fillStyle = '#6c8499';
      ctx.fillRect(wx + 1, wy + 1, 4, 5);
      // 난간
      ctx.fillStyle = '#b5b8bf';
      ctx.fillRect(wx, wy + 7, 11, 2);
    }
  }
  return makePixelTexture(c, 0.28, 0.35);
}

/** 상가 건물 외벽 (크림/회색 + 1~2층 창문 & 컬러 간판 띠 느낌) */
export function createCommercialWallTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#dfd9ce';
  ctx.fillRect(0, 0, 32, 32);

  // 상단 컬러 간판 띠 (한국 상가 감성)
  ctx.fillStyle = '#335c85';
  ctx.fillRect(0, 0, 32, 4);
  ctx.fillStyle = '#f2c744';
  ctx.fillRect(4, 1, 8, 2);
  ctx.fillStyle = '#f4f4f0';
  ctx.fillRect(15, 1, 12, 2);

  // 창문들
  for (const wy of [7, 20]) {
    for (const wx of [3, 13, 23]) {
      ctx.fillStyle = '#3d4f63';
      ctx.fillRect(wx, wy, 7, 8);
      ctx.fillStyle = '#6885a0';
      ctx.fillRect(wx + 1, wy + 1, 3, 4);
    }
  }
  return makePixelTexture(c, 0.3, 0.35);
}

/** 다세대/빌라 적벽돌·주황벽돌 외벽 */
export function createBrickHouseWallTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#be7e62';
  ctx.fillRect(0, 0, 32, 32);

  // 벽돌 줄눈
  ctx.fillStyle = '#a4684e';
  for (let y = 0; y < 32; y += 4) {
    ctx.fillRect(0, y, 32, 1);
  }
  // 창문
  for (const wy of [5, 19]) {
    for (const wx of [4, 19]) {
      ctx.fillStyle = '#3a4654';
      ctx.fillRect(wx, wy, 9, 8);
      ctx.fillStyle = '#5e738a';
      ctx.fillRect(wx + 1, wy + 1, 3, 5);
      ctx.fillStyle = '#d9d4c8';
      ctx.fillRect(wx - 1, wy + 8, 11, 1);
    }
  }
  return makePixelTexture(c, 0.32, 0.38);
}

/** 공공기관/대학교(신한대) 외벽 */
export function createPublicWallTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#d8dee6';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#b9c3cf';
  ctx.fillRect(0, 14, 32, 2);
  ctx.fillRect(0, 30, 32, 2);
  for (const wy of [3, 19]) {
    ctx.fillStyle = '#476582';
    ctx.fillRect(3, wy, 26, 8);
    ctx.fillStyle = '#7395b5';
    ctx.fillRect(5, wy + 1, 8, 5);
    ctx.fillRect(17, wy + 1, 8, 5);
  }
  return makePixelTexture(c, 0.25, 0.32);
}

/** 지하철/전철 역사 외벽 (1호선 블루 포인트) */
export function createStationWallTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#e6ebf0';
  ctx.fillRect(0, 0, 32, 32);
  // 1호선 딥블루 띠 + 의정부경전철 오렌지 포인트
  ctx.fillStyle = '#1f4e99';
  ctx.fillRect(0, 2, 32, 6);
  ctx.fillStyle = '#f28b20';
  ctx.fillRect(0, 8, 32, 2);
  // 넓은 역사 유리창
  ctx.fillStyle = '#4a6988';
  ctx.fillRect(2, 13, 28, 15);
  ctx.fillStyle = '#7aa2c4';
  ctx.fillRect(4, 15, 10, 10);
  ctx.fillRect(18, 15, 10, 10);
  return makePixelTexture(c, 0.25, 0.4);
}

/** 중랑천 / 회룡천 도트 물결 텍스처 */
export function createWaterTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#5aa8d6';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#75bfe8';
  ctx.fillRect(3, 5, 8, 2);
  ctx.fillRect(18, 13, 10, 2);
  ctx.fillRect(6, 23, 9, 2);
  ctx.fillStyle = '#4a94c2';
  ctx.fillRect(14, 7, 7, 2);
  ctx.fillRect(2, 17, 8, 2);
  ctx.fillRect(20, 27, 8, 2);
  return makePixelTexture(c, 0.25, 0.25);
}

/** 도시 기본 지반 (연한 라벤더-그레이 보도블록/도시 바닥) */
export function createCityGroundTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#cbc9d1';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#c1bfc8';
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 16, 32, 1);
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(16, 0, 1, 32);
  return makePixelTexture(c, 85, 140);
}

/** 공원 / 녹지 도트 잔디 */
export function createParkGrassTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#89bf43';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#9fd156';
  ctx.fillRect(4, 5, 3, 2);
  ctx.fillRect(20, 14, 3, 2);
  ctx.fillRect(10, 25, 3, 2);
  ctx.fillStyle = '#76ab34';
  ctx.fillRect(15, 7, 3, 2);
  ctx.fillRect(5, 18, 3, 2);
  ctx.fillRect(25, 26, 3, 2);
  return makePixelTexture(c, 0.18, 0.18);
}

/** 아스팔트 도로 */
export function createRoadTexture() {
  const { c, ctx } = createCanvas(32, 32);
  ctx.fillStyle = '#4c5159';
  ctx.fillRect(0, 0, 32, 32);
  for (let y = 0; y < 32; y += 2) {
    for (let x = 0; x < 32; x += 2) {
      const h = (x * 19 + y * 43) % 17;
      if (h === 0) {
        ctx.fillStyle = '#5a6069';
        ctx.fillRect(x, y, 1, 1);
      } else if (h === 1) {
        ctx.fillStyle = '#3f434a';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return makePixelTexture(c, 0.25, 0.25);
}
