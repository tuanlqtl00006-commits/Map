// inspect-pbf.js
// Dùng để xem bên trong 1 file .pbf có những source-layer nào và field gì.
//
// Cài đặt:
//   npm install pbf @mapbox/vector-tile
//
// Cách dùng:
//   1) Tải 1 file tile mẫu về, ví dụ:
//      curl "https://gateway.datviet.ai/api/tiles/hanoi/13/6503/3608.pbf" -o tile.pbf
//   2) Chạy: node inspect-pbf.js tile.pbf

const fs = require("fs");
const Pbf = require("pbf");
const { VectorTile } = require("@mapbox/vector-tile");

const filePath = process.argv[2] || "tile.pbf";

if (!fs.existsSync(filePath)) {
  console.error(`Không tìm thấy file: ${filePath}`);
  console.error("Tải file mẫu bằng lệnh:");
  console.error(`  curl "https://gateway.datviet.ai/api/tiles/hanoi/13/6503/3608.pbf" -o tile.pbf`);
  process.exit(1);
}

const data = fs.readFileSync(filePath);
const tile = new VectorTile(new Pbf(data));

const layerNames = Object.keys(tile.layers);
console.log("=== Danh sách source-layer trong file .pbf ===");
console.log(layerNames);

layerNames.forEach((name) => {
  const layer = tile.layers[name];
  console.log(`\n--- Layer: "${name}" (${layer.length} features) ---`);
  if (layer.length > 0) {
    const feature = layer.feature(0);
    console.log("Properties mẫu (feature #0):", feature.properties);
    console.log("Geometry type:", feature.type); // 1=Point, 2=LineString, 3=Polygon
  }
});
