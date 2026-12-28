import json
import math
import urllib.request
import urllib.parse

# 망월사역(37.7099, 127.0474) ~ 회룡역(37.7248, 127.0469) 구간
SOUTH = 37.7075
NORTH = 37.7272
WEST  = 127.0415
EAST  = 127.0555

CENTER_LAT = (SOUTH + NORTH) / 2.0
CENTER_LON = (WEST + EAST) / 2.0

# 1 world unit = 4 meters (아기자기한 디오라마 스케일)
METERS_PER_UNIT = 4.0
M_PER_LAT = 111320.0
M_PER_LON = 111320.0 * math.cos(math.radians(CENTER_LAT))

def to_xz(lat, lon):
    x = ((lon - CENTER_LON) * M_PER_LON) / METERS_PER_UNIT
    z = -((lat - CENTER_LAT) * M_PER_LAT) / METERS_PER_UNIT
    return [round(x, 2), round(z, 2)]

query = f"""
[out:json][timeout:60];
(
  way["building"]({SOUTH},{WEST},{NORTH},{EAST});
  way["highway"]({SOUTH},{WEST},{NORTH},{EAST});
  way["railway"]({SOUTH},{WEST},{NORTH},{EAST});
  way["waterway"]({SOUTH},{WEST},{NORTH},{EAST});
  way["natural"="water"]({SOUTH},{WEST},{NORTH},{EAST});
  way["leisure"="park"]({SOUTH},{WEST},{NORTH},{EAST});
  way["landuse"~"grass|forest|meadow|recreation_ground"]({SOUTH},{WEST},{NORTH},{EAST});
  node["railway"="station"]({SOUTH},{WEST},{NORTH},{EAST});
  node["amenity"~"university|school"]({SOUTH},{WEST},{NORTH},{EAST});
  way["amenity"="university"]({SOUTH},{WEST},{NORTH},{EAST});
);
out body;
>;
out skel qt;
"""

endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]

data = None
last_err = None
for url in endpoints:
    try:
        print(f"Fetching OSM data from {url} ...")
        req = urllib.request.Request(
            url,
            data=urllib.parse.urlencode({"data": query}).encode("utf-8"),
            headers={"User-Agent": "UijeongbuIsoGamePrototype/1.0"},
        )
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        print(f"Success! Elements received: {len(data.get('elements', []))}")
        break
    except Exception as e:
        print(f"Failed ({url}): {e}")
        last_err = e

if data is None:
    raise RuntimeError(f"All Overpass endpoints failed: {last_err}")

nodes = {}
for el in data["elements"]:
    if el["type"] == "node":
        nodes[el["id"]] = (el["lat"], el["lon"], el.get("tags", {}))

buildings = []
roads = []
railways = []
waters = []
parks = []
landmarks = []

# 기본 주요 랜드마크 (역 좌표 및 대표 지점)
seen_landmarks = set()

for el in data["elements"]:
    if el["type"] == "node":
        tags = el.get("tags", {})
        name = tags.get("name:ko") or tags.get("name")
        if name and (tags.get("railway") == "station" or tags.get("amenity") == "university"):
            if name not in seen_landmarks:
                seen_landmarks.add(name)
                x, z = to_xz(el["lat"], el["lon"])
                kind = "station" if tags.get("railway") == "station" else "poi"
                landmarks.append({"name": name, "x": x, "z": z, "kind": kind})

for el in data["elements"]:
    if el["type"] != "way":
        continue
    tags = el.get("tags", {})
    nd_ids = el.get("nodes", [])
    pts = []
    for nid in nd_ids:
        if nid in nodes:
            lat, lon, _ = nodes[nid]
            pts.append(to_xz(lat, lon))
    if len(pts) < 2:
        continue

    # 1. 건물
    if "building" in tags and len(pts) >= 4:
        btype = tags.get("building", "yes")
        name = tags.get("name:ko") or tags.get("name") or ""
        levels_raw = tags.get("building:levels")
        levels = None
        if levels_raw:
            try:
                levels = float(levels_raw.split(";")[0])
            except Exception:
                levels = None

        # 용도 분류: apartment, commercial, station, university, house
        cat = "house"
        if btype in ("apartments", "dormitory") or "아파트" in name or "단지" in name or "캐슬" in name or "푸르지오" in name or "현대" in name or "주공" in name or "한신" in name:
            cat = "apartment"
            if levels is None:
                levels = 14
        elif btype in ("train_station", "transportation") or "역" in name:
            cat = "station"
            if levels is None:
                levels = 3
        elif btype in ("university", "school", "college", "public", "civic") or "대학" in name or "학교" in name or "관" in name:
            cat = "public"
            if levels is None:
                levels = 5
        elif btype in ("commercial", "retail", "office") or (levels and levels >= 4):
            cat = "commercial"
            if levels is None:
                levels = 4
        else:
            if levels is None:
                levels = 3

        # 높이 (1층 ≈ 0.85 world unit, 3.4m)
        height = round(max(1.2, min(levels * 0.85, 22.0)), 2)

        # 닫힌 폴리곤의 마지막 중복점 제거
        poly = pts[:-1] if pts[0] == pts[-1] else pts
        if len(poly) >= 3:
            buildings.append({
                "p": poly,
                "h": height,
                "c": cat,
                "n": name,
            })
            if name and ("망월사" in name or "회룡" in name or "신한대" in name) and name not in seen_landmarks:
                cx = round(sum(p[0] for p in poly) / len(poly), 2)
                cz = round(sum(p[1] for p in poly) / len(poly), 2)
                seen_landmarks.add(name)
                landmarks.append({"name": name, "x": cx, "z": cz, "kind": "poi"})
        continue

    # 2. 철도 (1호선, 의정부경전철)
    if "railway" in tags:
        rtype = tags.get("railway")
        if rtype in ("rail", "light_rail", "subway", "monorail"):
            railways.append({
                "p": pts,
                "t": rtype,
                "n": tags.get("name:ko") or tags.get("name") or "",
                "elev": tags.get("bridge") == "yes" or rtype == "light_rail",
            })
        continue

    # 3. 하천 / 수역 (중랑천, 회룡천)
    if tags.get("natural") == "water" or tags.get("waterway") in ("riverbank", "river", "stream"):
        is_poly = (pts[0] == pts[-1] and len(pts) >= 4) or tags.get("natural") == "water" or tags.get("waterway") == "riverbank"
        waters.append({
            "p": pts[:-1] if (is_poly and pts[0] == pts[-1]) else pts,
            "poly": is_poly,
            "w": 8.0 if tags.get("waterway") == "river" else 3.2,
            "n": tags.get("name:ko") or tags.get("name") or "",
        })
        continue

    # 4. 공원 / 녹지
    if tags.get("leisure") == "park" or tags.get("landuse") in ("grass", "forest", "meadow", "recreation_ground"):
        if len(pts) >= 4:
            poly = pts[:-1] if pts[0] == pts[-1] else pts
            if len(poly) >= 3:
                parks.append({"p": poly, "n": tags.get("name:ko") or tags.get("name") or ""})
        continue

    # 5. 도로
    if "highway" in tags:
        htype = tags.get("highway")
        width_map = {
            "trunk": 5.5,
            "primary": 4.8,
            "secondary": 3.8,
            "tertiary": 2.9,
            "residential": 1.9,
            "unclassified": 1.8,
            "service": 1.2,
            "pedestrian": 1.6,
            "footway": 0.85,
            "cycleway": 0.9,
            "path": 0.75,
        }
        if htype in width_map:
            roads.append({
                "p": pts,
                "t": htype,
                "w": width_map[htype],
            })

# 필수 랜드마크 보정 (OSM에 누락되었을 경우 대비)
defaults = [
    ("망월사역 (1호선)", 37.7099, 127.0474, "station"),
    ("회룡역 (1호선·경전철)", 37.7248, 127.0469, "station"),
    ("신한대학교", 37.7109, 127.0454, "poi"),
    ("중랑천", 37.7178, 127.0528, "river"),
]
for dname, lat, lon, kind in defaults:
    if not any(dname.split(" ")[0] in lm["name"] for lm in landmarks):
        x, z = to_xz(lat, lon)
        landmarks.append({"name": dname, "x": x, "z": z, "kind": kind})

min_x, max_z = to_xz(SOUTH, WEST)
max_x, min_z = to_xz(NORTH, EAST)

out = {
    "meta": {
        "area": "의정부시 망월사역 ~ 회룡역",
        "center": [CENTER_LAT, CENTER_LON],
        "bounds": {"minX": min_x, "maxX": max_x, "minZ": min_z, "maxZ": max_z},
        "metersPerUnit": METERS_PER_UNIT,
    },
    "buildings": buildings,
    "roads": roads,
    "railways": railways,
    "waters": waters,
    "parks": parks,
    "landmarks": landmarks,
}

out_path = r"c:\Users\user\Downloads\uijeongbu-iso\map-data.json"
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

print(f"Saved {out_path}")
print(f"Buildings: {len(buildings)}, Roads: {len(roads)}, Railways: {len(railways)}, Waters: {len(waters)}, Parks: {len(parks)}, Landmarks: {len(landmarks)}")
