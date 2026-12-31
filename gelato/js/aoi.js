// Generic — fetches city boundary from Nominatim, falls back to local GeoJSON

async function fetchNominatim(cityName) {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&polygon_geojson=1&limit=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
    const data = await res.json();
    if (!data.length) throw new Error(`Nominatim: no result for "${cityName}"`);
    return data[0];
}

async function loadFallback(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Fallback fetch failed: ${path} (${res.status})`);
    return {
        geojson: await res.json(),
        lat: null,  // not needed — we derive center from the ring
        lon: null
    };
}

function geojsonToPolygon(geojson) {
    // Nominatim returns a Feature; unwrap to geometry
    if (geojson.type === "Feature") geojson = geojson.geometry;
    let ring;
    if (geojson.type === "Polygon") {
        ring = geojson.coordinates[0];
    } else if (geojson.type === "MultiPolygon") {
        ring = geojson.coordinates[0][0];
    } else {
        throw new Error(`Unexpected geojson type: ${geojson.type} (no boundary available)`);
    }
    if (!Array.isArray(ring) || ring.length < 3) {
        throw new Error(`Invalid ring: expected array of >=3 [lng,lat] pairs, got ${typeof ring}`);
    }
    const latLngs = ring.map(c => [c[1], c[0]]);
    const center = [
        latLngs.reduce((s, p) => s + p[0], 0) / latLngs.length,
        latLngs.reduce((s, p) => s + p[1], 0) / latLngs.length
    ];
    return { polygon: L.polygon(latLngs), center, zoom: 13 };
}

export async function getAOI(cityName, fallbackPath = null) {
    let result;
    try {
        result = await fetchNominatim(cityName);
    } catch (e) {
        if (!fallbackPath) throw e;
        console.warn(`Nominatim failed (${e.message}), using fallback`);
        result = await loadFallback(fallbackPath);
    }
    return geojsonToPolygon(result.geojson);
}   
