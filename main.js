import * as THREE from 'three';
import {
  createStationSignTexture,
  createExitPoleTexture,
  createStationGlassTexture,
  createZincWallTexture,
  createConvenienceSignTexture,
  createStudyCafeSignTexture,
  createConvenienceWindowTexture,
  createBunsikSignTexture,
  createCopyShopSignTexture,
  createBunsikWindowTexture,
  createShinhanGateTexture,
  createBusShelterSignTexture,
  createTrailBoardTexture,
  createBrickWallTexture,
  createCreamTileWallTexture,
  createGreenRoofTexture,
  createUpperWindowTexture,
  createSidewalkTexture,
  createTactileTexture,
  createAsphaltTexture,
  createRailTrackTexture,
  createGrassTexture,
  createACFrontTexture,
} from './textures.js';

// =========================================================
// 1. 렌더러 & 2:1 아이소메트릭 직교 카메라 (JUNK 샵 동일 초근접 줌!)
// =========================================================
const app = document.getElementById('app');

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.insertBefore(renderer.domElement, app.firstChild);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#8bc23c');

// JUNK 샵과 동일한 아기자기한 디오라마 줌 레벨!
let frustumSize = 13.8;
const aspect = window.innerWidth / window.innerHeight;
const camera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  150
);

const camState = {
  targetAzimuth: Math.PI / 4,
  azimuth: Math.PI / 4,
  elevation: Math.PI / 6, // 정통 2:1 픽셀아트 30도
  distance: 38,
  lookAt: new THREE.Vector3(1.4, 1.3, 0.2),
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
// 2. 조명 (낮 / 석양 / 밤 + 실내 발광 + 가로등)
// =========================================================
const hemiLight = new THREE.HemisphereLight('#ffffff', '#94a68e', 1.15);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fffaf0', 1.35);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 70;
const sBound = 22;
sunLight.shadow.camera.left = -sBound;
sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound;
sunLight.shadow.camera.bottom = -sBound;
sunLight.shadow.bias = -0.0012;
scene.add(sunLight);
scene.add(sunLight.target);
const sunOffset = new THREE.Vector3(8, 24, 18);

const windowMaterials = [];
const nightLights = [];

function addNightPointLight(x, y, z, color = '#ffcf78', dist = 8) {
  const pl = new THREE.PointLight(color, 0.35, dist);
  pl.position.set(x, y, z);
  scene.add(pl);
  nightLights.push(pl);
  return pl;
}

// =========================================================
// 3. 헬퍼
// =========================================================
function addBox(parent, w, h, d, mat, x, y, z, cast = true, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}
function flatMat(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color, ...opts });
}

const colliders = [];
function registerCollider(minX, maxX, minZ, maxZ) {
  colliders.push({ minX, maxX, minZ, maxZ });
}

// =========================================================
// 4. 지반 (잔디, 망월로 아스팔트, 횡단보도, 보도블록, 노란 점자블록)
// =========================================================
const envGroup = new THREE.Group();
scene.add(envGroup);

// 바탕 잔디
const grassGround = new THREE.Mesh(
  new THREE.PlaneGeometry(66, 54),
  new THREE.MeshLambertMaterial({ map: createGrassTexture(24, 20) })
);
grassGround.rotation.x = -Math.PI / 2;
grassGround.receiveShadow = true;
envGroup.add(grassGround);

// 북쪽 보행 광장 & 상가·역사 보도블록 (z: -5.2 ~ +2.4)
const sidewalkMat = new THREE.MeshLambertMaterial({ map: createSidewalkTexture(14, 5) });
const curbMat = flatMat('#9d9aa8');
addBox(envGroup, 26, 0.14, 7.6, sidewalkMat, -0.8, 0.07, -1.4, false, true);
addBox(envGroup, 26.2, 0.16, 0.18, curbMat, -0.8, 0.08, 2.42, false, true);

// 노란 점자블록 유도선 (한국 역세권 핵심 디테일!)
const tactileH = new THREE.MeshLambertMaterial({ map: createTactileTexture(24, 1) });
const tactileV = new THREE.MeshLambertMaterial({ map: createTactileTexture(5, 1) });
// 가로 점자블록 (역 출구 ~ 편의점 ~ 분식집 앞)
const tStrip1 = new THREE.Mesh(new THREE.PlaneGeometry(18.5, 0.34), tactileH);
tStrip1.rotation.x = -Math.PI / 2;
tStrip1.position.set(-0.2, 0.148, 0.95);
tStrip1.receiveShadow = true;
envGroup.add(tStrip1);

// 세로 점자블록 (역 출구 -> 횡단보도)
const tStrip2 = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.34), tactileV);
tStrip2.rotation.x = -Math.PI / 2;
tStrip2.rotation.z = Math.PI / 2;
tStrip2.position.set(2.6, 0.149, 1.45);
tStrip2.receiveShadow = true;
envGroup.add(tStrip2);

// 망월로 2차선 아스팔트 차도 (z: 2.4 ~ 6.4)
const road = new THREE.Mesh(
  new THREE.PlaneGeometry(46, 4.1),
  new THREE.MeshLambertMaterial({ map: createAsphaltTexture(18, 2) })
);
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0.015, 4.45);
road.receiveShadow = true;
envGroup.add(road);

// 노란 중앙선 (횡단보도 구간 제외)
const yellowLineMat = flatMat('#e5be3b');
const whiteLineMat = flatMat('#edf1f5');
for (const [cx, len] of [[-10.5, 20.5], [12.5, 16.0]]) {
  const yl = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.12), yellowLineMat);
  yl.rotation.x = -Math.PI / 2;
  yl.position.set(cx, 0.024, 4.45);
  envGroup.add(yl);
}

// 3번 출구 ↔ 신한대 정문 횡단보도 (x: 1.4 ~ 3.8)
for (let z = 2.8; z <= 6.1; z += 0.55) {
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.28), whiteLineMat);
  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(2.6, 0.026, z);
  stripe.receiveShadow = true;
  envGroup.add(stripe);
}
// 정지선
for (const sx of [0.85, 4.35]) {
  const stop = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 3.6), whiteLineMat);
  stop.rotation.x = -Math.PI / 2;
  stop.position.set(sx, 0.025, 4.45);
  envGroup.add(stop);
}

// 남쪽(신한대 정문 앞) 보도블록 (z: 6.4 ~ 11.5)
const southSidewalkMat = new THREE.MeshLambertMaterial({ map: createSidewalkTexture(14, 3) });
addBox(envGroup, 26, 0.14, 5.2, southSidewalkMat, -0.8, 0.07, 9.05, false, true);
addBox(envGroup, 26.2, 0.16, 0.18, curbMat, -0.8, 0.08, 6.46, false, true);

// =========================================================
// 5. 뒤쪽 1호선 경원선 제방·철로·망월사역 승강장 & 전철!
// =========================================================
const railGroup = new THREE.Group();
scene.add(railGroup);

// 철도 제방/고가 콘크리트 구조물 (z = -8.6 ~ -4.8, y = 0 ~ 1.5)
addBox(railGroup, 42, 1.5, 4.2, flatMat('#9aa0a8'), 0, 0.75, -6.9);
addBox(railGroup, 42, 0.18, 4.35, flatMat('#7c828a'), 0, 1.52, -6.9);

// 2선 자갈 + 침목 + 레일 (상행/하행)
const trackTex = createRailTrackTexture(24, 1);
const trackMat = new THREE.MeshLambertMaterial({ map: trackTex });
for (const tz of [-7.7, -6.1]) {
  const track = new THREE.Mesh(new THREE.PlaneGeometry(42, 1.25), trackMat);
  track.rotation.x = -Math.PI / 2;
  track.position.set(0, 1.62, tz);
  track.receiveShadow = true;
  railGroup.add(track);
}

// 망월사역 1호선 승강장 플랫폼 + 난간형 스크린도어(PSD) + 캐노피 지붕
const platY = 1.95;
addBox(railGroup, 14.5, 0.45, 1.25, flatMat('#c9ccd1'), 3.4, platY - 0.18, -5.05);
// 노란 승강장 안전선
addBox(railGroup, 14.3, 0.04, 0.12, flatMat('#f2c73d'), 3.4, platY + 0.06, -5.56);
// 난간형 스크린도어(PSD)
const psdFrame = flatMat('#3c4a5c');
const psdGlass = new THREE.MeshLambertMaterial({ color: '#9bc4e6', transparent: true, opacity: 0.65 });
for (let x = -3.0; x <= 9.8; x += 1.6) {
  addBox(railGroup, 0.1, 0.72, 0.08, psdFrame, x, platY + 0.4, -5.62);
  addBox(railGroup, 1.45, 0.56, 0.04, psdGlass, x + 0.8, platY + 0.36, -5.62);
}
// 승강장 캐노피(지붕) & 기둥
for (const px of [-2.2, 1.6, 5.4, 9.2]) {
  addBox(railGroup, 0.18, 2.35, 0.18, flatMat('#4c5764'), px, platY + 1.2, -4.95);
}
addBox(railGroup, 15.2, 0.18, 2.1, flatMat('#d8dde3'), 3.5, platY + 2.42, -5.3);
addBox(railGroup, 15.24, 0.14, 0.14, flatMat('#0f4c97'), 3.5, platY + 2.36, -6.32); // 1호선 블루 띠

// 전철 가선주(전주)
for (const gx of [-11, -3.5, 4, 11.5]) {
  addBox(railGroup, 0.16, 3.6, 0.16, flatMat('#6c747e'), gx, 3.4, -8.75);
  addBox(railGroup, 0.1, 0.12, 3.6, flatMat('#6c747e'), gx, 5.05, -7.05);
}

// 1호선 코레일 전철 (4량 편성 — 실제 망월사역 승강장에 정차 후 출발!)
const trainGroup = new THREE.Group();
trainGroup.position.set(-22, 1.66, -6.1);
scene.add(trainGroup);

const carLen = 3.4;
const carGap = 0.22;
for (let i = 0; i < 4; i++) {
  const cx = (i - 1.5) * (carLen + carGap);
  // 차체 (은빛 화이트)
  addBox(trainGroup, carLen, 1.42, 1.06, flatMat('#e8edf2'), cx, 0.84, 0);
  // 지붕 (그레이 + 냉방장치)
  addBox(trainGroup, carLen - 0.1, 0.14, 0.94, flatMat('#a3aab3'), cx, 1.6, 0);
  addBox(trainGroup, 0.9, 0.12, 0.65, flatMat('#cfd4db'), cx, 1.72, 0);
  // 1호선 코레일 남색 + 빨간 포인트 띠
  addBox(trainGroup, carLen + 0.03, 0.24, 1.09, flatMat('#0f4c97'), cx, 0.56, 0);
  addBox(trainGroup, carLen + 0.03, 0.08, 1.09, flatMat('#d93829'), cx, 0.42, 0);
  // 창문 (앞/뒤)
  for (const wx of [-1.05, -0.35, 0.35, 1.05]) {
    const tWin = new THREE.MeshLambertMaterial({
      color: '#4a647d',
      emissive: '#ffe49e',
      emissiveIntensity: 0.22,
    });
    windowMaterials.push(tWin);
    addBox(trainGroup, 0.52, 0.44, 1.1, tWin, cx + wx, 1.05, 0);
  }
  // 하부 대차
  addBox(trainGroup, carLen - 0.3, 0.22, 0.84, flatMat('#363c44'), cx, 0.12, 0);
}
// 전조등(우측 선두)
addBox(trainGroup, 0.08, 0.16, 0.2, new THREE.MeshBasicMaterial({ color: '#fff4b8' }), 2 * (carLen + carGap) - 0.1, 0.62, 0.28);
addBox(trainGroup, 0.08, 0.16, 0.2, new THREE.MeshBasicMaterial({ color: '#fff4b8' }), 2 * (carLen + carGap) - 0.1, 0.62, -0.28);

// =========================================================
// 6. 건물 1: 『망월사역 3번 출구』 신축 역사 (오른쪽, x = 4.6)
// =========================================================
const stationGroup = new THREE.Group();
stationGroup.position.set(4.6, 0.14, -2.55);
scene.add(stationGroup);
registerCollider(1.0, 8.2, -4.7, -0.35);

const stW = 6.6, stD = 3.7, stH = 3.85;
const zincMat = new THREE.MeshLambertMaterial({ map: createZincWallTexture(4, 1) });
const stRoofMat = flatMat('#b7bcc4');
const darkMetal = flatMat('#2e3844');

// 본체
addBox(stationGroup, stW, stH, stD, [zincMat, zincMat, stRoofMat, darkMetal, zincMat, zincMat], 0, stH / 2, 0);
// 바닥 화강암 기단
addBox(stationGroup, stW + 0.1, 0.24, stD + 0.1, flatMat('#8b9099'), 0, 0.12, 0);
// 상단 파라펫 + 지붕 설비
addBox(stationGroup, stW + 0.2, 0.22, stD + 0.2, darkMetal, 0, stH + 0.1, 0);
addBox(stationGroup, 1.3, 0.55, 1.0, flatMat('#c9cdd4'), -1.6, stH + 0.45, -0.6);
addBox(stationGroup, 0.7, 0.4, 0.7, flatMat('#aeb4be'), 1.8, stH + 0.35, -0.5);

// 대형 유리 커튼월 (정면 출입구 + 측면 에스컬레이터 통창)
const stEntMat = new THREE.MeshLambertMaterial({
  map: createStationGlassTexture(true),
  emissive: '#ffdf9e',
  emissiveIntensity: 0.2,
});
const stGlassMat = new THREE.MeshLambertMaterial({
  map: createStationGlassTexture(false),
  emissive: '#ffdf9e',
  emissiveIntensity: 0.18,
});
windowMaterials.push(stEntMat, stGlassMat);

addBox(stationGroup, 3.6, 2.55, 0.12, stEntMat, -0.6, 1.32, stD / 2 + 0.02);
addBox(stationGroup, 1.8, 2.55, 0.12, stGlassMat, 2.25, 1.32, stD / 2 + 0.02);
addBox(stationGroup, 0.12, 2.55, 2.6, stGlassMat, stW / 2 + 0.02, 1.32, 0);

// 1호선 딥블루 대형 역명판 ("108 망월사역 (신한대) 3출구")
const stSignMat = new THREE.MeshLambertMaterial({
  map: createStationSignTexture(),
  emissive: '#4d88d6',
  emissiveIntensity: 0.1,
});
windowMaterials.push(stSignMat);
addBox(stationGroup, 5.4, 1.05, 0.16, [darkMetal, darkMetal, darkMetal, darkMetal, stSignMat, darkMetal],
  -0.1, 3.22, stD / 2 + 0.12);

// 출구 유리 캐노피(차양)
addBox(stationGroup, 4.4, 0.12, 1.25, flatMat('#425060'), -0.5, 2.58, stD / 2 + 0.62);
addBox(stationGroup, 4.44, 0.12, 0.08, flatMat('#0f4c97'), -0.5, 2.58, stD / 2 + 1.24);
// 캐노피 기둥 2개
addBox(stationGroup, 0.14, 2.5, 0.14, darkMetal, -2.55, 1.25, stD / 2 + 1.15);
addBox(stationGroup, 0.14, 2.5, 0.14, darkMetal, 1.55, 1.25, stD / 2 + 1.15);

addNightPointLight(4.2, 2.2, 0.2, '#ffe4a8', 9);

// 3번 출구 노란/파란 폴사인 (역 입구 바로 앞)
const exitPole = new THREE.Group();
exitPole.position.set(1.55, 0.14, 0.35);
scene.add(exitPole);
addBox(exitPole, 0.12, 2.85, 0.12, darkMetal, 0, 1.42, 0);
const poleSignMat = new THREE.MeshLambertMaterial({ map: createExitPoleTexture() });
addBox(exitPole, 0.62, 0.95, 0.12, [darkMetal, darkMetal, darkMetal, darkMetal, poleSignMat, poleSignMat], 0, 2.38, 0);

// 경기옛길(경흥길) 안내판 & 빨간 스탬프함 (실제 망월사역 명물!)
const trailGroup = new THREE.Group();
trailGroup.position.set(6.75, 0.14, 0.25);
scene.add(trailGroup);
// 나무 안내판
addBox(trailGroup, 0.09, 1.55, 0.09, flatMat('#6b4d38'), -0.45, 0.77, 0);
addBox(trailGroup, 0.09, 1.55, 0.09, flatMat('#6b4d38'), 0.45, 0.77, 0);
addBox(trailGroup, 1.12, 0.12, 0.36, flatMat('#523a29'), 0, 1.58, 0);
addBox(trailGroup, 0.95, 0.76, 0.08, new THREE.MeshLambertMaterial({ map: createTrailBoardTexture() }), 0, 1.12, 0);
// 빨간 스탬프함 우체통 느낌
addBox(trailGroup, 0.1, 0.78, 0.1, flatMat('#424852'), 0.82, 0.39, 0.05);
addBox(trailGroup, 0.32, 0.42, 0.28, flatMat('#c93d32'), 0.82, 0.92, 0.05);
addBox(trailGroup, 0.38, 0.08, 0.34, flatMat('#8f241b'), 0.82, 1.14, 0.05);

// 자전거 거치대 (역 우측 앞)
const bikeRack = new THREE.Group();
bikeRack.position.set(8.8, 0.14, -0.8);
scene.add(bikeRack);
addBox(bikeRack, 0.08, 0.06, 2.2, flatMat('#626a72'), 0, 0.03, 0);
for (const bz of [-0.8, -0.25, 0.3, 0.85]) {
  addBox(bikeRack, 0.55, 0.38, 0.05, flatMat('#7c848c'), 0, 0.22, bz);
}
// 거치된 자전거 2대 (도트풍)
for (const [bz, col] of [[-0.8, '#3b7fc4'], [0.3, '#d95b43']]) {
  addBox(bikeRack, 0.85, 0.08, 0.08, flatMat(col), 0.1, 0.46, bz);
  addBox(bikeRack, 0.28, 0.28, 0.06, flatMat('#2a2e33'), -0.25, 0.18, bz);
  addBox(bikeRack, 0.28, 0.28, 0.06, flatMat('#2a2e33'), 0.42, 0.18, bz);
  addBox(bikeRack, 0.08, 0.35, 0.32, flatMat('#363c42'), 0.36, 0.62, bz); // 핸들
}

// =========================================================
// 7. 건물 2: 『24H 망월 편의점』 + 2F 『망월 스터디카페』 (중앙-좌, x = -2.0)
// =========================================================
const convGroup = new THREE.Group();
convGroup.position.set(-2.0, 0.14, -2.55);
scene.add(convGroup);
registerCollider(-4.4, 0.4, -4.6, 0.25);

const cW = 4.6, cD = 3.7, cH1 = 2.3, cH2 = 1.85;
const creamWall = new THREE.MeshLambertMaterial({ map: createCreamTileWallTexture(3, 1) });
const brickWall = new THREE.MeshLambertMaterial({ map: createBrickWallTexture(3, 1) });
const greenRoof = new THREE.MeshLambertMaterial({ map: createGreenRoofTexture(2, 2) });

// 1층 크림 타일
addBox(convGroup, cW, cH1, cD, creamWall, 0, cH1 / 2, 0);
addBox(convGroup, cW + 0.12, 0.14, cD + 0.12, darkMetal, 0, cH1 + 0.04, 0);
// 2층 적벽돌 + 초록 우레탄 옥상!
addBox(convGroup, cW - 0.04, cH2, cD - 0.04, [brickWall, brickWall, greenRoof, darkMetal, brickWall, brickWall],
  0, cH1 + cH2 / 2, 0);

// 옥상 난간 + 한국 아파트/상가 상징 스테인리스 물탱크 + 환풍기!
const cTop = cH1 + cH2;
const capCream = flatMat('#d9d2c5');
addBox(convGroup, cW + 0.1, 0.24, 0.14, capCream, 0, cTop + 0.12, cD / 2 - 0.04);
addBox(convGroup, cW + 0.1, 0.24, 0.14, capCream, 0, cTop + 0.12, -cD / 2 + 0.04);
addBox(convGroup, 0.14, 0.24, cD + 0.1, capCream, cW / 2 - 0.04, cTop + 0.12, 0);
addBox(convGroup, 0.14, 0.24, cD + 0.1, capCream, -cW / 2 + 0.04, cTop + 0.12, 0);

// 스테인리스 물탱크 (원통)
const tank = new THREE.Mesh(
  new THREE.CylinderGeometry(0.46, 0.46, 0.95, 10),
  flatMat('#cfd6de')
);
tank.position.set(-1.1, cTop + 0.56, -0.7);
tank.castShadow = true;
convGroup.add(tank);
addBox(convGroup, 0.85, 0.16, 0.85, flatMat('#687078'), -1.1, cTop + 0.08, -0.7);

// 1층 편의점 간판 & 쇼윈도 & 자동문
const convSignMat = new THREE.MeshLambertMaterial({
  map: createConvenienceSignTexture(),
  emissive: '#ffffff',
  emissiveIntensity: 0.14,
});
const convWinMat = new THREE.MeshLambertMaterial({
  map: createConvenienceWindowTexture(false),
  emissive: '#fff0c4',
  emissiveIntensity: 0.28,
});
const convDoorMat = new THREE.MeshLambertMaterial({
  map: createConvenienceWindowTexture(true),
  emissive: '#fff0c4',
  emissiveIntensity: 0.28,
});
windowMaterials.push(convSignMat, convWinMat, convDoorMat);

addBox(convGroup, cW + 0.08, 0.72, 0.16, [darkMetal, darkMetal, darkMetal, darkMetal, convSignMat, darkMetal],
  0, 2.08, cD / 2 + 0.08);
addBox(convGroup, 1.6, 1.65, 0.1, convDoorMat, 0.95, 0.85, cD / 2 + 0.01);
addBox(convGroup, 2.1, 1.45, 0.1, convWinMat, -1.05, 0.95, cD / 2 + 0.01);

// 2층 스터디카페 간판 & 창문
const studySignMat = new THREE.MeshLambertMaterial({ map: createStudyCafeSignTexture() });
const upperWinMat = new THREE.MeshLambertMaterial({
  map: createUpperWindowTexture(),
  emissive: '#ffe099',
  emissiveIntensity: 0.14,
});
windowMaterials.push(upperWinMat);
addBox(convGroup, 3.9, 0.55, 0.12, studySignMat, 0, cH1 + 1.52, cD / 2 + 0.06);
addBox(convGroup, 1.45, 0.88, 0.1, upperWinMat, -1.05, cH1 + 0.75, cD / 2 + 0.01);
addBox(convGroup, 1.45, 0.88, 0.1, upperWinMat, 1.05, cH1 + 0.75, cD / 2 + 0.01);

// 편의점 앞 파라솔 야외 테이블 + 플라스틱 의자 2개 + 빨간 아이스크림 냉동고!
const paraGroup = new THREE.Group();
paraGroup.position.set(-1.35, 0, cD / 2 + 1.05);
convGroup.add(paraGroup);
// 하얀 테이블 + 파라솔 기둥 + 보라/연두 파라솔
addBox(paraGroup, 0.88, 0.06, 0.88, flatMat('#eef0f2'), 0, 0.58, 0);
addBox(paraGroup, 0.1, 0.58, 0.1, flatMat('#c4c8cf'), 0, 0.29, 0);
addBox(paraGroup, 0.07, 1.65, 0.07, flatMat('#b8bec7'), 0, 1.35, 0);
const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.36, 6), flatMat('#5e3c99'));
canopy.position.set(0, 2.18, 0);
canopy.castShadow = true;
paraGroup.add(canopy);
// 플라스틱 의자 2개
for (const cx of [-0.62, 0.62]) {
  addBox(paraGroup, 0.34, 0.06, 0.34, flatMat('#e6e9ed'), cx, 0.34, 0.1);
  addBox(paraGroup, 0.3, 0.34, 0.3, flatMat('#d4d8de'), cx, 0.17, 0.1);
}
// 빨간 아이스크림 냉동고 (매장 벽 앞)
addBox(convGroup, 0.85, 0.66, 0.52, flatMat('#d94a3d'), -0.05, 0.33, cD / 2 + 0.36);
addBox(convGroup, 0.87, 0.08, 0.54, flatMat('#f2f4f7'), -0.05, 0.68, cD / 2 + 0.36);

addNightPointLight(-2.0, 1.8, 0.2, '#fff0c2', 7.5);

// =========================================================
// 8. 건물 3: 『호원 떡볶이·김밥』 + 2F 『신한 복사·제본』 (왼쪽, x = -7.1)
// =========================================================
const bunsikGroup = new THREE.Group();
bunsikGroup.position.set(-7.1, 0.14, -2.55);
scene.add(bunsikGroup);
registerCollider(-9.6, -4.6, -4.6, 0.25);

const bW = 4.7, bD = 3.7, bH1 = 2.25, bH2 = 1.75;
addBox(bunsikGroup, bW, bH1, bD, brickWall, 0, bH1 / 2, 0);
addBox(bunsikGroup, bW + 0.12, 0.14, bD + 0.12, darkMetal, 0, bH1 + 0.04, 0);
addBox(bunsikGroup, bW - 0.04, bH2, bD - 0.04, [creamWall, creamWall, greenRoof, darkMetal, creamWall, creamWall],
  0, bH1 + bH2 / 2, 0);

// 초록 옥상 난간
const bTop = bH1 + bH2;
addBox(bunsikGroup, bW + 0.08, 0.22, 0.14, flatMat('#c9c3b8'), 0, bTop + 0.11, bD / 2 - 0.04);
addBox(bunsikGroup, bW + 0.08, 0.22, 0.14, flatMat('#c9c3b8'), 0, bTop + 0.11, -bD / 2 + 0.04);
addBox(bunsikGroup, 0.14, 0.22, bD + 0.08, flatMat('#c9c3b8'), bW / 2 - 0.04, bTop + 0.11, 0);
addBox(bunsikGroup, 0.14, 0.22, bD + 0.08, flatMat('#c9c3b8'), -bW / 2 + 0.04, bTop + 0.11, 0);

// 분식집 간판 + 빨간 경사 어닝 + 따뜻한 쇼윈도
const bunsikSignMat = new THREE.MeshLambertMaterial({
  map: createBunsikSignTexture(),
  emissive: '#ffdca8',
  emissiveIntensity: 0.14,
});
const bunsikWinMat = new THREE.MeshLambertMaterial({
  map: createBunsikWindowTexture(),
  emissive: '#ffcf70',
  emissiveIntensity: 0.3,
});
windowMaterials.push(bunsikSignMat, bunsikWinMat);

addBox(bunsikGroup, bW + 0.08, 0.72, 0.16, [darkMetal, darkMetal, darkMetal, darkMetal, bunsikSignMat, darkMetal],
  0, 2.02, bD / 2 + 0.08);
addBox(bunsikGroup, 2.4, 1.45, 0.1, bunsikWinMat, -0.45, 0.92, bD / 2 + 0.01);
addBox(bunsikGroup, 1.25, 1.72, 0.1, convDoorMat, 1.48, 0.88, bD / 2 + 0.01);

// 빨간 분식집 차양(어닝)
const bAwning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.85), flatMat('#cf4636'));
bAwning.position.set(-0.35, 1.72, bD / 2 + 0.42);
bAwning.rotation.x = 0.3;
bAwning.castShadow = true;
bunsikGroup.add(bAwning);
addBox(bunsikGroup, 3.2, 0.16, 0.06, flatMat('#f2c744'), -0.35, 1.52, bD / 2 + 0.82);

// 2층 복사·제본 간판 & 창문
const copySignMat = new THREE.MeshLambertMaterial({ map: createCopyShopSignTexture() });
addBox(bunsikGroup, 4.0, 0.55, 0.12, copySignMat, 0, bH1 + 1.42, bD / 2 + 0.06);
addBox(bunsikGroup, 1.4, 0.85, 0.1, upperWinMat, -1.05, bH1 + 0.68, bD / 2 + 0.01);
addBox(bunsikGroup, 1.4, 0.85, 0.1, upperWinMat, 1.05, bH1 + 0.68, bD / 2 + 0.01);

// 분식집 바깥 소품 (오뎅/떡볶이 가판 매대 + 플라스틱 상자 스택 + 에어컨 실외기 + 파란 쓰레기통)
addBox(bunsikGroup, 1.4, 0.72, 0.56, flatMat('#d4cdc2'), -0.75, 0.36, bD / 2 + 0.42);
addBox(bunsikGroup, 0.55, 0.12, 0.42, flatMat('#d94636'), -1.05, 0.78, bD / 2 + 0.42); // 떡볶이 판
addBox(bunsikGroup, 0.52, 0.14, 0.42, flatMat('#cfd6de'), -0.42, 0.79, bD / 2 + 0.42); // 어묵통
// 음료수 플라스틱 상자
addBox(bunsikGroup, 0.48, 0.32, 0.36, flatMat('#d64e44'), -1.85, 0.16, bD / 2 + 0.42);
addBox(bunsikGroup, 0.48, 0.32, 0.36, flatMat('#f2c744'), -1.82, 0.48, bD / 2 + 0.4);
// 에어컨 실외기 (건물 사이 골목)
const acFrontMat = new THREE.MeshLambertMaterial({ map: createACFrontTexture() });
const acBodyMat = flatMat('#d4d2ca');
addBox(bunsikGroup, 0.72, 0.55, 0.42, [acBodyMat, acBodyMat, acBodyMat, acBodyMat, acFrontMat, acBodyMat],
  2.05, 0.28, bD / 2 + 0.25);

addNightPointLight(-7.1, 1.8, 0.2, '#ffd080', 7.5);

// =========================================================
// 9. 거리 소품: 버스 정류장, 가로수, 보행자 신호등, 가로등
// =========================================================
// 의정부 시내버스 정류장 ("망월사역·신한대", x = 6.2, z = 1.65)
const busStop = new THREE.Group();
busStop.position.set(6.4, 0.14, 1.62);
scene.add(busStop);
registerCollider(4.9, 7.9, 1.2, 2.05);

addBox(busStop, 2.8, 0.12, 1.05, flatMat('#2a4d7a'), 0, 2.15, 0);
addBox(busStop, 2.4, 0.48, 0.12, new THREE.MeshLambertMaterial({ map: createBusShelterSignTexture() }), 0, 2.38, 0.48);
addBox(busStop, 0.1, 2.15, 0.1, flatMat('#424c57'), -1.25, 1.08, -0.35);
addBox(busStop, 0.1, 2.15, 0.1, flatMat('#424c57'), 1.25, 1.08, -0.35);
addBox(busStop, 2.4, 1.45, 0.06, new THREE.MeshLambertMaterial({ color: '#a8cbe6', transparent: true, opacity: 0.45 }), 0, 1.22, -0.35);
// 벤치
addBox(busStop, 1.65, 0.08, 0.4, flatMat('#b88958'), 0, 0.45, -0.05);
addBox(busStop, 0.1, 0.45, 0.34, flatMat('#464e56'), -0.68, 0.22, -0.05);
addBox(busStop, 0.1, 0.45, 0.34, flatMat('#464e56'), 0.68, 0.22, -0.05);

// 도트풍 가로수 헬퍼
function addTree(x, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, 0.14, z);
  // 화단 테두리
  addBox(g, 0.95, 0.12, 0.95, flatMat('#7c8088'), 0, 0.06, 0);
  addBox(g, 0.78, 0.13, 0.78, flatMat('#6e533e'), 0, 0.07, 0);
  // 나무 기둥
  addBox(g, 0.24 * scale, 1.35 * scale, 0.24 * scale, flatMat('#6b4c35'), 0, 0.7 * scale, 0);
  // 풍성한 3단 도트 수관
  addBox(g, 1.45 * scale, 0.95 * scale, 1.45 * scale, flatMat('#55993b'), 0, 1.75 * scale, 0);
  addBox(g, 1.15 * scale, 0.75 * scale, 1.15 * scale, flatMat('#6db348'), 0.15, 2.25 * scale, 0.1);
  addBox(g, 0.8 * scale, 0.5 * scale, 0.8 * scale, flatMat('#84c756'), -0.1, 2.62 * scale, -0.05);
  scene.add(g);
}
addTree(-4.5, 1.75, 0.95);
addTree(-9.6, 1.75, 1.0);
addTree(9.6, 1.75, 1.05);
addTree(-1.8, 7.6, 1.05);
addTree(7.4, 7.6, 1.0);

// 보행자 신호등 (횡단보도 양쪽 — 초록/빨강 불빛 자동 전환!)
const signalLights = [];
function addTrafficLight(x, z, rotY) {
  const g = new THREE.Group();
  g.position.set(x, 0.14, z);
  g.rotation.y = rotY;
  addBox(g, 0.12, 2.9, 0.12, flatMat('#424a52'), 0, 1.45, 0);
  addBox(g, 0.34, 0.76, 0.24, flatMat('#293038'), 0, 2.52, 0.08);
  const redMat = new THREE.MeshBasicMaterial({ color: '#451c1c' });
  const greenMat = new THREE.MeshBasicMaterial({ color: '#38e878' });
  addBox(g, 0.18, 0.18, 0.06, redMat, 0, 2.68, 0.2);
  addBox(g, 0.18, 0.18, 0.06, greenMat, 0, 2.36, 0.2);
  scene.add(g);
  signalLights.push({ redMat, greenMat });
}
addTrafficLight(1.15, 2.1, 0);
addTrafficLight(4.05, 6.75, Math.PI);

// 가로등 (밤에 은은한 노란 불빛!)
function addStreetLamp(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.14, z);
  addBox(g, 0.11, 3.6, 0.11, flatMat('#4a535e'), 0, 1.8, 0);
  addBox(g, 0.1, 0.1, 0.75, flatMat('#4a535e'), 0, 3.55, 0.32);
  const bulbMat = new THREE.MeshLambertMaterial({ color: '#fff3c4', emissive: '#ffcf66', emissiveIntensity: 0.3 });
  windowMaterials.push(bulbMat);
  addBox(g, 0.26, 0.12, 0.32, bulbMat, 0, 3.48, 0.62);
  scene.add(g);
  addNightPointLight(x, 3.3, z + 0.6, '#ffcf70', 7);
}
addStreetLamp(-0.3, 2.05);
addStreetLamp(4.5, 2.05);

// =========================================================
// 10. 건너편 『신한대학교 정문』 & 캠퍼스 입구 (남쪽, z = 7.2)
// =========================================================
const shinhanGroup = new THREE.Group();
shinhanGroup.position.set(2.6, 0.14, 7.5);
scene.add(shinhanGroup);

// 화강암 정문 기둥 2개 + 남색/금색 현판
const graniteMat = flatMat('#d4cfc7');
const graniteCap = flatMat('#8a857e');
addBox(shinhanGroup, 1.1, 2.45, 0.9, graniteMat, -2.15, 1.22, 0);
addBox(shinhanGroup, 1.24, 0.18, 1.04, graniteCap, -2.15, 2.52, 0);
addBox(shinhanGroup, 1.1, 2.45, 0.9, graniteMat, 2.15, 1.22, 0);
addBox(shinhanGroup, 1.24, 0.18, 1.04, graniteCap, 2.15, 2.52, 0);

// 왼쪽 기둥 정면 + 오른쪽 기둥에 신한대학교 현판
const shinhanSignMat = new THREE.MeshLambertMaterial({ map: createShinhanGateTexture() });
addBox(shinhanGroup, 2.2, 0.66, 0.14, shinhanSignMat, -2.15, 1.52, -0.48);
// 양옆 낮은 캠퍼스 담장 + 잔디 화단
addBox(shinhanGroup, 4.2, 0.72, 0.36, graniteMat, -4.8, 0.36, 0.1);
addBox(shinhanGroup, 4.2, 0.72, 0.36, graniteMat, 4.8, 0.36, 0.1);
// 정문 경비실 부스
addBox(shinhanGroup, 1.55, 1.95, 1.45, flatMat('#d8dfe6'), 3.65, 0.98, 1.05);
addBox(shinhanGroup, 1.72, 0.16, 1.62, flatMat('#183668'), 3.65, 2.02, 1.05);
addBox(shinhanGroup, 1.1, 0.85, 0.1, upperWinMat, 3.65, 1.22, 0.31);

registerCollider(-0.2, 1.1, 7.0, 8.1);
registerCollider(4.1, 7.2, 7.0, 9.4);

// =========================================================
// 11. 도로를 지나는 의정부 시내버스 (초록/파랑 도트 버스)
// =========================================================
const busGroup = new THREE.Group();
busGroup.position.set(-18, 0.04, 5.3);
scene.add(busGroup);

addBox(busGroup, 3.8, 1.42, 1.28, flatMat('#eef2f0'), 0, 0.94, 0);
addBox(busGroup, 3.84, 0.52, 1.31, flatMat('#3c9957'), 0, 0.56, 0); // 경기/의정부 초록 시내버스 띠!
addBox(busGroup, 3.6, 0.16, 1.08, flatMat('#cfd6db'), 0, 1.7, 0);
addBox(busGroup, 0.95, 0.12, 0.72, flatMat('#aeb7be'), 0.2, 1.82, 0); // 버스 에어컨
for (const wx of [-1.2, -0.4, 0.4, 1.25]) {
  addBox(busGroup, 0.65, 0.48, 1.32, flatMat('#364b5e'), wx, 1.18, 0);
}
// 앞유리 + 전조등
addBox(busGroup, 0.08, 0.65, 1.14, flatMat('#2e4254'), 1.91, 1.12, 0);
addBox(busGroup, 0.08, 0.16, 0.18, new THREE.MeshBasicMaterial({ color: '#fff3a8' }), 1.92, 0.52, 0.42);
addBox(busGroup, 0.08, 0.16, 0.18, new THREE.MeshBasicMaterial({ color: '#fff3a8' }), 1.92, 0.52, -0.42);
// 바퀴 4개
for (const [bx, bz] of [[-1.15, 0.62], [-1.15, -0.62], [1.15, 0.62], [1.15, -0.62]]) {
  addBox(busGroup, 0.44, 0.44, 0.14, flatMat('#24292e'), bx, 0.22, bz);
}

// =========================================================
// 12. SD(치비) 주인공 & 대학생·통근객 NPC 4명!
// =========================================================
function createSDCharacter(jacketColor, hairColor, pantsColor) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 12),
    new THREE.MeshBasicMaterial({ color: '#1b2229', transparent: true, opacity: 0.36 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const legL = new THREE.Group();
  legL.position.set(-0.1, 0.34, 0);
  addBox(legL, 0.14, 0.28, 0.14, flatMat(pantsColor), 0, -0.12, 0);
  addBox(legL, 0.15, 0.1, 0.18, flatMat('#5e4130'), 0, -0.28, 0.02);
  body.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.1, 0.34, 0);
  addBox(legR, 0.14, 0.28, 0.14, flatMat(pantsColor), 0, -0.12, 0);
  addBox(legR, 0.15, 0.1, 0.18, flatMat('#5e4130'), 0, -0.28, 0.02);
  body.add(legR);

  addBox(body, 0.38, 0.38, 0.24, flatMat(jacketColor), 0, 0.54, 0);
  addBox(body, 0.14, 0.36, 0.255, flatMat('#f5f3eb'), 0, 0.54, 0.005);
  const armL = addBox(body, 0.12, 0.32, 0.12, flatMat(jacketColor), -0.25, 0.54, 0);
  const armR = addBox(body, 0.12, 0.32, 0.12, flatMat(jacketColor), 0.25, 0.54, 0);

  const head = new THREE.Group();
  head.position.set(0, 0.98, 0);
  addBox(head, 0.48, 0.44, 0.44, flatMat('#f6d4b8'), 0, 0, 0);
  addBox(head, 0.54, 0.24, 0.5, flatMat(hairColor), 0, 0.16, -0.02);
  addBox(head, 0.54, 0.36, 0.16, flatMat(hairColor), 0, 0.02, -0.2);
  addBox(head, 0.12, 0.14, 0.12, flatMat(hairColor), -0.22, 0.06, 0.18);
  addBox(head, 0.12, 0.14, 0.12, flatMat(hairColor), 0.22, 0.06, 0.18);
  addBox(head, 0.06, 0.09, 0.03, flatMat('#221c18'), -0.1, -0.02, 0.22);
  addBox(head, 0.06, 0.09, 0.03, flatMat('#221c18'), 0.1, -0.02, 0.22);
  body.add(head);

  scene.add(root);
  return { root, body, legL, legR, armL, armR };
}

// 플레이어 (망월사역 3번 출구 앞 광장 시작!)
const playerObj = createSDCharacter('#6da2d4', '#6c4329', '#3c414d');
const player = playerObj.root;
player.position.set(2.55, 0.14, 1.05);

// 달리기 발밑 먼지 링
const dustRing = new THREE.Mesh(
  new THREE.RingGeometry(0.18, 0.28, 12),
  new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, side: THREE.DoubleSide })
);
dustRing.rotation.x = -Math.PI / 2;
dustRing.position.y = 0.04;
player.add(dustRing);

// NPC 대학생 & 승객 3명 (보행 루프)
const npcs = [
  { char: createSDCharacter('#d97b66', '#2c221e', '#343c4a'), x1: -5.5, z1: 1.35, x2: 1.5, z2: 1.35, speed: 0.16, phase: 0.2 },
  { char: createSDCharacter('#67a676', '#4a3222', '#3a3f4a'), x1: 2.8, z1: 0.2, x2: 2.8, z2: 7.4, speed: 0.18, phase: 1.7 },
  { char: createSDCharacter('#d9b65b', '#26211e', '#353a42'), x1: 5.5, z1: 1.15, x2: 7.8, z2: 1.15, speed: 0.14, phase: 3.1 },
];

// =========================================================
// 13. 조사하기(E키) 인터랙션 스팟 6곳
// =========================================================
const interactSpots = [
  {
    x: 3.8, z: 0.1, radius: 2.4,
    label: '망월사역 3번 출구 조사',
    title: '🚆 수도권 전철 1호선 · 망월사역 (3번 출구)',
    text: '1966년 간이역으로 시작해 최근 깔끔하게 신축된 1호선 망월사역입니다. 이름은 도봉산 망월사에서 따왔지만, 3번 출구에서 횡단보도만 건너면 바로 신한대학교 정문이 나옵니다!',
  },
  {
    x: 6.9, z: 0.5, radius: 1.9,
    label: '경기옛길 스탬프함 조사',
    title: '📮 경기옛길 · 경흥길 제1길 (사패산길)',
    text: '조선시대 한양에서 함경도로 이어지던 옛길 "경흥대로"의 시작점입니다. 빨간 스탬프함에서 첫 번째 완주 도장을 찍을 수 있어요.',
  },
  {
    x: -1.8, z: 0.9, radius: 2.3,
    label: '24H 망월 편의점 조사',
    title: '🏪 24H 망월 편의점 & 2F 스터디카페',
    text: '등하교 시간마다 신한대 학생들과 출근길 주민들로 북적이는 역 앞 편의점입니다. 파라솔 테이블에서 컵라면이나 커피 한 잔 하기 딱 좋은 자리예요.',
  },
  {
    x: -7.0, z: 0.9, radius: 2.3,
    label: '호원 떡볶이·김밥 조사',
    title: '🍢 호원 떡볶이·김밥 & 2F 복사·프린트',
    text: '빨간 어닝 아래로 따뜻한 어묵 국물 냄새가 퍼집니다. 떡볶이 1인분 4,000원! 2층 복사실에서는 시험 기간마다 레포트 제본 소리가 끊이지 않습니다.',
  },
  {
    x: 2.6, z: 7.1, radius: 2.4,
    label: '신한대학교 정문 조사',
    title: '🏫 신한대학교 제1캠퍼스 정문',
    text: '망월사역 3번 출구에서 도보 1분 초역세권 캠퍼스! 정문을 지나면 시온관과 잔디 광장이 펼쳐집니다.',
  },
  {
    x: 6.4, z: 2.1, radius: 2.0,
    label: '버스 정류장 시간표 확인',
    title: '🚌 망월사역 · 신한대 버스정류장',
    text: '의정부역·회룡역·도봉산역 방면 시내버스가 수시로 정차합니다. 방금 지나간 초록 버스가 다음 정류장인 회룡역으로 향하고 있네요.',
  },
];

// =========================================================
// 14. 픽셀화 + Depth/Normal 1px 아웃라인 포스트프로세싱 (sRGB 보정!)
// =========================================================
const renderState = { pixelEnabled: true, pixelSize: 2, outlineEnabled: true };
let colorTarget, normalTarget;
const normalOverrideMat = new THREE.MeshNormalMaterial();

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

    float getDepth(vec2 uv) { return texture2D(tDepth, uv).r; }
    vec3 getNormal(vec2 uv) { return texture2D(tNormal, uv).rgb * 2.0 - 1.0; }

    void main() {
      vec4 baseCol = texture2D(tColor, vUv);
      if (uOutlineEnabled < 0.5) {
        gl_FragColor = baseCol;
        #include <colorspace_fragment>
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

        float dd = dN - dC;
        if (dd > 0.0038) depthDiff = max(depthDiff, dd);

        float nd = 1.0 - max(0.0, dot(nC, nN));
        if (nd > 0.35) {
          if (nC.y > 0.65 && dC <= dN + 0.001) highlightEdge = 1.0;
          else normalEdge = 1.0;
        }
      }

      vec3 col = baseCol.rgb;
      if (depthDiff > 0.0) col = mix(col, uOutlineColor, 0.7);
      else if (normalEdge > 0.5) col = mix(col, uOutlineColor, 0.35);
      else if (highlightEdge > 0.5) col = mix(col, vec3(1.0, 0.99, 0.95), 0.14);

      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }
  `,
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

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
createTargets();

// =========================================================
// 15. 입력, UI, 대화창
// =========================================================
const keys = {};
let activeSpot = null;
let dialogOpen = false;
const interactPrompt = document.getElementById('interact-prompt');
const interactLabel = document.getElementById('interact-label');
const dialogBox = document.getElementById('dialog-box');
const dialogTitle = document.getElementById('dialog-title');
const dialogText = document.getElementById('dialog-text');

function toggleDialog() {
  if (dialogOpen) {
    dialogOpen = false;
    dialogBox.style.display = 'none';
  } else if (activeSpot) {
    dialogOpen = true;
    dialogTitle.textContent = activeSpot.title;
    dialogText.textContent = activeSpot.text;
    dialogBox.style.display = 'block';
    interactPrompt.style.display = 'none';
  }
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k === 'z') camState.targetAzimuth -= Math.PI / 2;
  if (k === 'c') camState.targetAzimuth += Math.PI / 2;
  if (k === 'e' || (k === ' ' && dialogOpen)) {
    e.preventDefault();
    toggleDialog();
  }
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

window.addEventListener('wheel', (e) => {
  frustumSize = THREE.MathUtils.clamp(frustumSize + e.deltaY * 0.008, 7.5, 24);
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

// 렌더 컨트롤 UI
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
const trainMsg = document.getElementById('train-msg');
const trainDot = document.getElementById('train-dot');

btnPixelOn.onclick = () => {
  renderState.pixelEnabled = true;
  btnPixelOn.classList.add('active');
  btnPixelOff.classList.remove('active');
  createTargets();
};
btnPixelOff.onclick = () => {
  renderState.pixelEnabled = false;
  btnPixelOff.classList.add('active');
  btnPixelOn.classList.remove('active');
  createTargets();
};
pixelSlider.oninput = () => {
  renderState.pixelSize = Number(pixelSlider.value);
  pixelVal.textContent = String(renderState.pixelSize);
  if (renderState.pixelEnabled) createTargets();
};
btnOutlineOn.onclick = () => {
  renderState.outlineEnabled = true;
  postMat.uniforms.uOutlineEnabled.value = 1.0;
  btnOutlineOn.classList.add('active');
  btnOutlineOff.classList.remove('active');
};
btnOutlineOff.onclick = () => {
  renderState.outlineEnabled = false;
  postMat.uniforms.uOutlineEnabled.value = 0.0;
  btnOutlineOff.classList.add('active');
  btnOutlineOn.classList.remove('active');
};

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
    windowMaterials.forEach((m) => (m.emissiveIntensity = 0.18));
    nightLights.forEach((l) => (l.intensity = 0.35));
    timeLabel.textContent = '10:00';
    weatherLabel.textContent = '맑음';
  } else if (mode === 'sunset') {
    hemiLight.color.set('#ffd2a6');
    hemiLight.groundColor.set('#5e4a56');
    hemiLight.intensity = 0.78;
    sunLight.color.set('#ff8f4a');
    sunLight.intensity = 1.5;
    windowMaterials.forEach((m) => (m.emissiveIntensity = 0.55));
    nightLights.forEach((l) => (l.intensity = 2.2));
    timeLabel.textContent = '17:40';
    weatherLabel.textContent = '노을';
  } else {
    hemiLight.color.set('#3f5b8f');
    hemiLight.groundColor.set('#1a2030');
    hemiLight.intensity = 0.52;
    sunLight.color.set('#84aaff');
    sunLight.intensity = 0.4;
    windowMaterials.forEach((m) => (m.emissiveIntensity = 1.0));
    nightLights.forEach((l) => (l.intensity = 4.0));
    timeLabel.textContent = '21:15';
    weatherLabel.textContent = '야간';
  }
}
btnDay.onclick = () => setTimeOfDay('day');
btnSunset.onclick = () => setTimeOfDay('sunset');
btnNight.onclick = () => setTimeOfDay('night');

document.getElementById('btn-rot-left').onclick = () => (camState.targetAzimuth -= Math.PI / 2);
document.getElementById('btn-rot-right').onclick = () => (camState.targetAzimuth += Math.PI / 2);
document.getElementById('btn-rot-reset').onclick = () => (camState.targetAzimuth = Math.PI / 4);

// =========================================================
// 16. 메인 루프 (1호선 정차 시퀀스, 시내버스, NPC, 신호등, 플레이어)
// =========================================================
const clock = new THREE.Clock();
let walkPhase = 0;
let stamina = 86;

function canMoveTo(nx, nz) {
  if (nx < -11.5 || nx > 10.5 || nz < -0.5 || nz > 10.2) return false;
  for (const c of colliders) {
    if (nx > c.minX && nx < c.maxX && nz > c.minZ && nz < c.maxZ) return false;
  }
  return true;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // 1) 1호선 전철 망월사역 승강장 진입 -> 정차(4초) -> 출발 (18초 주기)
  const cycle = elapsed % 18;
  let trainX = 3.5;
  if (cycle < 5.5) {
    // 좌측에서 승강장으로 감속 진입 (easeOutCubic)
    const u = cycle / 5.5;
    const ease = 1 - Math.pow(1 - u, 3);
    trainX = -22 + (3.5 - -22) * ease;
    trainMsg.textContent = '1호선 의정부·소요산 방면 열차 진입 중';
    trainDot.style.background = '#f5c73d';
  } else if (cycle < 10.5) {
    // 망월사역 승강장 정차!
    trainX = 3.5;
    trainMsg.textContent = '1호선 망월사역 승강장 정차 중 (승하차)';
    trainDot.style.background = '#5ee37d';
  } else if (cycle < 16.0) {
    // 우측 회룡역 방면으로 가속 출발 (easeInCubic)
    const u = (cycle - 10.5) / 5.5;
    const ease = u * u * u;
    trainX = 3.5 + (28 - 3.5) * ease;
    trainMsg.textContent = '1호선 열차 출발 → 다음역 회룡역';
    trainDot.style.background = '#68a8ff';
  } else {
    trainX = -26;
    trainMsg.textContent = '다음 1호선 열차 진입 대기 중';
    trainDot.style.background = '#9cb0a5';
  }
  trainGroup.position.x = trainX;

  // 2) 신호등 전환 (12초 주기: 7초 녹색, 5초 적색)
  const walkGreen = (elapsed % 12) < 7;
  for (const sig of signalLights) {
    sig.greenMat.color.set(walkGreen ? '#3cf27e' : '#1b3d28');
    sig.redMat.color.set(walkGreen ? '#451c1c' : '#ff4c44');
  }

  // 3) 의정부 초록 시내버스 운행 (보행 녹색불이면 횡단보도 앞 정지선 대기!)
  const nextBusX = busGroup.position.x + dt * 5.2;
  const nearStopLine = busGroup.position.x > -2.8 && busGroup.position.x < -0.6;
  if (!(walkGreen && nearStopLine)) {
    busGroup.position.x = nextBusX > 22 ? -22 : nextBusX;
  }

  // 4) NPC 보행 애니메이션
  for (const n of npcs) {
    const t = (Math.sin(elapsed * n.speed * Math.PI + n.phase) + 1) * 0.5;
    const prevX = n.char.root.position.x;
    const prevZ = n.char.root.position.z;
    const nx = n.x1 + (n.x2 - n.x1) * t;
    const nz = n.z1 + (n.z2 - n.z1) * t;
    n.char.root.position.set(nx, 0.14, nz);
    const dx = nx - prevX, dz = nz - prevZ;
    if (Math.hypot(dx, dz) > 0.0005) {
      n.char.body.rotation.y = Math.atan2(dx, dz);
      const wp = elapsed * 8 + n.phase;
      n.char.legL.rotation.x = Math.sin(wp) * 0.55;
      n.char.legR.rotation.x = -Math.sin(wp) * 0.55;
      n.char.armL.rotation.x = -Math.sin(wp) * 0.45;
      n.char.armR.rotation.x = Math.sin(wp) * 0.45;
      n.char.body.position.y = Math.abs(Math.sin(wp)) * 0.06;
    }
  }

  // 5) 플레이어 WASD 이동 (대화창 닫혀 있을 때)
  let ix = 0, iz = 0;
  if (!dialogOpen) {
    if (keys['w'] || keys['arrowup']) iz -= 1;
    if (keys['s'] || keys['arrowdown']) iz += 1;
    if (keys['a'] || keys['arrowleft']) ix -= 1;
    if (keys['d'] || keys['arrowright']) ix += 1;
  }

  const isMoving = ix !== 0 || iz !== 0;
  const isRunning = isMoving && Boolean(keys['shift']) && stamina > 5;

  if (isMoving) {
    const len = Math.hypot(ix, iz);
    ix /= len; iz /= len;
    const sinA = Math.sin(camState.azimuth);
    const cosA = Math.cos(camState.azimuth);
    const vx = ix * cosA + iz * sinA;
    const vz = -ix * sinA + iz * cosA;
    const speed = isRunning ? 4.8 : 2.8;

    const nx = player.position.x + vx * speed * dt;
    const nz = player.position.z + vz * speed * dt;
    if (canMoveTo(nx, player.position.z)) player.position.x = nx;
    if (canMoveTo(player.position.x, nz)) player.position.z = nz;

    playerObj.body.rotation.y = Math.atan2(vx, vz);
    walkPhase += dt * (isRunning ? 16 : 10);
    playerObj.legL.rotation.x = Math.sin(walkPhase) * 0.65;
    playerObj.legR.rotation.x = -Math.sin(walkPhase) * 0.65;
    playerObj.armL.rotation.x = -Math.sin(walkPhase) * 0.55;
    playerObj.armR.rotation.x = Math.sin(walkPhase) * 0.55;
    playerObj.body.position.y = Math.abs(Math.sin(walkPhase)) * 0.08;

    if (isRunning) {
      stamina = Math.max(0, stamina - dt * 18);
      dustRing.material.opacity = 0.45 + Math.sin(walkPhase * 2) * 0.2;
      const sc = 0.85 + Math.abs(Math.sin(walkPhase)) * 0.45;
      dustRing.scale.set(sc, sc, 1);
    } else {
      dustRing.material.opacity = 0;
    }
  } else {
    playerObj.legL.rotation.x *= 0.8;
    playerObj.legR.rotation.x *= 0.8;
    playerObj.armL.rotation.x *= 0.8;
    playerObj.armR.rotation.x *= 0.8;
    playerObj.body.position.y *= 0.8;
    dustRing.material.opacity = 0;
    stamina = Math.min(100, stamina + dt * 14);
  }
  staminaFill.style.width = `${Math.round(stamina)}%`;

  // 근처 조사하기 스팟 체크
  activeSpot = null;
  let bestDist = Infinity;
  for (const sp of interactSpots) {
    const d = Math.hypot(player.position.x - sp.x, player.position.z - sp.z);
    if (d < sp.radius && d < bestDist) {
      bestDist = d;
      activeSpot = sp;
    }
  }
  if (!dialogOpen && activeSpot) {
    interactLabel.textContent = activeSpot.label;
    interactPrompt.style.display = 'block';
  } else {
    interactPrompt.style.display = 'none';
  }

  // 카메라가 플레이어 주변을 부드럽게 따라감
  const targetLook = new THREE.Vector3(player.position.x * 0.85, 1.3, player.position.z * 0.7 - 0.6);
  camState.lookAt.lerp(targetLook, Math.min(1, dt * 6));
  camState.azimuth += (camState.targetAzimuth - camState.azimuth) * Math.min(1, dt * 10);
  updateCameraTransform();

  sunLight.target.position.copy(camState.lookAt);
  sunLight.position.copy(camState.lookAt).add(sunOffset);

  // 2-Pass 픽셀 + 1px 아웃라인 렌더
  renderer.setRenderTarget(colorTarget);
  renderer.render(scene, camera);

  if (renderState.outlineEnabled) {
    scene.overrideMaterial = normalOverrideMat;
    renderer.setRenderTarget(normalTarget);
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
  }

  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}

animate();
