// MapView.jsx
// Cài đặt trước: npm install maplibre-gl
//
// Dùng: <MapView /> trong App.jsx

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

const BASE_URL = "https://gateway.datviet.ai/api/tiles";

// ⚠️ Cần xác định đúng tên source-layer thật bằng Maputnik (xem README.md)
const SOURCE_LAYER_BASEMAP = "default";
const SOURCE_LAYER_QUYHOACH = "default";
const FIELD_LOAI_DAT = "loai_dat";

export default function MapView() {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          "basemap-hanoi": {
            type: "vector",
            tiles: [`${BASE_URL}/basemap-hanoi/{z}/{x}/{y}.pbf`],
            minzoom: 0,
            maxzoom: 14,
          },
          "hanoi-quyhoach": {
            type: "vector",
            tiles: [`${BASE_URL}/hanoi/{z}/{x}/{y}.pbf`],
            minzoom: 0,
            maxzoom: 14,
          },
        },
        layers: [
          { id: "bg", type: "background", paint: { "background-color": "#eef2f5" } },
          {
            id: "basemap-fill",
            type: "fill",
            source: "basemap-hanoi",
            "source-layer": SOURCE_LAYER_BASEMAP,
            paint: { "fill-color": "#e0e0e0", "fill-opacity": 0.6 },
          },
          {
            id: "basemap-line",
            type: "line",
            source: "basemap-hanoi",
            "source-layer": SOURCE_LAYER_BASEMAP,
            paint: { "line-color": "#999", "line-width": 0.5 },
          },
          {
            id: "quyhoach-fill",
            type: "fill",
            source: "hanoi-quyhoach",
            "source-layer": SOURCE_LAYER_QUYHOACH,
            paint: {
              "fill-color": [
                "match",
                ["get", FIELD_LOAI_DAT],
                "DAT_O", "#ffd54f",
                "DAT_CAY_XANH", "#66bb6a",
                "DAT_GIAO_THONG", "#bdbdbd",
                "DAT_CONG_CONG", "#ef5350",
                "DAT_THUONG_MAI", "#42a5f5",
                "#cccccc",
              ],
              "fill-opacity": 0.55,
            },
          },
          {
            id: "quyhoach-line",
            type: "line",
            source: "hanoi-quyhoach",
            "source-layer": SOURCE_LAYER_QUYHOACH,
            paint: { "line-color": "#333333", "line-width": 0.6 },
          },
        ],
      },
      center: [105.8342, 21.0278],
      zoom: 12,
    });

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl(), "top-right");

    map.on("click", (e) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ["quyhoach-fill", "basemap-fill"].filter((id) => map.getLayer(id)),
      });
      if (features.length) {
        console.log("Feature properties:", features[0].properties, "source-layer:", features[0].sourceLayer);
      }
    });

    return () => map.remove();
  }, []);

  return <div ref={mapContainer} style={{ width: "100%", height: "100vh" }} />;
}
