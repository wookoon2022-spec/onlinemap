import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  createGreenRoofTexture,
  createConcreteRoofTexture,
  createApartmentWallTexture,
  createCommercialWallTexture,
  createBrickHouseWallTexture,
  createPublicWallTexture,
  createStationWallTexture,
  createWaterTexture,
  createCityGroundTexture,
  createParkGrassTexture,
  createRoadTexture,
} from './textures.js';

// =========================================================
// 1. 렌더러 & 2:1 아이소메트릭 직교 카메라
// =========================================================
const app = document.getElementById('app');
const labelsLayer = document.getElementById('labels-layer');

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.classList.add('webgl');
app.insertBefore(renderer.domElement, app.firstChild);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#8ec252');

let frustumSize = 56;
const aspect = window.innerWidth / window.innerHeight;
const camera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  1,
  600
);

const camState = {
  targetAzimuth: Math.PI / 4,
  azimuth: Math.PI / 4,
  elevation: Math.PI / 6, // 정통 2:1 픽셀아트 30도
  distance: 180,
  lookAt: new THREE.Vector3(-24, 2, 195), // 시작 위치: 망월사역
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
// 2. 조명 (플레이어 주변을 따라다니는 그림자 포함)
// =========================================================
const hemiLight = new THREE.HemisphereLight('#ffffff', '#94a68e', 1.12);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fffaf0', 1.32);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 260;
const sBound = 80;
sunLight.shadow.camera.left = -sBound;
sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound;
sunLight.shadow.camera.bottom = -sBound;
sunLight.shadow.bias = -0.0012;
scene.add(sunLight);
scene.add(sunLight.target);

const sunOffset = new THREE.Vector3(38, 95, 58);

// =========================================================
// 3. 폴리곤/리본 Geometry 빌더 (배치 병합용)
// =========================================================
function buildBuildingParts(poly, height) {
  // 2D (x, z) -> Shape(x, -z) 후 rotateX(-PI/2) 하면 (x, 0, z)
  const shape = new THREE.Shape();
  for (let i = 0; i < poly.length; i++) {
    const [x, z] = poly[i];
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  }
  shape.closePath();

  // 옥상
  const roofGeo = new THREE.ShapeGeometry(shape);
  roofGeo.rotateX(-Math.PI / 2);
  roofGeo.translate(0, height, 0);

  // 벽면 (ExtrudeGeometry 대신 직접 쿼드 생성 -> UV가 높이/둘레에 딱 맞게 매핑됨!)
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  let vIdx = 0;

  // 폴리곤 와인딩(CCW/CW) 확인: Shoelace in XZ
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, z1] = poly[i];
    const [x2, z2] = poly[(i + 1) % poly.length];
    area += x1 * z2 - x2 * z1;
  }
  const reverse = area > 0;

  for (let i = 0; i < poly.length; i++) {
    const p1 = poly[i];
    const p2 = poly[(i + 1) % poly.length];
    const [ax, az] = reverse ? p2 : p1;
    const [bx, bz] = reverse ? p1 : p2;

    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;

    // 바깥쪽 법선
    const nx = dz / len;
    const nz = -dx / len;

    positions.push(
      ax, 0, az,
      bx, 0, bz,
      bx, height, bz,
      ax, height, az
    );
    normals.push(
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz
    );
    uvs.push(
      0, 0,
      len, 0,
      len, height,
      0, height
    );
    indices.push(vIdx, vIdx + 1, vIdx + 2, vIdx, vIdx + 2, vIdx + 3);
    vIdx += 4;
  }

  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  wallGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  wallGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  wallGeo.setIndex(indices);

  return { wallGeo, roofGeo };
}

function buildRibbonGeo(pts, width, y) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  let vIdx = 0;
  let distAcc = 0;
  const hw = width * 0.5;

  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;

    const px = (-dz / len) * hw;
    const pz = (dx / len) * hw;

    positions.push(
      x1 + px, y, z1 + pz,
      x1 - px, y, z1 - pz,
      x2 - px, y, z2 - pz,
      x2 + px, y, z2 + pz
    );
    normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
    uvs.push(0, distAcc, width, distAcc, width, distAcc + len, 0, distAcc + len);
    indices.push(vIdx, vIdx + 1, vIdx + 2, vIdx, vIdx + 2, vIdx + 3);
    vIdx += 4;
    distAcc += len;
  }

  if (positions.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function buildFlatPolyGeo(poly, y) {
  const shape = new THREE.Shape();
  for (let i = 0; i < poly.length; i++) {
    const [x, z] = poly[i];
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  }
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, y, 0);
  return geo;
}

function safeMerge(geos) {
  const valid = geos.filter((g) => g && g.attributes.position && g.attributes.position.count > 0);
  if (valid.length === 0) return null;
  const normalized = valid.map((g) => (g.index ? g.toNonIndexed() : g));
  return mergeGeometries(normalized, false);
}

// =========================================================
// 4. SD 주인공 캐릭터 & 움직이는 1호선·의정부경전철
// =========================================================
const player = new THREE.Group();
player.position.set(-24, 0.25, 197); // 망월사역 앞 시작
scene.add(player);

const playerBody = new THREE.Group();
player.add(playerBody);

function addPart(parent, w, h, d, color, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color })
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

const pShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.6, 12),
  new THREE.MeshBasicMaterial({ color: '#1b2229', transparent: true, opacity: 0.4 })
);
pShadow.rotation.x = -Math.PI / 2;
pShadow.position.y = 0.04;
player.add(pShadow);

// 도시 스케일에 맞춰 살짝 도드라지는 SD 캐릭터 (높이 약 2.4 units)
const legL = addPart(playerBody, 0.28, 0.55, 0.28, '#363d4a', -0.2, 0.35, 0);
const legR = addPart(playerBody, 0.28, 0.55, 0.28, '#363d4a', 0.2, 0.35, 0);
addPart(playerBody, 0.72, 0.72, 0.45, '#5996cf', 0, 0.98, 0);
addPart(playerBody, 0.26, 0.68, 0.48, '#f5f2ea', 0, 0.98, 0.01);
addPart(playerBody, 0.9, 0.84, 0.84, '#f6d4b8', 0, 1.76, 0);
addPart(playerBody, 0.98, 0.46, 0.94, '#6b4228', 0, 2.08, -0.04);
addPart(playerBody, 0.12, 0.16, 0.06, '#1c1816', -0.18, 1.74, 0.43);
addPart(playerBody, 0.12, 0.16, 0.06, '#1c1816', 0.18, 1.74, 0.43);

// 1호선 전철 (코레일 딥블루 + 흰색 4량 편성)
function createTrain(cars, bodyColor, stripeColor, lengthPerCar, width, height) {
  const g = new THREE.Group();
  const gap = 0.35;
  const total = cars * lengthPerCar + (cars - 1) * gap;
  for (let i = 0; i < cars; i++) {
    const zOff = -total / 2 + lengthPerCar / 2 + i * (lengthPerCar + gap);
    addPart(g, width, height, lengthPerCar, bodyColor, 0, height / 2, zOff);
    addPart(g, width + 0.06, height * 0.26, lengthPerCar + 0.04, stripeColor, 0, height * 0.38, zOff);
    addPart(g, width + 0.05, height * 0.28, lengthPerCar * 0.86, '#3b5166', 0, height * 0.68, zOff);
  }
  scene.add(g);
  return g;
}

const line1Train = createTrain(4, '#eef2f5', '#1d4d99', 4.6, 1.6, 1.85);
const uTrain = createTrain(2, '#f5f4f0', '#f0861a', 3.4, 1.35, 1.6);

let line1Path = [[-24.5, 250], [-24.5, -250]];
let uLightRailPath = [[-28, -210], [98, -268]];

// =========================================================
// 5. OSM 실측 의정부 데이터 로딩 & 도시 빌드
// =========================================================
let mapData = null;
const buildingMaterials = []; // 밤 조명 제어용
const landmarkEls = [];

const minimapCanvas = document.getElementById('minimap-canvas');
const mmCtx = minimapCanvas.getContext('2d');
let minimapBaseImg = null;

function worldToMini(x, z) {
  const b = mapData.meta.bounds;
  const u = (x - b.minX) / (b.maxX - b.minX);
  const v = (z - b.minZ) / (b.maxZ - b.minZ);
  return [u * minimapCanvas.width, v * minimapCanvas.height];
}

function miniToWorld(mx, my) {
  const b = mapData.meta.bounds;
  const x = b.minX + (mx / minimapCanvas.width) * (b.maxX - b.minX);
  const z = b.minZ + (my / minimapCanvas.height) * (b.maxZ - b.minZ);
  return [x, z];
}

function renderMinimapBase() {
  const w = minimapCanvas.width;
  const h = minimapCanvas.height;
  mmCtx.fillStyle = '#384742';
  mmCtx.fillRect(0, 0, w, h);

  // 공원
  mmCtx.fillStyle = '#5c9148';
  for (const pk of mapData.parks) {
    mmCtx.beginPath();
    pk.p.forEach(([x, z], idx) => {
      const [mx, my] = worldToMini(x, z);
      if (idx === 0) mmCtx.moveTo(mx, my);
      else mmCtx.lineTo(mx, my);
    });
    mmCtx.closePath();
    mmCtx.fill();
  }

  // 하천 (중랑천/회룡천)
  mmCtx.fillStyle = '#4ea2d4';
  mmCtx.strokeStyle = '#4ea2d4';
  for (const wt of mapData.waters) {
    mmCtx.beginPath();
    wt.p.forEach(([x, z], idx) => {
      const [mx, my] = worldToMini(x, z);
      if (idx === 0) mmCtx.moveTo(mx, my);
      else mmCtx.lineTo(mx, my);
    });
    if (wt.poly) {
      mmCtx.closePath();
      mmCtx.fill();
    } else {
      mmCtx.lineWidth = wt.w > 5 ? 5 : 2;
      mmCtx.stroke();
    }
  }

  // 도로
  mmCtx.strokeStyle = '#7b848c';
  for (const rd of mapData.roads) {
    if (rd.w < 1.5) continue;
    mmCtx.lineWidth = rd.w > 3.5 ? 2.2 : 1;
    mmCtx.beginPath();
    rd.p.forEach(([x, z], idx) => {
      const [mx, my] = worldToMini(x, z);
      if (idx === 0) mmCtx.moveTo(mx, my);
      else mmCtx.lineTo(mx, my);
    });
    mmCtx.stroke();
  }

  // 철도 (1호선 파랑, 경전철 주황)
  for (const rl of mapData.railways) {
    mmCtx.strokeStyle = rl.t === 'light_rail' ? '#f5952c' : '#4a8fe8';
    mmCtx.lineWidth = 2;
    mmCtx.beginPath();
    rl.p.forEach(([x, z], idx) => {
      const [mx, my] = worldToMini(x, z);
      if (idx === 0) mmCtx.moveTo(mx, my);
      else mmCtx.lineTo(mx, my);
    });
    mmCtx.stroke();
  }

  // 건물 점
  mmCtx.fillStyle = '#c8c4bc';
  for (const b of mapData.buildings) {
    const cx = b.p.reduce((s, p) => s + p[0], 0) / b.p.length;
    const cz = b.p.reduce((s, p) => s + p[1], 0) / b.p.length;
    const [mx, my] = worldToMini(cx, cz);
    mmCtx.fillRect(Math.round(mx) - 1, Math.round(my) - 1, 2, 2);
  }

  // 역 마커
  for (const lm of mapData.landmarks) {
    if (lm.kind !== 'station') continue;
    const [mx, my] = worldToMini(lm.x, lm.z);
    mmCtx.fillStyle = '#ffffff';
    mmCtx.fillRect(mx - 3, my - 3, 6, 6);
    mmCtx.fillStyle = '#1d56b0';
    mmCtx.fillRect(mx - 2, my - 2, 4, 4);
  }

  minimapBaseImg = mmCtx.getImageData(0, 0, w, h);
}

async function initCity() {
  const resp = await fetch('./map-data.json');
  mapData = await resp.json();

  const b = mapData.meta.bounds;
  const spanX = b.maxX - b.minX + 120;
  const spanZ = b.maxZ - b.minZ + 120;

  // 기본 도시 지반
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(spanX, spanZ),
    new THREE.MeshLambertMaterial({ map: createCityGroundTexture() })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 공원 / 녹지
  const parkGeos = mapData.parks.map((pk) => buildFlatPolyGeo(pk.p, 0.04));
  const mergedParks = safeMerge(parkGeos);
  if (mergedParks) {
    const parkMesh = new THREE.Mesh(
      mergedParks,
      new THREE.MeshLambertMaterial({ map: createParkGrassTexture() })
    );
    parkMesh.receiveShadow = true;
    scene.add(parkMesh);
  }

  // 하천 (중랑천 / 회룡천)
  const waterGeos = [];
  for (const wt of mapData.waters) {
    if (wt.poly) waterGeos.push(buildFlatPolyGeo(wt.p, 0.08));
    else waterGeos.push(buildRibbonGeo(wt.p, wt.w, 0.08));
  }
  const mergedWater = safeMerge(waterGeos);
  const waterTex = createWaterTexture();
  if (mergedWater) {
    const waterMesh = new THREE.Mesh(
      mergedWater,
      new THREE.MeshLambertMaterial({ map: waterTex })
    );
    waterMesh.receiveShadow = true;
    scene.add(waterMesh);
  }
  window.__waterTex = waterTex;

  // 도로 (대도로 / 일반도로 / 보행로)
  const mainRoadGeos = [];
  const localRoadGeos = [];
  const footGeos = [];
  for (const rd of mapData.roads) {
    const y = rd.w >= 3.5 ? 0.14 : rd.w >= 1.5 ? 0.12 : 0.10;
    const g = buildRibbonGeo(rd.p, rd.w, y);
    if (!g) continue;
    if (rd.w >= 3.5) mainRoadGeos.push(g);
    else if (rd.w >= 1.5) localRoadGeos.push(g);
    else footGeos.push(g);
  }

  const roadTex = createRoadTexture();
  const mainRoadMerged = safeMerge(mainRoadGeos);
  if (mainRoadMerged) {
    const m = new THREE.Mesh(mainRoadMerged, new THREE.MeshLambertMaterial({ map: roadTex }));
    m.receiveShadow = true;
    scene.add(m);
  }
  const localRoadMerged = safeMerge(localRoadGeos);
  if (localRoadMerged) {
    const m = new THREE.Mesh(localRoadMerged, new THREE.MeshLambertMaterial({ color: '#616670' }));
    m.receiveShadow = true;
    scene.add(m);
  }
  const footMerged = safeMerge(footGeos);
  if (footMerged) {
    const m = new THREE.Mesh(footMerged, new THREE.MeshLambertMaterial({ color: '#b4afa8' }));
    m.receiveShadow = true;
    scene.add(m);
  }

  // 철도 (1호선 경원선 + 의정부경전철 고가선로)
  const railGeos = [];
  const lightRailGeos = [];
  const pillarGeos = [];
  let bestLine1 = null;
  let bestLight = null;

  for (const rl of mapData.railways) {
    if (rl.t === 'light_rail') {
      const g = buildRibbonGeo(rl.p, 1.9, 3.6);
      if (g) lightRailGeos.push(g);
      // 고가 교각 기둥
      for (let i = 0; i < rl.p.length; i += 3) {
        const [px, pz] = rl.p[i];
        const col = new THREE.BoxGeometry(0.9, 3.6, 0.9);
        col.translate(px, 1.8, pz);
        pillarGeos.push(col);
      }
      if (!bestLight || rl.p.length > bestLight.length) bestLight = rl.p;
    } else {
      const g = buildRibbonGeo(rl.p, 2.2, 0.24);
      if (g) railGeos.push(g);
      if (!bestLine1 || rl.p.length > bestLine1.length) bestLine1 = rl.p;
    }
  }
  if (bestLine1 && bestLine1.length >= 2) line1Path = bestLine1;
  if (bestLight && bestLight.length >= 2) uLightRailPath = bestLight;

  const railMerged = safeMerge(railGeos);
  if (railMerged) {
    const m = new THREE.Mesh(railMerged, new THREE.MeshLambertMaterial({ color: '#5b5652' }));
    m.receiveShadow = true;
    scene.add(m);
  }
  const lightRailMerged = safeMerge(lightRailGeos);
  if (lightRailMerged) {
    const m = new THREE.Mesh(lightRailMerged, new THREE.MeshLambertMaterial({ color: '#c4c8cf' }));
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  }
  const pillarMerged = safeMerge(pillarGeos);
  if (pillarMerged) {
    const m = new THREE.Mesh(pillarMerged, new THREE.MeshLambertMaterial({ color: '#9ea4ad' }));
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  }

  // 건물 1,046채 카테고리별 병합
  const buckets = {
    apartment: { walls: [], roofs: [] },
    commercial: { walls: [], roofs: [] },
    house: { walls: [], roofs: [] },
    public: { walls: [], roofs: [] },
    station: { walls: [], roofs: [] },
  };

  for (const bld of mapData.buildings) {
    const { wallGeo, roofGeo } = buildBuildingParts(bld.p, bld.h);
    const cat = buckets[bld.c] ? bld.c : 'house';
    buckets[cat].walls.push(wallGeo);
    buckets[cat].roofs.push(roofGeo);
  }

  const wallMats = {
    apartment: new THREE.MeshLambertMaterial({ map: createApartmentWallTexture(), emissive: '#ffcf78', emissiveIntensity: 0 }),
    commercial: new THREE.MeshLambertMaterial({ map: createCommercialWallTexture(), emissive: '#ffcf78', emissiveIntensity: 0 }),
    house: new THREE.MeshLambertMaterial({ map: createBrickHouseWallTexture(), emissive: '#ffcf78', emissiveIntensity: 0 }),
    public: new THREE.MeshLambertMaterial({ map: createPublicWallTexture(), emissive: '#ffd98a', emissiveIntensity: 0 }),
    station: new THREE.MeshLambertMaterial({ map: createStationWallTexture(), emissive: '#ffe099', emissiveIntensity: 0.08 }),
  };
  const roofMats = {
    apartment: new THREE.MeshLambertMaterial({ map: createConcreteRoofTexture() }),
    commercial: new THREE.MeshLambertMaterial({ map: createGreenRoofTexture() }), // 한국 상가 초록 우레탄 옥상!
    house: new THREE.MeshLambertMaterial({ map: createGreenRoofTexture() }),      // 한국 빌라 초록 옥상!
    public: new THREE.MeshLambertMaterial({ map: createConcreteRoofTexture() }),
    station: new THREE.MeshLambertMaterial({ map: createConcreteRoofTexture() }),
  };

  for (const cat of Object.keys(buckets)) {
    buildingMaterials.push(wallMats[cat]);
    const wGeo = safeMerge(buckets[cat].walls);
    if (wGeo) {
      const mesh = new THREE.Mesh(wGeo, wallMats[cat]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
    const rGeo = safeMerge(buckets[cat].roofs);
    if (rGeo) {
      const mesh = new THREE.Mesh(rGeo, roofMats[cat]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
  }

  // 주요 랜드마크 3D 라벨 생성 (중복 제거)
  const shown = new Set();
  for (const lm of mapData.landmarks) {
    const shortKey = lm.name.slice(0, 3);
    if (shown.has(shortKey)) continue;
    shown.add(shortKey);

    const el = document.createElement('div');
    el.className = `poi-label ${lm.kind}`;
    el.textContent = lm.name;
    labelsLayer.appendChild(el);
    landmarkEls.push({ el, pos: new THREE.Vector3(lm.x, 8, lm.z), name: lm.name });
  }

  document.getElementById('area-stats').textContent =
    `건물 ${mapData.buildings.length}채 · 도로 ${mapData.roads.length}개`;

  renderMinimapBase();
  warpToKeyword('망월사');
}

function warpToKeyword(keyword) {
  if (!mapData) return;
  const lm = mapData.landmarks.find((l) => l.name.includes(keyword));
  if (!lm) return;
  player.position.set(lm.x, 0.25, lm.z);
  camState.lookAt.set(lm.x, 2, lm.z);
  document.getElementById('pos-status').textContent = `${lm.name} 인근`;
}

document.querySelectorAll('[data-warp]').forEach((btn) => {
  btn.onclick = () => warpToKeyword(btn.dataset.warp);
});

minimapCanvas.addEventListener('click', (e) => {
  if (!mapData) return;
  const rect = minimapCanvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * minimapCanvas.width;
  const my = ((e.clientY - rect.top) / rect.height) * minimapCanvas.height;
  const [wx, wz] = miniToWorld(mx, my);
  player.position.set(wx, 0.25, wz);
  camState.lookAt.set(wx, 2, wz);
  document.getElementById('pos-status').textContent = `이동됨 (${Math.round(wx)}, ${Math.round(wz)})`;
});

// =========================================================
// 6. 픽셀화 + Depth/Normal 1px 아웃라인 포스트프로세싱
// =========================================================
const renderState = { pixelEnabled: true, pixelSize: 2 };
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
    uOutlineColor: { value: new THREE.Color('#1c222b') },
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
    uniform vec3 uOutlineColor;
    varying vec2 vUv;

    float getDepth(vec2 uv) { return texture2D(tDepth, uv).r; }
    vec3 getNormal(vec2 uv) { return texture2D(tNormal, uv).rgb * 2.0 - 1.0; }

    void main() {
      vec4 baseCol = texture2D(tColor, vUv);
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
        if (dd > 0.0022) depthDiff = max(depthDiff, dd);

        float nd = 1.0 - max(0.0, dot(nC, nN));
        if (nd > 0.35) {
          if (nC.y > 0.65 && dC <= dN + 0.0008) highlightEdge = 1.0;
          else normalEdge = 1.0;
        }
      }

      vec3 col = baseCol.rgb;
      if (depthDiff > 0.0) col = mix(col, uOutlineColor, 0.68);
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
// 7. 입력 & UI 컨트롤
// =========================================================
const keys = {};
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k === 'q') camState.targetAzimuth -= Math.PI / 2;
  if (k === 'e') camState.targetAzimuth += Math.PI / 2;
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

window.addEventListener('wheel', (e) => {
  frustumSize = THREE.MathUtils.clamp(frustumSize + e.deltaY * 0.035, 22, 130);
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

const btnDay = document.getElementById('btn-day');
const btnSunset = document.getElementById('btn-sunset');
const btnNight = document.getElementById('btn-night');
const timeLabel = document.getElementById('time-label');

function setTimeOfDay(mode) {
  btnDay.classList.toggle('active', mode === 'day');
  btnSunset.classList.toggle('active', mode === 'sunset');
  btnNight.classList.toggle('active', mode === 'night');
  if (mode === 'day') {
    hemiLight.color.set('#ffffff');
    hemiLight.groundColor.set('#94a68e');
    hemiLight.intensity = 1.12;
    sunLight.color.set('#fffaf0');
    sunLight.intensity = 1.32;
    buildingMaterials.forEach((m) => (m.emissiveIntensity = 0));
    timeLabel.textContent = '10:00 맑음';
  } else if (mode === 'sunset') {
    hemiLight.color.set('#ffd2a6');
    hemiLight.groundColor.set('#5e4a56');
    hemiLight.intensity = 0.78;
    sunLight.color.set('#ff8f4a');
    sunLight.intensity = 1.45;
    buildingMaterials.forEach((m) => (m.emissiveIntensity = 0.14));
    timeLabel.textContent = '17:45 노을';
  } else {
    hemiLight.color.set('#446094');
    hemiLight.groundColor.set('#1c2233');
    hemiLight.intensity = 0.55;
    sunLight.color.set('#8aaeff');
    sunLight.intensity = 0.42;
    buildingMaterials.forEach((m) => (m.emissiveIntensity = 0.34));
    timeLabel.textContent = '21:30 야간';
  }
}
btnDay.onclick = () => setTimeOfDay('day');
btnSunset.onclick = () => setTimeOfDay('sunset');
btnNight.onclick = () => setTimeOfDay('night');

document.getElementById('btn-rot-left').onclick = () => (camState.targetAzimuth -= Math.PI / 2);
document.getElementById('btn-rot-right').onclick = () => (camState.targetAzimuth += Math.PI / 2);
document.getElementById('btn-rot-reset').onclick = () => (camState.targetAzimuth = Math.PI / 4);

// 경로 위 열차 이동 헬퍼
function placeAlongPath(mesh, path, tNorm, y) {
  if (!path || path.length < 2) return;
  const segCount = path.length - 1;
  const f = tNorm * segCount;
  const idx = Math.min(segCount - 1, Math.floor(f));
  const localT = f - idx;
  const [x1, z1] = path[idx];
  const [x2, z2] = path[idx + 1];
  mesh.position.set(x1 + (x2 - x1) * localT, y, z1 + (z2 - z1) * localT);
  mesh.rotation.y = Math.atan2(x2 - x1, z2 - z1);
}

// =========================================================
// 8. 메인 루프
// =========================================================
const clock = new THREE.Clock();
let walkPhase = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // 중랑천 물결 흐름
  if (window.__waterTex) {
    window.__waterTex.offset.y = (elapsed * 0.08) % 1;
  }

  // 1호선 & 의정부경전철 왕복 운행
  const t1 = (Math.sin(elapsed * 0.14) + 1) * 0.5;
  const t2 = (Math.sin(elapsed * 0.22 + 1.2) + 1) * 0.5;
  placeAlongPath(line1Train, line1Path, t1, 0.35);
  placeAlongPath(uTrain, uLightRailPath, t2, 3.75);

  // 캐릭터 이동
  let ix = 0, iz = 0;
  if (keys['w'] || keys['arrowup']) iz -= 1;
  if (keys['s'] || keys['arrowdown']) iz += 1;
  if (keys['a'] || keys['arrowleft']) ix -= 1;
  if (keys['d'] || keys['arrowright']) ix += 1;

  if (ix !== 0 || iz !== 0) {
    const len = Math.hypot(ix, iz);
    ix /= len; iz /= len;
    const sinA = Math.sin(camState.azimuth);
    const cosA = Math.cos(camState.azimuth);
    const vx = ix * cosA + iz * sinA;
    const vz = -ix * sinA + iz * cosA;
    const speed = keys['shift'] ? 36 : 16;

    player.position.x += vx * speed * dt;
    player.position.z += vz * speed * dt;
    if (mapData) {
      const b = mapData.meta.bounds;
      player.position.x = THREE.MathUtils.clamp(player.position.x, b.minX, b.maxX);
      player.position.z = THREE.MathUtils.clamp(player.position.z, b.minZ, b.maxZ);
    }
    playerBody.rotation.y = Math.atan2(vx, vz);
    walkPhase += dt * (keys['shift'] ? 18 : 11);
    legL.rotation.x = Math.sin(walkPhase) * 0.65;
    legR.rotation.x = -Math.sin(walkPhase) * 0.65;
    playerBody.position.y = Math.abs(Math.sin(walkPhase)) * 0.18;
  } else {
    legL.rotation.x *= 0.8;
    legR.rotation.x *= 0.8;
    playerBody.position.y *= 0.8;
  }

  // 카메라가 플레이어 추적 + 그림자 영역도 추적
  camState.lookAt.lerp(new THREE.Vector3(player.position.x, 2, player.position.z), Math.min(1, dt * 8));
  camState.azimuth += (camState.targetAzimuth - camState.azimuth) * Math.min(1, dt * 10);
  updateCameraTransform();

  sunLight.target.position.copy(camState.lookAt);
  sunLight.position.copy(camState.lookAt).add(sunOffset);

  // 랜드마크 라벨 2D 투영 업데이트
  const hw = window.innerWidth / 2;
  const hh = window.innerHeight / 2;
  for (const item of landmarkEls) {
    const v = item.pos.clone().project(camera);
    const sx = (v.x * hw) + hw;
    const sy = -(v.y * hh) + hh;
    const visible = sx > -40 && sx < window.innerWidth + 40 && sy > -20 && sy < window.innerHeight + 20;
    item.el.style.display = visible ? 'block' : 'none';
    if (visible) {
      item.el.style.left = `${sx}px`;
      item.el.style.top = `${sy}px`;
    }
  }

  // 미니맵 플레이어 위치 갱신
  if (minimapBaseImg && mapData) {
    mmCtx.putImageData(minimapBaseImg, 0, 0);
    const [mx, my] = worldToMini(player.position.x, player.position.z);
    mmCtx.fillStyle = '#ffffff';
    mmCtx.fillRect(mx - 4, my - 4, 8, 8);
    mmCtx.fillStyle = '#ff4242';
    mmCtx.fillRect(mx - 3, my - 3, 6, 6);
  }

  // 2-Pass 픽셀 + 1px 아웃라인 렌더
  renderer.setRenderTarget(colorTarget);
  renderer.render(scene, camera);

  scene.overrideMaterial = normalOverrideMat;
  renderer.setRenderTarget(normalTarget);
  renderer.render(scene, camera);
  scene.overrideMaterial = null;

  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}

initCity();
animate();
