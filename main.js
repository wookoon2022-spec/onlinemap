import * as THREE from 'three';
import {
  createTerracottaPanelTexture,
  createCharcoalPanelTexture,
  createMintCorrugatedTexture,
  createClerestoryGlassTexture,
  createCurtainWallTexture,
  createExit3FasciaTexture,
  createEntrancePlaqueTexture,
  createCrossSidewalkTexture,
  createWestSidewalkTexture,
  createTactileTexture,
  createAsphaltTexture,
  createRoadTextTexture,
  createLedGantryTexture,
  createCrosswalkSignTexture,
  createBumpSignTexture,
  createBrotherPcSignTexture,
  createYangwooRealtyTexture,
  createCrossfitSignTexture,
  createBeigeStoneTexture,
  createChusanBrickTexture,
  createBethelWallTexture,
  createWindowTexture,
  createRailTrackTexture,
  createGrassTexture,
} from './textures.js';

// =========================================================
// 1. 렌더러 & 2:1 아이소메트릭 직교 카메라
//    축 기준: -X = 북(회룡역), +X = 남(출입구4/에벤에셀관)
//             -Z = 동(망월사역·평화로), +Z = 서(호암로·양우내안애·추산그랑빌)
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
scene.background = new THREE.Color('#86b843');

// JUNK 샵 프로토타입과 동일한 초근접 디오라마 줌 레벨!
let frustumSize = 14.2;
const aspect = window.innerWidth / window.innerHeight;
const camera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  160
);

// +45도(+X, +Z)에서 바라보면 로드뷰(2026년 6월) 사진과 100% 동일한 구도!
const camState = {
  targetAzimuth: Math.PI / 4,
  azimuth: Math.PI / 4,
  elevation: Math.PI / 6, // 30도 (정통 2:1 픽셀아트)
  distance: 42,
  lookAt: new THREE.Vector3(0.4, 1.8, -0.5),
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
// 2. 조명 (낮 / 석양 / 밤 + 실내·전광판·가로등 발광)
// =========================================================
const hemiLight = new THREE.HemisphereLight('#ffffff', '#94a68e', 1.16);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fffaf0', 1.32);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 85;
const sBound = 24;
sunLight.shadow.camera.left = -sBound;
sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound;
sunLight.shadow.camera.bottom = -sBound;
sunLight.shadow.bias = -0.0012;
scene.add(sunLight);
scene.add(sunLight.target);
const sunOffset = new THREE.Vector3(10, 26, 18);

const windowMaterials = [];
const nightLights = [];

function addNightPointLight(x, y, z, color = '#ffd888', dist = 9) {
  const pl = new THREE.PointLight(color, 0.3, dist);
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
// 4. 지반: 십자(+) 무늬 회색 보도블록, 노란 점자블록(T분기), 호암로 2차선, 고원식 횡단보도
// =========================================================
const envGroup = new THREE.Group();
scene.add(envGroup);

// 외곽 바탕 잔디/대지
const grassGround = new THREE.Mesh(
  new THREE.PlaneGeometry(76, 62),
  new THREE.MeshLambertMaterial({ map: createGrassTexture(22, 18) })
);
grassGround.rotation.x = -Math.PI / 2;
grassGround.receiveShadow = true;
envGroup.add(grassGround);

// 동쪽(망월사역 3번 출구 앞) 넓은 보도블록 — 실제 십자(+) 타일 패턴! (z: -4.2 ~ +1.4)
const crossSidewalkMat = new THREE.MeshLambertMaterial({ map: createCrossSidewalkTexture(14, 3) });
const darkBorderMat = flatMat('#8b919a');
const curbMat = flatMat('#9a9fa8');
addBox(envGroup, 30, 0.14, 5.6, crossSidewalkMat, 0, 0.07, -1.4, false, true);
// 보도 가장자리 짙은 회색 띠 + 연석
addBox(envGroup, 30, 0.15, 0.35, darkBorderMat, 0, 0.075, 1.22, false, true);
addBox(envGroup, 30, 0.16, 0.18, curbMat, 0, 0.08, 1.48, false, true);

// 출입구 3 철로 하부 동서 관통 통로 바닥 (아스팔트/콘크리트 통로, z: -12 ~ -4.0, x: -0.6 ~ +3.6)
const tunnelFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(4.4, 9.0),
  flatMat('#888d94')
);
tunnelFloor.rotation.x = -Math.PI / 2;
tunnelFloor.position.set(1.5, 0.142, -8.2);
tunnelFloor.receiveShadow = true;
envGroup.add(tunnelFloor);

// 동쪽 평화로(통로 너머 배경 도로, z = -13.5)
const pyeonghwaRoad = new THREE.Mesh(
  new THREE.PlaneGeometry(34, 4.6),
  new THREE.MeshLambertMaterial({ map: createAsphaltTexture(12, 2) })
);
pyeonghwaRoad.rotation.x = -Math.PI / 2;
pyeonghwaRoad.position.set(0, 0.02, -13.6);
envGroup.add(pyeonghwaRoad);

// 노란 점자블록: 남북(X축) 직선 + 출입구 3 포털 및 횡단보도로 직각 T분기!
const tactileLong = new THREE.MeshLambertMaterial({ map: createTactileTexture(30, 1) });
const tactileShort = new THREE.MeshLambertMaterial({ map: createTactileTexture(5, 1) });
const tMain = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.32), tactileLong);
tMain.rotation.x = -Math.PI / 2;
tMain.position.set(0, 0.148, -1.25);
tMain.receiveShadow = true;
envGroup.add(tMain);

// 출입구 3 통로로 들어가는 점자블록 분기
const tToExit = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.32), tactileShort);
tToExit.rotation.x = -Math.PI / 2;
tToExit.rotation.z = Math.PI / 2;
tToExit.position.set(1.5, 0.149, -2.55);
envGroup.add(tToExit);

// 횡단보도로 나가는 점자블록 분기
const tToCross = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.32), tactileShort);
tToCross.rotation.x = -Math.PI / 2;
tToCross.rotation.z = Math.PI / 2;
tToCross.position.set(-1.5, 0.149, 0.05);
envGroup.add(tToCross);

// 호암로 2차선 아스팔트 도로 (z: +1.5 ~ +5.9)
const hoamRoad = new THREE.Mesh(
  new THREE.PlaneGeometry(46, 4.5),
  new THREE.MeshLambertMaterial({ map: createAsphaltTexture(18, 2) })
);
hoamRoad.rotation.x = -Math.PI / 2;
hoamRoad.position.set(0, 0.015, 3.75);
hoamRoad.receiveShadow = true;
envGroup.add(hoamRoad);

// 노란 이중 중앙선 + 양쪽 노란 실선 가장자리 (실제 로드뷰 특징!)
const yellowMat = flatMat('#e8c138');
const whiteMat = flatMat('#edf1f5');
for (const dz of [-0.09, 0.09]) {
  for (const [cx, len] of [[-12.5, 17.5], [10.5, 19.0]]) {
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.08), yellowMat);
    cl.rotation.x = -Math.PI / 2;
    cl.position.set(cx, 0.024, 3.75 + dz);
    envGroup.add(cl);
  }
}
for (const ez of [1.72, 5.78]) {
  const el = new THREE.Mesh(new THREE.PlaneGeometry(46, 0.09), yellowMat);
  el.rotation.x = -Math.PI / 2;
  el.position.set(0, 0.024, ez);
  envGroup.add(el);
}

// 고원식 흰색 횡단보도 (x: -2.8 ~ -0.2, 실제 3번 출구 앞!)
addBox(envGroup, 2.9, 0.05, 4.2, flatMat('#555961'), -1.5, 0.025, 3.75, false, true);
for (let z = 2.05; z <= 5.45; z += 0.56) {
  const st = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.3), whiteMat);
  st.rotation.x = -Math.PI / 2;
  st.position.set(-1.5, 0.055, z);
  st.receiveShadow = true;
  envGroup.add(st);
}

// 호암로 바닥 흰색 노면 글씨 ("호암로") + ◇ 다이아몬드 표시!
const roadTextMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2.3, 1.15),
  new THREE.MeshBasicMaterial({ map: createRoadTextTexture(), transparent: true })
);
roadTextMesh.rotation.x = -Math.PI / 2;
roadTextMesh.rotation.z = Math.PI / 2;
roadTextMesh.position.set(2.4, 0.026, 2.75);
envGroup.add(roadTextMesh);

// ◇ 다이아몬드(횡단보도 예고) 표시
for (const [dx, dz] of [[-6.5, 2.75], [3.6, 4.75]]) {
  const dia = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 4), new THREE.MeshBasicMaterial({ color: '#eef2f5', side: THREE.DoubleSide }));
  dia.rotation.x = -Math.PI / 2;
  dia.scale.set(1.4, 0.7, 1);
  dia.position.set(dx, 0.026, dz);
  envGroup.add(dia);
}

// 서쪽 보도블록 (맞은편 양우내안애 / 추산그랑빌 / 신한대 벧엘관 앞, z: +6.0 ~ +12.5)
const westSidewalkMat = new THREE.MeshLambertMaterial({ map: createWestSidewalkTexture(14, 3) });
addBox(envGroup, 30, 0.14, 6.6, westSidewalkMat, 0, 0.07, 9.3, false, true);
addBox(envGroup, 30, 0.16, 0.18, curbMat, 0, 0.08, 6.02, false, true);

// 호암로109번길 (신한대 캠퍼스 입구 골목, 양우내안애 남쪽 x = 5.0 ~ 7.6)
const alleyRoad = new THREE.Mesh(
  new THREE.PlaneGeometry(2.6, 7.2),
  new THREE.MeshLambertMaterial({ map: createAsphaltTexture(2, 4) })
);
alleyRoad.rotation.x = -Math.PI / 2;
alleyRoad.position.set(6.3, 0.145, 9.5);
envGroup.add(alleyRoad);

// =========================================================
// 5. 실제 2026 망월사역 3번 출구 역사 (테라코타 주황 패널 + 차콜 1층 + 흰 기둥 3개 콜로네이드 + 뚫린 관통 통로!)
// =========================================================
const stationGroup = new THREE.Group();
stationGroup.position.set(0, 0.14, -4.0);
scene.add(stationGroup);

const terracottaFront = new THREE.MeshLambertMaterial({ map: createTerracottaPanelTexture(6, 2) });
const terracottaCol = new THREE.MeshLambertMaterial({ map: createTerracottaPanelTexture(3, 2) });
const charcoalMat = new THREE.MeshLambertMaterial({ map: createCharcoalPanelTexture(4, 1) });
const mintCorrugated = new THREE.MeshLambertMaterial({ map: createMintCorrugatedTexture(16, 1) });
const clerestoryMat = new THREE.MeshLambertMaterial({
  map: createClerestoryGlassTexture(12, 1),
  emissive: '#ffdf9e',
  emissiveIntensity: 0.16,
});
const curtainWallMat = new THREE.MeshLambertMaterial({
  map: createCurtainWallTexture(3, 2),
  emissive: '#a8e2e8',
  emissiveIntensity: 0.12,
});
windowMaterials.push(clerestoryMat, curtainWallMat);

const whitePillarMat = flatMat('#e4e7ec');
const blackBaseMat = flatMat('#262a30');
const darkBlueTrim = flatMat('#2a4e78');
const lightGrayFrame = flatMat('#c4c9d0');
const roofSlabMat = flatMat('#adb3bc');

// 5-1. 1층 남쪽(오른쪽, x = 3.5 ~ 9.2) 짙은 차콜그레이 복합판넬 벽체!
addBox(stationGroup, 5.7, 2.35, 6.4, charcoalMat, 6.35, 1.175, -3.2);
addBox(stationGroup, 5.74, 0.18, 6.44, blackBaseMat, 6.35, 0.09, -3.2);
registerCollider(3.5, 9.4, -10.5, -3.85);

// 5-2. 1층 중앙(x = -0.5 ~ 3.5): 뻥 뚫린 출입구 3 철로 하부 동서 관통 통로!
// 통로 내부 콘크리트 교각 기둥 & 녹색 철망 펜스 디테일
addBox(stationGroup, 0.55, 2.35, 0.55, flatMat('#b4b8bf'), 0.1, 1.175, -3.5);
addBox(stationGroup, 0.55, 2.35, 0.55, flatMat('#b4b8bf'), 2.9, 1.175, -3.5);
addBox(stationGroup, 0.55, 2.35, 0.55, flatMat('#b4b8bf'), 0.1, 1.175, -6.2);
addBox(stationGroup, 0.55, 2.35, 0.55, flatMat('#b4b8bf'), 2.9, 1.175, -6.2);
// 통로 천장 조명
addBox(stationGroup, 2.2, 0.08, 0.35, new THREE.MeshBasicMaterial({ color: '#f5f2dc' }), 1.5, 2.28, -2.0);
addNightPointLight(1.5, 2.1, -4.6, '#fff0c8', 8);

// 5-3. 1층 북쪽(왼쪽, x = -8.6 ~ -0.5): 흰색/연회색 사각 기둥 3개 콜로네이드 + 안쪽 유리 출입문!
for (const px of [-0.9, -4.2, -7.5]) {
  addBox(stationGroup, 0.92, 2.35, 0.92, whitePillarMat, px, 1.175, -0.46);
  addBox(stationGroup, 0.96, 0.22, 0.96, blackBaseMat, px, 0.11, -0.46);
}
// 콜로네이드 뒤쪽 오목하게 들어간 역사 출입 유리문 벽면
addBox(stationGroup, 8.2, 2.35, 4.6, charcoalMat, -4.6, 1.175, -4.1);
addBox(stationGroup, 2.4, 2.0, 0.12, clerestoryMat, -2.55, 1.05, -1.78);
addBox(stationGroup, 2.4, 2.0, 0.12, clerestoryMat, -5.85, 1.05, -1.78);
registerCollider(-9.0, -0.4, -10.5, -3.85);

// 5-4. 2층 대형 시그니처: 테라코타-오렌지 격자 알루미늄 패널! (y = 2.35 ~ 4.45)
// 메인 주황 패널 (출입구 3 ~ 남쪽 벽 위, x = -2.2 ~ 9.2)
addBox(stationGroup, 11.4, 2.12, 6.5, [terracottaFront, terracottaFront, roofSlabMat, blackBaseMat, terracottaFront, terracottaFront],
  3.5, 3.41, -3.2);
// 북쪽 콜로네이드 위 주황 패널 (연회색 메탈 프레임 테두리로 감싸짐 — 실제 사진 그대로!!)
addBox(stationGroup, 6.8, 2.16, 6.52, lightGrayFrame, -5.6, 3.41, -3.2);
addBox(stationGroup, 6.2, 1.72, 0.08, terracottaCol, -5.6, 3.41, 0.08);
// 수직 배수관(실버 파이프 — 실제 사진 출입구 3 왼쪽에 내려오는 배관!)
addBox(stationGroup, 0.12, 4.5, 0.12, lightGrayFrame, -1.35, 2.25, 0.08);

// 5-5. 출입구 3 포털 상단 코레일 블루 가로 간판 ("망월사 Mangwolsa | 출입구 3")
const exit3SignMat = new THREE.MeshLambertMaterial({
  map: createExit3FasciaTexture(),
  emissive: '#3d7cd4',
  emissiveIntensity: 0.16,
});
windowMaterials.push(exit3SignMat);
addBox(stationGroup, 3.65, 0.52, 0.14, [darkBlueTrim, darkBlueTrim, darkBlueTrim, darkBlueTrim, exit3SignMat, darkBlueTrim],
  1.5, 2.22, 0.06);

// 5-6. 포털 바로 우측 차콜 벽면 파란 사각 표지판 ("망월사역 입구")
const plaqueMat = new THREE.MeshLambertMaterial({ map: createEntrancePlaqueTexture() });
addBox(stationGroup, 0.88, 0.6, 0.06, [darkBlueTrim, darkBlueTrim, darkBlueTrim, darkBlueTrim, plaqueMat, darkBlueTrim],
  4.1, 1.52, 0.04);

// 5-7. 상부 연속 가로 클레어스토리 유리창 띠 (y = 4.45 ~ 5.15)
addBox(stationGroup, 18.2, 0.68, 6.2, [clerestoryMat, clerestoryMat, roofSlabMat, darkBlueTrim, clerestoryMat, clerestoryMat],
  0.1, 4.8, -3.2);

// 5-8. 최상부 연한 민트그레이 세로 골함석 + 짙은 파란 지붕 처마(파시아) + 경사 지붕
addBox(stationGroup, 18.3, 0.82, 6.3, [mintCorrugated, mintCorrugated, roofSlabMat, darkBlueTrim, mintCorrugated, mintCorrugated],
  0.1, 5.55, -3.2);
addBox(stationGroup, 18.5, 0.24, 6.6, darkBlueTrim, 0.1, 6.06, -3.2);

// 5-9. 남쪽 날개 (출입구 4 방면, x = 9.2 ~ 14.5): 2층 청록 유리 커튼월 + 실버 멀리온!
addBox(stationGroup, 5.3, 5.4, 6.4, [curtainWallMat, curtainWallMat, roofSlabMat, darkBlueTrim, curtainWallMat, curtainWallMat],
  11.85, 2.7, -3.2);
addBox(stationGroup, 5.4, 0.26, 6.6, lightGrayFrame, 11.85, 5.5, -3.2);
registerCollider(9.2, 14.8, -10.5, -3.85);

// 5-10. 실제 로드뷰 사진 명물: "망월사역 입구" 아래 주차된 빨간 배달통 검은 스쿠터!!
const scooter = new THREE.Group();
scooter.position.set(4.85, 0.14, -3.52);
scooter.rotation.y = -0.22;
scene.add(scooter);
// 차체(검정) + 바퀴 2개 + 핸들 + 빨간 대형 배달통!
addBox(scooter, 1.05, 0.34, 0.36, flatMat('#22262b'), 0, 0.34, 0);
addBox(scooter, 0.34, 0.34, 0.14, flatMat('#16191d'), -0.38, 0.17, 0);
addBox(scooter, 0.34, 0.34, 0.14, flatMat('#16191d'), 0.38, 0.17, 0);
addBox(scooter, 0.14, 0.56, 0.44, flatMat('#262b30'), -0.36, 0.68, 0); // 앞 프론트/핸들
addBox(scooter, 0.48, 0.44, 0.42, flatMat('#c92a2a'), 0.36, 0.72, 0); // 선명한 빨간 배달통!
addBox(scooter, 0.5, 0.06, 0.44, flatMat('#9c1e1e'), 0.36, 0.96, 0);

// 통로 너머 동쪽 평화로에 주차된 승용차 1대 (실제 사진에서 통로 안쪽으로 살짝 보임!)
const farCar = new THREE.Group();
farCar.position.set(1.8, 0.04, -12.2);
scene.add(farCar);
addBox(farCar, 1.3, 0.55, 2.4, flatMat('#c8c4bc'), 0, 0.42, 0);
addBox(farCar, 1.15, 0.42, 1.25, flatMat('#425160'), 0, 0.88, -0.1);

// =========================================================
// 6. 고가 선로 & 지붕 너머를 달리는 1호선 코레일 전철 + 가선주
// =========================================================
const railDeckY = 4.6;
const trackTex = createRailTrackTexture(22, 1);
const trackMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(42, 2.2),
  new THREE.MeshLambertMaterial({ map: trackTex })
);
trackMesh.rotation.x = -Math.PI / 2;
trackMesh.position.set(0, railDeckY, -8.8);
scene.add(trackMesh);
addBox(scene, 42, 0.5, 2.8, flatMat('#8a9099'), 0, railDeckY - 0.26, -8.8);

// 가선주(전철 기둥)
for (const gx of [-10, -2, 6, 14]) {
  addBox(scene, 0.16, 4.2, 0.16, flatMat('#68707a'), gx, railDeckY + 2.1, -10.1);
  addBox(scene, 0.1, 0.1, 3.2, flatMat('#68707a'), gx, railDeckY + 3.9, -8.6);
}

// 1호선 코레일 전철 (4량 편성 — 지붕 너머 상부 승강장에 진입·정차·출발!)
const trainGroup = new THREE.Group();
trainGroup.position.set(-22, railDeckY + 0.04, -8.6);
scene.add(trainGroup);
const carLen = 3.5, carGap = 0.22;
for (let i = 0; i < 4; i++) {
  const cx = (i - 1.5) * (carLen + carGap);
  addBox(trainGroup, carLen, 1.45, 1.1, flatMat('#e8edf2'), cx, 0.82, 0);
  addBox(trainGroup, carLen - 0.1, 0.14, 0.96, flatMat('#a3aab3'), cx, 1.6, 0);
  addBox(trainGroup, carLen + 0.03, 0.24, 1.13, flatMat('#12468a'), cx, 0.54, 0);
  addBox(trainGroup, carLen + 0.03, 0.08, 1.13, flatMat('#d93829'), cx, 0.4, 0);
  for (const wx of [-1.05, -0.35, 0.35, 1.05]) {
    addBox(trainGroup, 0.52, 0.44, 1.14, flatMat('#425b73'), cx + wx, 1.06, 0);
  }
}

// =========================================================
// 7. 실제 로드뷰 가로시설물 (불법주정차 단속 LED 갠트리, 전봇대+변압기, 표지판, 관목 화단, 가로수 열)
// =========================================================
// 7-1. 검은색 "불법주정차 단속지역" 녹색 LED 갠트리 + CCTV! (사진 왼쪽 핵심 랜드마크!)
const gantryGroup = new THREE.Group();
gantryGroup.position.set(-5.8, 0.14, 1.05);
scene.add(gantryGroup);
addBox(gantryGroup, 0.22, 4.45, 0.22, flatMat('#2a3036'), 0, 2.22, 0);
addBox(gantryGroup, 0.16, 0.18, 4.2, flatMat('#2a3036'), 0, 4.3, 2.05); // 도로 위로 뻗는 암
const ledMat = new THREE.MeshBasicMaterial({ map: createLedGantryTexture() });
addBox(gantryGroup, 0.16, 0.46, 2.45, [ledMat, ledMat, flatMat('#1a1f24'), flatMat('#1a1f24'), flatMat('#1a1f24'), flatMat('#1a1f24')],
  0, 3.92, 2.4);
// CCTV 카메라
addBox(gantryGroup, 0.28, 0.2, 0.22, flatMat('#dce0e6'), 0.14, 4.08, 3.85);

// 7-2. 전봇대 + 변압기 3통 + 가로등 + 횡단보도/과속방지턱 표지판 (사진 왼쪽-중앙!)
const poleGroup = new THREE.Group();
poleGroup.position.set(-4.35, 0.14, 0.85);
scene.add(poleGroup);
// 전봇대(노란-검정 위험 띠 하단)
addBox(poleGroup, 0.24, 5.8, 0.24, flatMat('#5e6268'), 0, 2.9, 0);
addBox(poleGroup, 0.27, 0.8, 0.27, flatMat('#e5c038'), 0, 0.85, 0);
addBox(poleGroup, 0.28, 0.16, 0.28, flatMat('#22262b'), 0, 0.65, 0);
addBox(poleGroup, 0.28, 0.16, 0.28, flatMat('#22262b'), 0, 1.0, 0);
// 주상 변압기 3통
for (const [tx, tz] of [[-0.36, 0], [0.36, 0], [0, -0.36]]) {
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.62, 8), flatMat('#b8bec6'));
  tr.position.set(tx, 4.75, tz);
  tr.castShadow = true;
  poleGroup.add(tr);
}
// 가로등 팔
addBox(poleGroup, 0.1, 0.1, 1.5, flatMat('#40464e'), 0, 4.9, 0.7);
const lampBulb = new THREE.MeshLambertMaterial({ color: '#fff3c4', emissive: '#ffd266', emissiveIntensity: 0.3 });
windowMaterials.push(lampBulb);
addBox(poleGroup, 0.28, 0.12, 0.36, lampBulb, 0, 4.82, 1.42);
addNightPointLight(-4.35, 4.5, 2.2, '#ffd67a', 9);

// 횡단보도(파랑) + 과속방지턱(노랑/빨강) 이중 표지판 기둥
const signPost = new THREE.Group();
signPost.position.set(-3.45, 0.14, 0.95);
scene.add(signPost);
addBox(signPost, 0.09, 2.75, 0.09, flatMat('#3c4248'), 0, 1.38, 0);
const cwSignMat = new THREE.MeshLambertMaterial({ map: createCrosswalkSignTexture() });
const bpSignMat = new THREE.MeshLambertMaterial({ map: createBumpSignTexture() });
addBox(signPost, 0.06, 0.52, 0.52, [cwSignMat, cwSignMat, darkBlueTrim, darkBlueTrim, darkBlueTrim, darkBlueTrim], 0, 2.52, 0);
addBox(signPost, 0.06, 0.52, 0.52, [bpSignMat, bpSignMat, darkBlueTrim, darkBlueTrim, darkBlueTrim, darkBlueTrim], 0, 1.94, 0);

// 7-3. 연석 옆 낮은 관목 화단 2개 + 북쪽 가로수 줄지어 선 길 (실제 사진 왼쪽!)
for (const bx of [-7.6, -9.8]) {
  addBox(envGroup, 1.45, 0.24, 0.65, flatMat('#8a8e96'), bx, 0.26, 0.95);
  addBox(envGroup, 1.32, 0.42, 0.55, flatMat('#4e8a38'), bx, 0.52, 0.95);
  addBox(envGroup, 1.05, 0.24, 0.44, flatMat('#64a348'), bx + 0.05, 0.76, 0.95);
}

function addTree(x, z, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, 0.14, z);
  addBox(g, 0.95, 0.1, 0.95, flatMat('#7c8088'), 0, 0.05, 0);
  addBox(g, 0.24 * scale, 1.45 * scale, 0.24 * scale, flatMat('#684a34'), 0, 0.72 * scale, 0);
  addBox(g, 1.65 * scale, 1.0 * scale, 1.65 * scale, flatMat('#458234'), 0, 1.85 * scale, 0);
  addBox(g, 1.3 * scale, 0.78 * scale, 1.3 * scale, flatMat('#5c9c42'), 0.12, 2.38 * scale, 0.08);
  addBox(g, 0.9 * scale, 0.52 * scale, 0.9 * scale, flatMat('#74b552'), -0.08, 2.75 * scale, -0.05);
  scene.add(g);
}
// 북쪽 가로수 열 (사진 왼쪽 배경!)
addTree(-8.4, -0.35, 1.05);
addTree(-11.2, -0.35, 1.1);
addTree(-14.0, -0.35, 1.05);
// 서쪽 보도 가로수
addTree(-5.2, 6.75, 0.95);
addTree(4.3, 6.75, 0.95);

// =========================================================
// 8. 호암로 맞은편 실제 건물들 (서쪽, z = +7.5 ~ +11.8)
//    ※ "역사 정면" 시점에서 호암로를 가리지 않게 카메라 방향에 따라 자동 투명도 또는 적정 스케일 유지!
// =========================================================
const westBuildings = new THREE.Group();
scene.add(westBuildings);

const winMat = new THREE.MeshLambertMaterial({
  map: createWindowTexture(),
  emissive: '#ffdf99',
  emissiveIntensity: 0.14,
});
windowMaterials.push(winMat);

// 8-1. 추산그랑빌 (북서쪽, x = -8.8, z = 9.4): 1층 필로티 주차장 + 2~4층 주황벽돌 + 크림 코너 콰인!
const chusan = new THREE.Group();
chusan.position.set(-8.6, 0.14, 9.6);
westBuildings.add(chusan);
registerCollider(-11.4, -5.8, 7.6, 11.6);

const chBrick = new THREE.MeshLambertMaterial({ map: createChusanBrickTexture(3, 2) });
const creamQuoin = flatMat('#e6dfd0');
// 1층 필로티 기둥 4개 + 안쪽 어두운 주차공간
for (const [cx, cz] of [[-2.3, -1.6], [2.3, -1.6], [-2.3, 1.6], [2.3, 1.6]]) {
  addBox(chusan, 0.55, 2.0, 0.55, flatMat('#c4c7cc'), cx, 1.0, cz);
}
addBox(chusan, 4.2, 1.9, 2.6, flatMat('#363a40'), 0, 0.95, 0.2);
// 2~3층 주황벽돌 + 양쪽 크림 코너 콰인 장식
addBox(chusan, 5.2, 3.2, 3.8, chBrick, 0, 3.6, 0);
addBox(chusan, 0.45, 3.24, 3.88, creamQuoin, -2.45, 3.6, 0);
addBox(chusan, 0.45, 3.24, 3.88, creamQuoin, 2.45, 3.6, 0);
addBox(chusan, 5.3, 0.25, 3.9, creamQuoin, 0, 5.25, 0);
// 창문 (-Z 호암로 정면)
addBox(chusan, 1.35, 0.85, 0.1, winMat, -1.0, 3.0, -1.92);
addBox(chusan, 1.35, 0.85, 0.1, winMat, 1.0, 3.0, -1.92);
addBox(chusan, 1.35, 0.85, 0.1, winMat, -1.0, 4.3, -1.92);
addBox(chusan, 1.35, 0.85, 0.1, winMat, 1.0, 4.3, -1.92);

// 8-2. 양우내안애 팰리스 (서쪽 정면, x = 0.8, z = 9.7):
//      베이지 석재 외벽 + 1층 코너 실제 [BROTHER Café] PC + 초록 캐노피 크로스핏 이가 + 양우 부동산!
const yangwoo = new THREE.Group();
yangwoo.position.set(0.8, 0.14, 9.7);
westBuildings.add(yangwoo);
registerCollider(-2.6, 4.2, 7.6, 11.8);

const beigeStone = new THREE.MeshLambertMaterial({ map: createBeigeStoneTexture(4, 3) });
// 본체 (1층 상가 + 상부 베이지 오피스텔 — 디오라마 시야 균형상 3층 규모로 모델링)
addBox(yangwoo, 6.6, 4.6, 3.8, beigeStone, 0, 2.3, 0);
addBox(yangwoo, 6.72, 0.22, 3.92, flatMat('#bfb6a4'), 0, 4.66, 0);

// 1층 코너 실제 간판: [BROTHER Café] PC (검정 + 금색 테두리, 호암로 쪽 -Z 및 코너 +X)
const pcSignMat = new THREE.MeshLambertMaterial({
  map: createBrotherPcSignTexture(),
  emissive: '#ffd25a',
  emissiveIntensity: 0.18,
});
windowMaterials.push(pcSignMat);
addBox(yangwoo, 4.2, 0.68, 0.14, [blackBaseMat, blackBaseMat, blackBaseMat, blackBaseMat, blackBaseMat, pcSignMat],
  1.1, 1.98, -1.94);
// 1층 쇼윈도
addBox(yangwoo, 3.6, 1.35, 0.1, winMat, 1.1, 0.82, -1.91);
// 상부 주거 창문
for (const wy of [2.95, 3.95]) {
  for (const wx of [-2.0, 0.0, 2.0]) {
    addBox(yangwoo, 1.3, 0.72, 0.1, winMat, wx, wy, -1.91);
  }
}

// 1층 코너 실제 간판 2: 크로스핏 이가 (반투명 초록 캐노피 + 초록 데칼, 동남 모서리)
const greenCanopyMat = new THREE.MeshLambertMaterial({ color: '#45a86b', transparent: true, opacity: 0.72 });
addBox(yangwoo, 1.25, 0.1, 1.6, greenCanopyMat, 3.7, 1.65, -0.7);
addBox(yangwoo, 0.08, 1.65, 0.08, flatMat('#3c444d'), 4.28, 0.82, -1.45);
addBox(yangwoo, 0.08, 1.65, 0.08, flatMat('#3c444d'), 4.28, 0.82, 0.05);
const cfSignMat = new THREE.MeshLambertMaterial({ map: createCrossfitSignTexture() });
addBox(yangwoo, 0.1, 0.45, 1.45, [cfSignMat, cfSignMat, blackBaseMat, blackBaseMat, blackBaseMat, blackBaseMat],
  3.32, 1.1, -0.7);

// 1층 코너 실제 간판 3: 양우 부동산 세로 흰/빨강 간판 (철제 기둥에 부착!)
const realtyMat = new THREE.MeshLambertMaterial({ map: createYangwooRealtyTexture() });
addBox(yangwoo, 0.44, 1.32, 0.08, [blackBaseMat, blackBaseMat, blackBaseMat, blackBaseMat, realtyMat, realtyMat],
  3.85, 1.18, -1.5);

// 북쪽 끝 노란 주차장 차단기 암 (실제 로드뷰!)
addBox(yangwoo, 0.24, 0.78, 0.24, flatMat('#d49a2a'), -3.65, 0.39, -1.65);
addBox(yangwoo, 1.45, 0.08, 0.08, flatMat('#f2ca38'), -4.35, 0.65, -1.65);

// 코너 흰색 '강설용' 제설함
addBox(envGroup, 0.55, 0.46, 0.42, flatMat('#eceee8'), 4.75, 0.37, 7.15);

// 8-3. 신한대학교 벧엘관 (호암로109번길 남쪽 코너, x = 10.6, z = 9.7): 연회색 석재 + 아치형 청록 유리창!
const bethel = new THREE.Group();
bethel.position.set(10.6, 0.14, 9.7);
westBuildings.add(bethel);
registerCollider(7.8, 13.4, 7.6, 11.8);

const bethelWall = new THREE.MeshLambertMaterial({ map: createBethelWallTexture(3, 2) });
addBox(bethel, 5.4, 5.2, 3.8, bethelWall, 0, 2.6, 0);
addBox(bethel, 5.5, 0.24, 3.9, flatMat('#b4b8bf'), 0, 5.26, 0);
// 코너 수직 청록 유리 커튼월 타워
addBox(bethel, 1.25, 5.4, 1.25, curtainWallMat, -2.25, 2.7, -1.45);

// =========================================================
// 9. 호암로를 달리는 의정부 시내버스 (초록색 경기버스)
// =========================================================
const busGroup = new THREE.Group();
busGroup.position.set(-16, 0.04, 4.75);
scene.add(busGroup);

addBox(busGroup, 3.7, 1.4, 1.26, flatMat('#eef2f0'), 0, 0.92, 0);
addBox(busGroup, 3.74, 0.5, 1.29, flatMat('#3c9957'), 0, 0.55, 0);
addBox(busGroup, 3.5, 0.16, 1.06, flatMat('#cfd6db'), 0, 1.68, 0);
for (const wx of [-1.15, -0.38, 0.38, 1.2]) {
  addBox(busGroup, 0.62, 0.46, 1.3, flatMat('#364b5e'), wx, 1.16, 0);
}
addBox(busGroup, 0.08, 0.64, 1.12, flatMat('#2e4254'), 1.86, 1.1, 0);
for (const [bx, bz] of [[-1.1, 0.6], [-1.1, -0.6], [1.1, 0.6], [1.1, -0.6]]) {
  addBox(busGroup, 0.42, 0.42, 0.14, flatMat('#24292e'), bx, 0.21, bz);
}

// =========================================================
// 10. SD 주인공 & 보행자 NPC 3명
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

// 플레이어: 망월사역 출입구 3 앞 십자 보도블록 위에서 시작!
const playerObj = createSDCharacter('#5c94cc', '#6c4329', '#3c414d');
const player = playerObj.root;
player.position.set(1.5, 0.14, -1.6);

const dustRing = new THREE.Mesh(
  new THREE.RingGeometry(0.18, 0.28, 12),
  new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, side: THREE.DoubleSide })
);
dustRing.rotation.x = -Math.PI / 2;
dustRing.position.y = 0.04;
player.add(dustRing);

const npcs = [
  { char: createSDCharacter('#d97b66', '#2c221e', '#343c4a'), x1: -6.5, z1: -0.6, x2: 0.2, z2: -0.6, speed: 0.15, phase: 0.3 },
  { char: createSDCharacter('#67a676', '#4a3222', '#3a3f4a'), x1: -1.5, z1: 0.4, x2: -1.5, z2: 6.8, speed: 0.17, phase: 1.6 },
  { char: createSDCharacter('#d9b65b', '#26211e', '#353a42'), x1: 1.5, z1: -3.2, x2: 1.5, z2: -9.5, speed: 0.14, phase: 2.5 },
];

// =========================================================
// 11. 실제 로드뷰 기반 조사하기(E키) 스팟 6곳
// =========================================================
const interactSpots = [
  {
    x: 1.5, z: -3.2, radius: 2.4,
    label: '망월사역 출입구 3 조사',
    title: '🚆 수도권 전철 1호선 · 망월사역 출입구 3',
    text: '테라코타 주황 격자 패널과 짙은 차콜 외벽이 특징인 신축 망월사역 3번 출구입니다. 정면으로 뚫린 철로 하부 관통 통로를 따라 걸어가면 동쪽 평화로(출입구 6 · 다이소/메가커피 방면)로 바로 이어집니다!',
  },
  {
    x: 4.8, z: -2.8, radius: 2.0,
    label: '망월사역 입구 & 빨간 스쿠터',
    title: '🛵 망월사역 입구 안내판 & 배달 스쿠터',
    text: '2026년 6월 카카오맵 로드뷰에도 딱 이 자리에 세워져 있던 빨간 배달통 스쿠터입니다. 바로 위 파란 안내판이 3번 출구 진입 방향을 알려주고 있습니다.',
  },
  {
    x: -5.4, z: 0.5, radius: 2.4,
    label: '불법주정차 단속 전광판',
    title: '📹 호암로 불법주정차 단속지역 LED 갠트리',
    text: '호암로 북쪽(회룡역·진좌로 방면)을 향해 뻗은 검은색 단속 전광판입니다. 녹색 LED로 "불법주정차 단속지역" 문구가 선명하게 점등되어 있습니다.',
  },
  {
    x: 1.8, z: 6.8, radius: 2.6,
    label: '양우내안애 팰리스 상가 조사',
    title: '🏢 양우내안애 팰리스 (BROTHER Café PC · 크로스핏 이가 · 양우 부동산)',
    text: '호암로 길 건너 맞은편에 자리한 7층 베이지 석재 주상복합입니다. 1층 코너에 검은/금색 간판의 BROTHER Café PC, 초록 캐노피 아래 크로스핏 이가, 그리고 빨간 세로 간판의 양우 부동산(873-8900)이 있습니다.',
  },
  {
    x: -8.2, z: 6.8, radius: 2.6,
    label: '추산그랑빌 조사',
    title: '🧱 추산그랑빌 (호암로 북서측)',
    text: '1층 필로티 주차장 위로 따뜻한 주황빛 벽돌과 크림색 코너 석재 장식이 돋보이는 4층 다세대 건물입니다.',
  },
  {
    x: 7.4, z: 7.2, radius: 2.8,
    label: '호암로109번길 · 신한대 벧엘관',
    title: '🏫 호암로109번길 · 신한대학교 의정부캠퍼스 (벧엘관)',
    text: '양우내안애 팰리스 남쪽 골목으로 들어서면 신한대학교 말씀관·카르멜2관·중앙도서관으로 이어집니다. 코너에 아치형 청록 유리창이 인상적인 벧엘관이 서 있습니다.',
  },
];

// =========================================================
// 12. 픽셀화 + Depth/Normal 1px 아웃라인 포스트프로세싱 (sRGB 보정)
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
        if (dd > 0.0036) depthDiff = max(depthDiff, dd);

        float nd = 1.0 - max(0.0, dot(nC, nN));
        if (nd > 0.35) {
          if (nC.y > 0.65 && dC <= dN + 0.001) highlightEdge = 1.0;
          else normalEdge = 1.0;
        }
      }

      vec3 col = baseCol.rgb;
      if (depthDiff > 0.0) col = mix(col, uOutlineColor, 0.7);
      else if (normalEdge > 0.5) col = mix(col, uOutlineColor, 0.34);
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
// 13. 입력, 시점 전환, 대화창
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
  frustumSize = THREE.MathUtils.clamp(frustumSize + e.deltaY * 0.008, 7.5, 26);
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

const btnPixelOn = document.getElementById('btn-pixel-on');
const btnPixelOff = document.getElementById('btn-pixel-off');
const pixelSlider = document.getElementById('pixel-slider');
const pixelVal = document.getElementById('pixel-val');
const btnOutlineOn = document.getElementById('btn-outline-on');
const btnOutlineOff = document.getElementById('btn-outline-off');
const btnDay = document.getElementById('btn-day');
const btnSunset = document.getElementById('btn-sunset');
const btnNight = document.getElementById('btn-night');
const btnViewStation = document.getElementById('btn-view-station');
const btnViewWest = document.getElementById('btn-view-west');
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
    hemiLight.intensity = 1.16;
    sunLight.color.set('#fffaf0');
    sunLight.intensity = 1.32;
    windowMaterials.forEach((m) => (m.emissiveIntensity = 0.16));
    nightLights.forEach((l) => (l.intensity = 0.3));
    timeLabel.textContent = '10:00';
    weatherLabel.textContent = '맑음';
  } else if (mode === 'sunset') {
    hemiLight.color.set('#ffd2a6');
    hemiLight.groundColor.set('#5e4a56');
    hemiLight.intensity = 0.78;
    sunLight.color.set('#ff8f4a');
    sunLight.intensity = 1.5;
    windowMaterials.forEach((m) => (m.emissiveIntensity = 0.52));
    nightLights.forEach((l) => (l.intensity = 2.2));
    timeLabel.textContent = '17:40';
    weatherLabel.textContent = '노을';
  } else {
    hemiLight.color.set('#3f5b8f');
    hemiLight.groundColor.set('#1a2030');
    hemiLight.intensity = 0.52;
    sunLight.color.set('#84aaff');
    sunLight.intensity = 0.4;
    windowMaterials.forEach((m) => (m.emissiveIntensity = 0.96));
    nightLights.forEach((l) => (l.intensity = 4.2));
    timeLabel.textContent = '21:15';
    weatherLabel.textContent = '야간';
  }
}
btnDay.onclick = () => setTimeOfDay('day');
btnSunset.onclick = () => setTimeOfDay('sunset');
btnNight.onclick = () => setTimeOfDay('night');

btnViewStation.onclick = () => {
  camState.targetAzimuth = Math.PI / 4;
  btnViewStation.classList.add('active');
  btnViewWest.classList.remove('active');
};
btnViewWest.onclick = () => {
  camState.targetAzimuth = -Math.PI * 0.75; // 180도 반대편: 양우내안애/BROTHER PC/추산그랑빌/신한대 벧엘관 정면!
  btnViewWest.classList.add('active');
  btnViewStation.classList.remove('active');
};

document.getElementById('btn-rot-left').onclick = () => (camState.targetAzimuth -= Math.PI / 2);
document.getElementById('btn-rot-right').onclick = () => (camState.targetAzimuth += Math.PI / 2);

// =========================================================
// 14. 메인 루프
// =========================================================
const clock = new THREE.Clock();
let walkPhase = 0;
let stamina = 88;

function canMoveTo(nx, nz) {
  if (nx < -12.5 || nx > 12.5 || nz < -11.2 || nz > 10.2) return false;
  for (const c of colliders) {
    if (nx > c.minX && nx < c.maxX && nz > c.minZ && nz < c.maxZ) return false;
  }
  return true;
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // 1) 1호선 전철 망월사역 진입 -> 정차 -> 출발
  const cycle = elapsed % 18;
  let trainX = 1.5;
  if (cycle < 5.5) {
    const u = cycle / 5.5;
    trainX = -22 + (1.5 - -22) * (1 - Math.pow(1 - u, 3));
    trainMsg.textContent = '1호선 의정부·회룡 방면 열차 진입 중';
    trainDot.style.background = '#f5c73d';
  } else if (cycle < 10.5) {
    trainX = 1.5;
    trainMsg.textContent = '1호선 망월사역 승강장 정차 중';
    trainDot.style.background = '#5ee37d';
  } else if (cycle < 16.0) {
    const u = (cycle - 10.5) / 5.5;
    trainX = 1.5 + (28 - 1.5) * (u * u * u);
    trainMsg.textContent = '1호선 열차 출발 → 다음역 도봉산/회룡';
    trainDot.style.background = '#68a8ff';
  } else {
    trainX = -26;
    trainMsg.textContent = '다음 1호선 열차 진입 대기 중';
    trainDot.style.background = '#9cb0a5';
  }
  trainGroup.position.x = trainX;

  // 2) 의정부 초록 시내버스 운행
  busGroup.position.x += dt * 4.8;
  if (busGroup.position.x > 22) busGroup.position.x = -22;

  // 3) NPC 이동
  for (const n of npcs) {
    const t = (Math.sin(elapsed * n.speed * Math.PI + n.phase) + 1) * 0.5;
    const px = n.char.root.position.x;
    const pz = n.char.root.position.z;
    const nx = n.x1 + (n.x2 - n.x1) * t;
    const nz = n.z1 + (n.z2 - n.z1) * t;
    n.char.root.position.set(nx, 0.14, nz);
    const dx = nx - px, dz = nz - pz;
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

  // 4) 플레이어 이동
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

  // 5) 조사하기 스팟 감지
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

  // 6) 카메라 방향에 따라 앞쪽을 가리는 서쪽 건물(맞은편)은 자동 숨김/표시 처리!
  //    카메라가 +Z 쪽(역사 정면 뷰)에 있을 때, 맞은편 건물 높이가 호암로/횡단보도를 가리지 않도록 깔끔하게!
  camState.azimuth += (camState.targetAzimuth - camState.azimuth) * Math.min(1, dt * 10);
  const cosAz = Math.cos(camState.azimuth);
  westBuildings.visible = cosAz <= 0.15;
  stationGroup.visible = cosAz >= -0.15;

  const targetLook = new THREE.Vector3(player.position.x * 0.85, 1.8, player.position.z * 0.65 - 1.2);
  camState.lookAt.lerp(targetLook, Math.min(1, dt * 6));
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
