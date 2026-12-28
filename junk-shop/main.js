import * as THREE from 'three';
import {
  createCorrugatedTexture,
  createUpperWallTexture,
  createFrontSignTexture,
  createSideSignTexture,
  createShopWindowTexture,
  createUpperWindowTexture,
  createSidewalkTexture,
  createAsphaltTexture,
  createGrassTexture,
  createRoofTexture,
  createNoboriTexture,
  createVerticalSignTexture,
  createACFrontTexture,
} from './textures.js';

// =========================================================
// 1. 기본 씬 / 렌더러 / 2:1 아이소메트릭 카메라
// =========================================================
const app = document.getElementById('app');

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap; // 선명한 도트 느낌 그림자
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#8bc23c');

// 2:1 아이소메트릭 직교 카메라
let frustumSize = 11.5;
const aspect = window.innerWidth / window.innerHeight;
const camera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  120
);

// 정통 2:1 픽셀아트 앙각 30도, 기본 방위각 45도
const camState = {
  targetAzimuth: Math.PI / 4,
  azimuth: Math.PI / 4,
  elevation: Math.PI / 6, // 30 deg -> 2:1 iso
  distance: 32,
  lookAt: new THREE.Vector3(0.3, 1.35, 0.7),
};

function updateCameraTransform() {
  const horiz = Math.cos(camState.elevation) * camState.distance;
  const y = Math.sin(camState.elevation) * camState.distance;
  camera.position.set(
    camState.lookAt.x + Math.sin(camState.azimuth) * horiz,
    camState.lookAt.y + y,
    camState.lookAt.z + Math.cos(camState.azimuth) * horiz
  );
  camera.lookAt(camState.lookAt);
}
updateCameraTransform();

// =========================================================
// 2. 조명 (낮 / 석양 / 밤 프리셋 + 실내 발광 연동)
// =========================================================
const hemiLight = new THREE.HemisphereLight('#ffffff', '#94a68e', 1.15);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fffaf0', 1.35);
sunLight.position.set(5, 22, 16); // 정면(+Z)이 밝고 우측면(+X)은 부드럽게 입체음영이 지는 낮 주광
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 50;
const sBound = 14;
sunLight.shadow.camera.left = -sBound;
sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound;
sunLight.shadow.camera.bottom = -sBound;
sunLight.shadow.bias = -0.0015;
scene.add(sunLight);

// 실내 발광 포인트 라이트 (밤/석양에 켜짐)
const shopGlowLight = new THREE.PointLight('#ffcf75', 0.6, 8);
shopGlowLight.position.set(0.3, 1.5, 2.8);
scene.add(shopGlowLight);

const windowMaterials = []; // 밤에 emissive 강도 조절

// =========================================================
// 3. 헬퍼 함수 (박스/소품 생성)
// =========================================================
function addBox(parent, w, h, d, mat, x, y, z, cast = true, receive = true) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

function flatMat(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, ...opts });
}

// =========================================================
// 4. 지반 (보도블록, 아스팔트 도로, 차선, 잔디밭)
// =========================================================
const envGroup = new THREE.Group();
scene.add(envGroup);

// 넓은 잔디 바탕
const grassMat = new THREE.MeshLambertMaterial({ map: createGrassTexture(18, 18) });
const grassGround = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), grassMat);
grassGround.rotation.x = -Math.PI / 2;
grassGround.position.set(2, 0, 0);
grassGround.receiveShadow = true;
envGroup.add(grassGround);

// 보도블록 플랫폼 (건물 + 앞마당 + 측면 여유)
const sidewalkMat = new THREE.MeshLambertMaterial({ map: createSidewalkTexture(7, 5) });
const curbMat = flatMat('#9d9aa8');
addBox(envGroup, 13.5, 0.14, 7.6, sidewalkMat, -1.2, 0.07, 0.9, false, true);
// 보도 연석 (앞쪽 +Z, 우측 +X)
addBox(envGroup, 13.6, 0.16, 0.18, curbMat, -1.2, 0.08, 4.72, false, true);
addBox(envGroup, 0.18, 0.16, 7.72, curbMat, 5.56, 0.08, 0.9, false, true);

// 아스팔트 도로 (+Z 앞쪽)
const asphaltMat = new THREE.MeshLambertMaterial({ map: createAsphaltTexture(12, 4) });
const road = new THREE.Mesh(new THREE.PlaneGeometry(36, 7.5), asphaltMat);
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0.015, 8.55);
road.receiveShadow = true;
envGroup.add(road);

// 도로 흰색 점선 차선
const lineMat = flatMat('#e8ecf0');
for (let x = -14; x <= 14; x += 2.6) {
  const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.2), lineMat);
  dash.rotation.x = -Math.PI / 2;
  dash.position.set(x, 0.025, 8.55);
  dash.receiveShadow = true;
  envGroup.add(dash);
}

// 반대편 보도블록 (화면 하단 여백용)
addBox(envGroup, 36, 0.14, 3.0, sidewalkMat, 0, 0.07, 13.8, false, true);

// =========================================================
// 5. JUNK 샵 건물 본체 (스크린샷 정밀 재현)
// =========================================================
const shopGroup = new THREE.Group();
shopGroup.position.set(0, 0.14, -0.35);
scene.add(shopGroup);

const W = 6.2;   // 정면 폭 (X)
const D = 4.2;   // 측면 깊이 (Z)
const H1 = 2.35; // 1층 높이
const H2 = 1.55; // 2층 높이
const HP = 1.15; // 상단 간판 파라펫 높이

// 1층 파란 골함석 벽체
const corrugatedFront = new THREE.MeshLambertMaterial({ map: createCorrugatedTexture(5, 1) });
const corrugatedSide = new THREE.MeshLambertMaterial({ map: createCorrugatedTexture(3.5, 1) });
const darkTrimMat = flatMat('#2c3947');
const creamTrimMat = flatMat('#e6e0d2');

const floor1Mats = [
  corrugatedSide,  // +X (우측면)
  corrugatedSide,  // -X
  darkTrimMat,     // +Y
  darkTrimMat,     // -Y
  corrugatedFront, // +Z (정면)
  corrugatedFront, // -Z
];
addBox(shopGroup, W, H1, D, floor1Mats, 0, H1 / 2, 0);

// 1층 바닥 콘크리트 기초 띠
addBox(shopGroup, W + 0.08, 0.22, D + 0.08, flatMat('#7b8088'), 0, 0.11, 0);

// 1층-2층 경계 몰딩(수평 띠장)
addBox(shopGroup, W + 0.16, 0.16, D + 0.16, darkTrimMat, 0, H1 + 0.04, 0);

// 2층 크림색 가로 패널 외벽
const upperWallFront = new THREE.MeshLambertMaterial({ map: createUpperWallTexture(3, 1) });
const upperWallSide = new THREE.MeshLambertMaterial({ map: createUpperWallTexture(2, 1) });
const floor2Mats = [
  upperWallSide,
  upperWallSide,
  creamTrimMat,
  creamTrimMat,
  upperWallFront,
  upperWallFront,
];
addBox(shopGroup, W - 0.06, H2, D - 0.06, floor2Mats, 0, H1 + H2 / 2, 0);

// 2층 창문들 (+Z 정면 2개, +X 우측면 2개)
const upperWinMat = new THREE.MeshLambertMaterial({
  map: createUpperWindowTexture(),
  emissive: new THREE.Color('#ffda88'),
  emissiveIntensity: 0.08,
});
windowMaterials.push(upperWinMat);

// 정면 2층 창문
addBox(shopGroup, 1.35, 0.85, 0.1, upperWinMat, -1.6, H1 + 0.82, D / 2 - 0.01);
addBox(shopGroup, 1.35, 0.85, 0.1, upperWinMat, 0.4, H1 + 0.82, D / 2 - 0.01);
// 창틀 선반
addBox(shopGroup, 1.48, 0.08, 0.16, darkTrimMat, -1.6, H1 + 0.37, D / 2 + 0.02);
addBox(shopGroup, 1.48, 0.08, 0.16, darkTrimMat, 0.4, H1 + 0.37, D / 2 + 0.02);

// 우측면 2층 창문
addBox(shopGroup, 0.1, 0.85, 1.2, upperWinMat, W / 2 - 0.01, H1 + 0.82, -0.8);
addBox(shopGroup, 0.1, 0.85, 1.2, upperWinMat, W / 2 - 0.01, H1 + 0.82, 0.9);
addBox(shopGroup, 0.16, 0.08, 1.32, darkTrimMat, W / 2 + 0.02, H1 + 0.37, -0.8);
addBox(shopGroup, 0.16, 0.08, 1.32, darkTrimMat, W / 2 + 0.02, H1 + 0.37, 0.9);

// 상단 대형 JUNK 간판 파라펫
const parapetY = H1 + H2 + HP / 2;
const roofMat = new THREE.MeshLambertMaterial({ map: createRoofTexture() });
const frontSignMat = new THREE.MeshLambertMaterial({ map: createFrontSignTexture() });
const sideSignMat = new THREE.MeshLambertMaterial({ map: createSideSignTexture() });
const signBackMat = flatMat('#2a4566');

const parapetMats = [
  sideSignMat,  // +X (우측면 JUNK 남색 간판)
  signBackMat,  // -X
  roofMat,      // +Y (옥상)
  darkTrimMat,  // -Y
  frontSignMat, // +Z (정면 흰/노랑/남색 JUNK 간판)
  signBackMat,  // -Z
];
addBox(shopGroup, W + 0.14, HP, D + 0.14, parapetMats, 0, parapetY, 0);

// 옥상 테두리 난간 캡 + 설비(환기구/실외기 박스)
const roofTopY = H1 + H2 + HP;
const capMat = flatMat('#425468');
addBox(shopGroup, W + 0.24, 0.1, 0.16, capMat, 0, roofTopY + 0.05, D / 2 + 0.06);
addBox(shopGroup, W + 0.24, 0.1, 0.16, capMat, 0, roofTopY + 0.05, -D / 2 - 0.06);
addBox(shopGroup, 0.16, 0.1, D + 0.24, capMat, W / 2 + 0.06, roofTopY + 0.05, 0);
addBox(shopGroup, 0.16, 0.1, D + 0.24, capMat, -W / 2 - 0.06, roofTopY + 0.05, 0);

// 옥상 소형 설비 박스 & 환풍기
addBox(shopGroup, 1.1, 0.55, 0.9, flatMat('#c9ccd1'), -1.6, roofTopY + 0.275, -0.8);
addBox(shopGroup, 1.16, 0.08, 0.96, flatMat('#969ca6'), -1.6, roofTopY + 0.57, -0.8);
addBox(shopGroup, 0.5, 0.35, 0.5, flatMat('#aeb4bd'), 1.2, roofTopY + 0.175, -0.6);

// =========================================================
// 6. 1층 정면(+Z) 출입구, 경사 어닝(차양), 세로 간판
// =========================================================
const doorWinMat = new THREE.MeshLambertMaterial({
  map: createShopWindowTexture(true),
  emissive: new THREE.Color('#ffcf70'),
  emissiveIntensity: 0.22,
});
const shopWinMat = new THREE.MeshLambertMaterial({
  map: createShopWindowTexture(false),
  emissive: new THREE.Color('#ffcf70'),
  emissiveIntensity: 0.22,
});
windowMaterials.push(doorWinMat, shopWinMat);

// 정면 슬라이딩 유리문 (중앙)
addBox(shopGroup, 2.35, 1.85, 0.12, doorWinMat, 0.1, 0.95, D / 2 + 0.01);
// 정면 왼쪽 보조 쇼윈도
addBox(shopGroup, 1.25, 1.2, 0.1, shopWinMat, -2.05, 1.25, D / 2 + 0.01);

// 경사 어닝(차양) — 어두운 슬레이트 회색 + 줄무늬 느낌
const awningGroup = new THREE.Group();
awningGroup.position.set(0.1, 2.02, D / 2 + 0.42);
const awningMat = flatMat('#424a54');
const awningTop = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.12, 0.95), awningMat);
awningTop.rotation.x = 0.32;
awningTop.castShadow = true;
awningTop.receiveShadow = true;
awningGroup.add(awningTop);
// 어닝 앞부분 수직 프릴
addBox(awningGroup, 2.85, 0.18, 0.06, flatMat('#343b44'), 0, -0.22, 0.44);
shopGroup.add(awningGroup);

// 어닝 오른쪽 세로 소형 간판 ("JUNK SHOP")
const vSignSmall = new THREE.MeshLambertMaterial({ map: createVerticalSignTexture('JUNK', 'SHOP') });
addBox(shopGroup, 0.65, 1.15, 0.12, vSignSmall, 2.25, 1.15, D / 2 + 0.05);

// 2층 오른쪽 모서리 돌출 세로 간판
const vSignTall = new THREE.MeshLambertMaterial({ map: createVerticalSignTexture('PC', 'JUNK') });
addBox(shopGroup, 0.14, 1.35, 0.58, [vSignTall, vSignTall, darkTrimMat, darkTrimMat, darkTrimMat, darkTrimMat],
  2.42, H1 + 0.72, D / 2 + 0.34);
// 돌출 간판 브래킷
addBox(shopGroup, 0.1, 0.08, 0.32, darkTrimMat, 2.42, H1 + 1.15, D / 2 + 0.14);
addBox(shopGroup, 0.1, 0.08, 0.32, darkTrimMat, 2.42, H1 + 0.32, D / 2 + 0.14);

// =========================================================
// 7. 1층 우측면(+X) 쇼윈도 2칸 & 에어컨 실외기 2대 + 배관
// =========================================================
addBox(shopGroup, 0.12, 1.25, 1.35, shopWinMat, W / 2 + 0.01, 1.35, -0.85);
addBox(shopGroup, 0.12, 1.25, 1.35, shopWinMat, W / 2 + 0.01, 1.35, 0.85);

// 에어컨 실외기 생성 함수
const acFrontMat = new THREE.MeshLambertMaterial({ map: createACFrontTexture() });
const acBodyMat = flatMat('#d4d2ca');
const acMats = [acFrontMat, acBodyMat, acBodyMat, acBodyMat, acBodyMat, acBodyMat];

function addACUnit(zPos) {
  const g = new THREE.Group();
  g.position.set(W / 2 + 0.28, 0.34, zPos);
  addBox(g, 0.42, 0.58, 0.76, acMats, 0, 0, 0);
  // 받침 다리
  addBox(g, 0.44, 0.08, 0.12, flatMat('#4a4e54'), 0, -0.32, -0.26);
  addBox(g, 0.44, 0.08, 0.12, flatMat('#4a4e54'), 0, -0.32, 0.26);
  // 벽면 배관 파이프
  addBox(g, 0.08, 1.9, 0.08, flatMat('#c2c5ca'), -0.22, 0.85, -0.32);
  shopGroup.add(g);
}
addACUnit(1.55);
addACUnit(-1.45);

// =========================================================
// 8. 매장 앞 보도블록 소품 (플라스틱 상자, 매대, CRT 모니터, 깃발, 입간판, 쓰레기통)
// =========================================================
const propsGroup = new THREE.Group();
propsGroup.position.set(0, 0.14, 0);
scene.add(propsGroup);

// 8-1. 왼쪽 플라스틱 컨테이너(상자) 스택
function addCrate(x, y, z, color, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, 0.52, 0.32, 0.38, flatMat(color), 0, 0.16, 0);
  addBox(g, 0.56, 0.06, 0.42, flatMat(color), 0, 0.31, 0); // 상단 테두리
  propsGroup.add(g);
}
addCrate(-2.55, 0, 2.35, '#3b6fa8', 0.08);
addCrate(-2.52, 0.32, 2.33, '#4c8bc7', -0.05);
addCrate(-1.95, 0, 2.48, '#3f8a58', -0.12);
addCrate(-1.92, 0.32, 2.45, '#52a36c', 0.04);
addCrate(-2.22, 0, 2.9, '#c74d44', 0.15);

// 8-2. 매대 테이블 + 레트로 CRT 모니터 & 기기들
function addCRTMonitor(parent, x, y, z, rotY = 0, screenColor = '#283c48') {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const beige = flatMat('#d8d0be');
  const beigeDark = flatMat('#beb6a4');
  // 본체 앞부분
  addBox(g, 0.44, 0.38, 0.28, beige, 0, 0.23, 0);
  // 뒤쪽 브라운관 돌출부
  addBox(g, 0.32, 0.28, 0.16, beigeDark, 0, 0.22, -0.18);
  // 화면 유리
  addBox(g, 0.34, 0.26, 0.04, flatMat(screenColor), 0, 0.25, 0.13);
  // 스탠드
  addBox(g, 0.28, 0.06, 0.24, beigeDark, 0, 0.03, 0);
  parent.add(g);
}

// 왼쪽 매대
const leftTable = new THREE.Group();
leftTable.position.set(-1.35, 0, 2.15);
addBox(leftTable, 1.15, 0.07, 0.62, flatMat('#a37b52'), 0, 0.56, 0);
for (const [lx, lz] of [[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]]) {
  addBox(leftTable, 0.07, 0.56, 0.07, flatMat('#594c40'), lx, 0.28, lz);
}
addCRTMonitor(leftTable, -0.28, 0.6, 0, 0.18, '#2b4454');
addBox(leftTable, 0.38, 0.14, 0.3, flatMat('#424852'), 0.26, 0.67, -0.04); // 레트로 본체/VCR
addBox(leftTable, 0.26, 0.18, 0.22, flatMat('#d9b95b'), 0.26, 0.83, -0.02); // 게임 박스
propsGroup.add(leftTable);

// 오른쪽 매대 (CRT 모니터 2대 + 나무 상자)
const rightTable = new THREE.Group();
rightTable.position.set(1.65, 0, 2.18);
addBox(rightTable, 1.25, 0.07, 0.62, flatMat('#a88258'), 0, 0.56, 0);
for (const [lx, lz] of [[-0.55, -0.24], [0.55, -0.24], [-0.55, 0.24], [0.55, 0.24]]) {
  addBox(rightTable, 0.07, 0.56, 0.07, flatMat('#594c40'), lx, 0.28, lz);
}
addCRTMonitor(rightTable, 0.28, 0.6, 0, -0.22, '#223846');
addCRTMonitor(rightTable, -0.26, 0.6, -0.04, 0.1, '#314e59');
propsGroup.add(rightTable);

// 바닥 나무 상자
addCrate(1.15, 0, 2.68, '#b58d59', 0.06);

// A-frame 입간판
const aBoard = new THREE.Group();
aBoard.position.set(2.15, 0, 2.85);
aBoard.rotation.y = -0.35;
const boardFront = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.05), flatMat('#efeae0'));
boardFront.position.set(0, 0.34, 0.11);
boardFront.rotation.x = -0.22;
boardFront.castShadow = true;
aBoard.add(boardFront);
const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.05), flatMat('#3d434a'));
boardBack.position.set(0, 0.34, -0.11);
boardBack.rotation.x = 0.22;
boardBack.castShadow = true;
aBoard.add(boardBack);
// 입간판 안쪽 포인트 줄
addBox(aBoard, 0.34, 0.12, 0.06, flatMat('#c94a3c'), 0, 0.48, 0.08);
propsGroup.add(aBoard);

// 파란 쓰레기통 (우측 모서리)
const trashCan = new THREE.Group();
trashCan.position.set(2.85, 0, 2.35);
addBox(trashCan, 0.42, 0.62, 0.38, flatMat('#3b6fa8'), 0, 0.31, 0);
addBox(trashCan, 0.46, 0.12, 0.42, flatMat('#2e5887'), 0, 0.66, 0);
addBox(trashCan, 0.24, 0.08, 0.06, flatMat('#1b2633'), 0, 0.64, 0.2); // 투입구
propsGroup.add(trashCan);

// 8-3. 노보리 깃발 2개 (ジャンク / 買取)
function addNobori(x, z, text, bg, fg, accent) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  // 깃대 받침
  addBox(g, 0.36, 0.18, 0.36, flatMat('#d5d8dc'), 0, 0.09, 0);
  // 세로 깃대 + 상단 가로대
  addBox(g, 0.05, 2.25, 0.05, flatMat('#8a929a'), -0.18, 1.15, 0);
  addBox(g, 0.56, 0.05, 0.05, flatMat('#8a929a'), 0.08, 2.25, 0);
  // 깃발 천
  const flagMat = new THREE.MeshLambertMaterial({
    map: createNoboriTexture(text, bg, fg, accent),
    side: THREE.DoubleSide,
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 1.55), flagMat);
  flag.position.set(0.1, 1.44, 0);
  flag.castShadow = true;
  g.add(flag);
  propsGroup.add(g);
  return flag;
}
const nobori1 = addNobori(-3.25, 2.45, 'ジャンク', '#f2f0e8', '#1d324d', '#2b4a70');
const nobori2 = addNobori(-2.72, 1.75, '買取', '#f5c73d', '#b8251e', '#d93829');

// =========================================================
// 9. SD(치비) 도트풍 주인공 캐릭터 (WASD 이동 + 달리기)
// =========================================================
const player = new THREE.Group();
player.position.set(0.15, 0.14, 3.35);
scene.add(player);

const playerBody = new THREE.Group();
player.add(playerBody);

// 발밑 둥근 그림자
const shadowDisc = new THREE.Mesh(
  new THREE.CircleGeometry(0.32, 12),
  new THREE.MeshBasicMaterial({ color: '#1b2229', transparent: true, opacity: 0.38 })
);
shadowDisc.rotation.x = -Math.PI / 2;
shadowDisc.position.y = 0.02;
player.add(shadowDisc);

// 다리(어두운 바지 + 갈색 신발)
const legL = new THREE.Group();
legL.position.set(-0.1, 0.34, 0);
addBox(legL, 0.14, 0.28, 0.14, flatMat('#3c414d'), 0, -0.12, 0);
addBox(legL, 0.15, 0.1, 0.18, flatMat('#6e4a35'), 0, -0.28, 0.02);
playerBody.add(legL);

const legR = new THREE.Group();
legR.position.set(0.1, 0.34, 0);
addBox(legR, 0.14, 0.28, 0.14, flatMat('#3c414d'), 0, -0.12, 0);
addBox(legR, 0.15, 0.1, 0.18, flatMat('#6e4a35'), 0, -0.28, 0.02);
playerBody.add(legR);

// 몸통 (하늘색 자켓 + 안쪽 흰 티셔츠)
addBox(playerBody, 0.38, 0.38, 0.24, flatMat('#6da2d4'), 0, 0.54, 0);
addBox(playerBody, 0.14, 0.36, 0.255, flatMat('#f2f0e8'), 0, 0.54, 0.005);

// 팔
const armL = addBox(playerBody, 0.12, 0.32, 0.12, flatMat('#6da2d4'), -0.25, 0.54, 0);
const armR = addBox(playerBody, 0.12, 0.32, 0.12, flatMat('#6da2d4'), 0.25, 0.54, 0);

// 머리 (SD 비율: 큰 머리 + 갈색 헤어 + 눈)
const head = new THREE.Group();
head.position.set(0, 0.98, 0);
addBox(head, 0.48, 0.44, 0.44, flatMat('#f6d4b8'), 0, 0, 0); // 얼굴
addBox(head, 0.54, 0.24, 0.5, flatMat('#6c4329'), 0, 0.16, -0.02); // 윗머리
addBox(head, 0.54, 0.36, 0.16, flatMat('#5c3720'), 0, 0.02, -0.2); // 뒷머리
addBox(head, 0.12, 0.14, 0.12, flatMat('#6c4329'), -0.22, 0.06, 0.18); // 옆머리
addBox(head, 0.12, 0.14, 0.12, flatMat('#6c4329'), 0.22, 0.06, 0.18);
// 눈
addBox(head, 0.06, 0.09, 0.03, flatMat('#221c18'), -0.1, -0.02, 0.22);
addBox(head, 0.06, 0.09, 0.03, flatMat('#221c18'), 0.1, -0.02, 0.22);
playerBody.add(head);

// 달리기 발밑 먼지 링 (원본 게임 느낌!)
const dustRing = new THREE.Mesh(
  new THREE.RingGeometry(0.18, 0.28, 12),
  new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, side: THREE.DoubleSide })
);
dustRing.rotation.x = -Math.PI / 2;
dustRing.position.y = 0.04;
player.add(dustRing);

// 간단한 충돌 박스 (건물 + 앞 소품 영역)
const colliders = [
  { minX: -3.35, maxX: 3.35, minZ: -2.6, maxZ: 2.95 }, // JUNK 샵 + 앞 매대/소품
];

// =========================================================
// 10. 픽셀화 + Depth/Normal 1px 아웃라인 포스트프로세싱
// =========================================================
const renderState = {
  pixelEnabled: true,
  pixelSize: 2,
  outlineEnabled: true,
};

let colorTarget, normalTarget;
const normalOverrideMat = new THREE.MeshNormalMaterial();

function createTargets() {
  const div = renderState.pixelEnabled ? renderState.pixelSize : 1;
  const w = Math.max(1, Math.floor(window.innerWidth / div));
  const h = Math.max(1, Math.floor(window.innerHeight / div));

  if (colorTarget) colorTarget.dispose();
  if (normalTarget) normalTarget.dispose();

  const depthTexture = new THREE.DepthTexture(w, h);
  depthTexture.type = THREE.UnsignedIntType;
  depthTexture.minFilter = THREE.NearestFilter;
  depthTexture.magFilter = THREE.NearestFilter;

  colorTarget = new THREE.WebGLRenderTarget(w, h, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
    depthTexture,
  });

  normalTarget = new THREE.WebGLRenderTarget(w, h, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
  });

  postMat.uniforms.tColor.value = colorTarget.texture;
  postMat.uniforms.tDepth.value = depthTexture;
  postMat.uniforms.tNormal.value = normalTarget.texture;
  postMat.uniforms.uResolution.value.set(w, h);
}

const postScene = new THREE.Scene();
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const postMat = new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: null },
    tDepth: { value: null },
    tNormal: { value: null },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uOutlineEnabled: { value: 1.0 },
    uOutlineColor: { value: new THREE.Color('#1d232b') },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tColor;
    uniform sampler2D tDepth;
    uniform sampler2D tNormal;
    uniform vec2 uResolution;
    uniform float uOutlineEnabled;
    uniform vec3 uOutlineColor;
    varying vec2 vUv;

    float getDepth(vec2 uv) {
      return texture2D(tDepth, uv).r;
    }

    vec3 getNormal(vec2 uv) {
      return texture2D(tNormal, uv).rgb * 2.0 - 1.0;
    }

    void main() {
      vec4 baseCol = texture2D(tColor, vUv);

      if (uOutlineEnabled < 0.5) {
        gl_FragColor = baseCol;
        return;
      }

      vec2 texel = 1.0 / uResolution;
      float dC = getDepth(vUv);
      vec3 nC = getNormal(vUv);

      vec2 offsets[4];
      offsets[0] = vec2(texel.x, 0.0);
      offsets[1] = vec2(-texel.x, 0.0);
      offsets[2] = vec2(0.0, texel.y);
      offsets[3] = vec2(0.0, -texel.y);

      float depthDiff = 0.0;
      float normalEdge = 0.0;
      float highlightEdge = 0.0;

      for (int i = 0; i < 4; i++) {
        vec2 nUv = vUv + offsets[i];
        float dN = getDepth(nUv);
        vec3 nN = getNormal(nUv);

        // Orthographic depth는 선형이라 일정 임계값으로 깔끔한 실루엣 추출 가능
        float dd = dN - dC;
        if (dd > 0.0045) {
          depthDiff = max(depthDiff, dd);
        }

        // 면 방향이 확 꺾이는 모서리 감지
        float nd = 1.0 - max(0.0, dot(nC, nN));
        if (nd > 0.35) {
          // 위쪽/앞쪽을 향하는 볼록 모서리는 은은한 하이라이트, 그 외는 다크 라인
          if (nC.y > 0.65 && dC <= dN + 0.001) {
            highlightEdge = 1.0;
          } else {
            normalEdge = 1.0;
          }
        }
      }

      vec3 col = baseCol.rgb;
      if (depthDiff > 0.0) {
        col = mix(col, uOutlineColor, 0.72);
      } else if (normalEdge > 0.5) {
        col = mix(col, uOutlineColor, 0.36);
      } else if (highlightEdge > 0.5) {
        col = mix(col, vec3(1.0, 0.99, 0.95), 0.14);
      }

      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }
  `,
});

const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
postScene.add(postQuad);
createTargets();

// =========================================================
// 11. 입력 & UI 컨트롤
// =========================================================
const keys = {};
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k === 'q') camState.targetAzimuth -= Math.PI / 2;
  if (k === 'e') camState.targetAzimuth += Math.PI / 2;
  if (k === 'p') setPixelEnabled(!renderState.pixelEnabled);
});
window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

window.addEventListener('wheel', (e) => {
  frustumSize = THREE.MathUtils.clamp(frustumSize + e.deltaY * 0.006, 6.5, 18);
  onResize();
}, { passive: true });

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const asp = w / h;
  camera.left = (-frustumSize * asp) / 2;
  camera.right = (frustumSize * asp) / 2;
  camera.top = frustumSize / 2;
  camera.bottom = -frustumSize / 2;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  createTargets();
}
window.addEventListener('resize', onResize);

// UI 바인딩
const btnPixelOn = document.getElementById('btn-pixel-on');
const btnPixelOff = document.getElementById('btn-pixel-off');
const pixelSlider = document.getElementById('pixel-slider');
const pixelVal = document.getElementById('pixel-val');
const btnOutlineOn = document.getElementById('btn-outline-on');
const btnOutlineOff = document.getElementById('btn-outline-off');
const btnDay = document.getElementById('btn-day');
const btnSunset = document.getElementById('btn-sunset');
const btnNight = document.getElementById('btn-night');
const timeLabel = document.getElementById('time-label');
const weatherLabel = document.getElementById('weather-label');
const staminaFill = document.getElementById('stamina-fill');

function setPixelEnabled(val) {
  renderState.pixelEnabled = val;
  btnPixelOn.classList.toggle('active', val);
  btnPixelOff.classList.toggle('active', !val);
  createTargets();
}
btnPixelOn.onclick = () => setPixelEnabled(true);
btnPixelOff.onclick = () => setPixelEnabled(false);

pixelSlider.oninput = () => {
  renderState.pixelSize = Number(pixelSlider.value);
  pixelVal.textContent = String(renderState.pixelSize);
  if (renderState.pixelEnabled) createTargets();
};

function setOutlineEnabled(val) {
  renderState.outlineEnabled = val;
  postMat.uniforms.uOutlineEnabled.value = val ? 1.0 : 0.0;
  btnOutlineOn.classList.toggle('active', val);
  btnOutlineOff.classList.toggle('active', !val);
}
btnOutlineOn.onclick = () => setOutlineEnabled(true);
btnOutlineOff.onclick = () => setOutlineEnabled(false);

function setTimeOfDay(mode) {
  btnDay.classList.toggle('active', mode === 'day');
  btnSunset.classList.toggle('active', mode === 'sunset');
  btnNight.classList.toggle('active', mode === 'night');

  if (mode === 'day') {
    hemiLight.color.set('#ffffff');
    hemiLight.groundColor.set('#94a68e');
    hemiLight.intensity = 1.15;
    sunLight.color.set('#fffaf0');
    sunLight.intensity = 1.35;
    sunLight.position.set(5, 22, 16);
    shopGlowLight.intensity = 0.4;
    windowMaterials.forEach((m) => (m.emissiveIntensity = 0.12));
    timeLabel.textContent = '10:00';
    weatherLabel.textContent = '晴れ';
  } else if (mode === 'sunset') {
    hemiLight.color.set('#ffd2a6');
    hemiLight.groundColor.set('#5e4a56');
    hemiLight.intensity = 0.78;
    sunLight.color.set('#ff8f4a');
    sunLight.intensity = 1.55;
    sunLight.position.set(-16, 9, 10);
    shopGlowLight.intensity = 2.4;
    windowMaterials.forEach((m) => (m.emissiveIntensity = 0.58));
    timeLabel.textContent = '17:40';
    weatherLabel.textContent = '夕焼け';
  } else {
    hemiLight.color.set('#446094');
    hemiLight.groundColor.set('#1e2436');
    hemiLight.intensity = 0.58;
    sunLight.color.set('#8aaeff');
    sunLight.intensity = 0.45;
    sunLight.position.set(10, 15, 8);
    shopGlowLight.intensity = 4.2;
    windowMaterials.forEach((m) => (m.emissiveIntensity = 1.05));
    timeLabel.textContent = '21:15';
    weatherLabel.textContent = '夜';
  }
}
btnDay.onclick = () => setTimeOfDay('day');
btnSunset.onclick = () => setTimeOfDay('sunset');
btnNight.onclick = () => setTimeOfDay('night');

document.getElementById('btn-rot-left').onclick = () => (camState.targetAzimuth -= Math.PI / 2);
document.getElementById('btn-rot-right').onclick = () => (camState.targetAzimuth += Math.PI / 2);
document.getElementById('btn-rot-reset').onclick = () => (camState.targetAzimuth = Math.PI / 4);

// =========================================================
// 12. 메인 루프 (애니메이션 + 캐릭터 이동 + 2-Pass 렌더)
// =========================================================
const clock = new THREE.Clock();
let walkPhase = 0;
let stamina = 84;

function canMoveTo(nx, nz) {
  if (nx < -7.5 || nx > 7.5 || nz < -3.5 || nz > 11.5) return false;
  for (const c of colliders) {
    if (nx > c.minX && nx < c.maxX && nz > c.minZ && nz < c.maxZ) return false;
  }
  return true;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // 노보리 깃발 미세한 바람 흔들림
  nobori1.rotation.y = Math.sin(elapsed * 2.4) * 0.08;
  nobori2.rotation.y = Math.cos(elapsed * 2.1) * 0.09;

  // 카메라 회전 보간
  camState.azimuth += (camState.targetAzimuth - camState.azimuth) * Math.min(1, dt * 10);
  updateCameraTransform();

  // 캐릭터 WASD 이동 (카메라 방위각 기준)
  let ix = 0;
  let iz = 0;
  if (keys['w'] || keys['arrowup']) iz -= 1;
  if (keys['s'] || keys['arrowdown']) iz += 1;
  if (keys['a'] || keys['arrowleft']) ix -= 1;
  if (keys['d'] || keys['arrowright']) ix += 1;

  const isMoving = ix !== 0 || iz !== 0;
  const isRunning = isMoving && Boolean(keys['shift']) && stamina > 5;

  if (isMoving) {
    const len = Math.hypot(ix, iz);
    ix /= len;
    iz /= len;

    // 카메라 기준 방향 벡터로 변환
    const sinA = Math.sin(camState.azimuth);
    const cosA = Math.cos(camState.azimuth);
    const vx = ix * cosA + iz * sinA;
    const vz = -ix * sinA + iz * cosA;

    const speed = isRunning ? 4.4 : 2.5;
    const nx = player.position.x + vx * speed * dt;
    const nz = player.position.z + vz * speed * dt;

    if (canMoveTo(nx, player.position.z)) player.position.x = nx;
    if (canMoveTo(player.position.x, nz)) player.position.z = nz;

    playerBody.rotation.y = Math.atan2(vx, vz);

    walkPhase += dt * (isRunning ? 16 : 10);
    legL.rotation.x = Math.sin(walkPhase) * 0.65;
    legR.rotation.x = -Math.sin(walkPhase) * 0.65;
    armL.rotation.x = -Math.sin(walkPhase) * 0.55;
    armR.rotation.x = Math.sin(walkPhase) * 0.55;
    playerBody.position.y = Math.abs(Math.sin(walkPhase)) * 0.08;

    if (isRunning) {
      stamina = Math.max(0, stamina - dt * 18);
      dustRing.material.opacity = 0.45 + Math.sin(walkPhase * 2) * 0.2;
      const sc = 0.85 + Math.abs(Math.sin(walkPhase)) * 0.45;
      dustRing.scale.set(sc, sc, 1);
    } else {
      dustRing.material.opacity = 0;
    }
  } else {
    legL.rotation.x *= 0.8;
    legR.rotation.x *= 0.8;
    armL.rotation.x *= 0.8;
    armR.rotation.x *= 0.8;
    playerBody.position.y *= 0.8;
    dustRing.material.opacity = 0;
    stamina = Math.min(100, stamina + dt * 14);
  }
  staminaFill.style.width = `${Math.round(stamina)}%`;

  // 1) Color + Depth 패스
  renderer.setRenderTarget(colorTarget);
  renderer.render(scene, camera);

  // 2) Normal 패스 (아웃라인 ON일 때만)
  if (renderState.outlineEnabled) {
    scene.overrideMaterial = normalOverrideMat;
    renderer.setRenderTarget(normalTarget);
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
  }

  // 3) 풀스크린 픽셀화 & 1px 아웃라인 합성 패스
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}

animate();
