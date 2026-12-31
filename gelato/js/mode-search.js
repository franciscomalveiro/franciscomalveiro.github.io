// Search mode — Nominatim lookup, Overpass browse, sessionStorage cache

import { createMap } from './map.js';
import { loadOverpassData } from './overpassData.js';
import { getAOI } from './aoi.js';
import { createTable, OSM_HEADER } from './table.js';
import { setupTableToggle } from './tableToggle.js';
import { setupRandomPick } from './randomPick.js';

const CACHE_KEY = 'nominatim-cache';

function getCache() {
    try { return JSON.parse(sessionStorage.getItem(CACHE_KEY)) || {}; }
    catch { return {}; }
}

function setCache(key, value) {
    const cache = getCache();
    cache[key] = { ...value, ts: Date.now() };
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache));
}

async function searchNominatim(query) {
    const key = query.toLowerCase().trim();
    const cache = getCache();
    if (cache[key]) {
        console.log(`[search] cache hit: ${key}`);
        return cache[key];
    }

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&polygon_geojson=1&limit=1&namedetails=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
    const data = await res.json();
    if (!data.length) throw new Error(`No result for "${query}"`);

    const entry = {
        lat: Number(data[0].lat),
        lon: Number(data[0].lon),
        name: data[0].namedetails ? data[0].namedetails.name : data[0].name,
        display_name: data[0].display_name,
        geojson: data[0].geojson
    };
    setCache(key, entry);
    return entry;
}

let currentMap = null;

export async function runSearchMode() {
    const form = document.getElementById('search-form');
    const input = document.getElementById('search-input');

    const q = new URLSearchParams(window.location.search).get('q');
    if (q) {
        input.value = q;
        setTimeout(() => form.requestSubmit(), 0);
    }

    // Initial state: show a blank map or a message
    document.getElementById('map').innerHTML =
        '<p style="padding:2rem;text-align:center"></p>';

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const query = input.value.trim();
        if (!query) return;

        try {
            const result = await searchNominatim(query);
            if (currentMap) { currentMap.remove(); currentMap = null; }
            document.getElementById('map').innerHTML = '';

            // Build AOI from the Nominatim result (reuse getAOI logic)
            const { polygon, center, zoom } = {
                polygon: null,
                center: [result.lat, result.lon],
                zoom: 13
            };

            // If a boundary was returned, use it for Overpass
            let aoiPolygon = null;
            if (result.geojson) {
                try {
                    const aoi = await getAOI(query, null);
                    aoiPolygon = aoi.polygon;
                } catch {
                    // No boundary — use a small bbox around the point
                    const d = 0.02;
                    aoiPolygon = L.polygon([
                        [result.lat - d, result.lon - d],
                        [result.lat - d, result.lon + d],
                        [result.lat + d, result.lon + d],
                        [result.lat + d, result.lon - d]
                    ]);
                }
            }

            // Familiar-location link
            const familiarDiv = document.getElementById('familiar-link');
            console.log("display_name:", result.display_name); console.log("name:", result.name);
            familiarDiv.innerHTML = '';
            const knownCities = ['torino', 'paris'];
            const localName = (result.name || '').toLowerCase();
            const match = knownCities.find(c => localName.includes(c));
            if (match) {
                familiarDiv.innerHTML =
                    `<p style="text-align:center;margin:0.5rem 0">Familiar location... → <a href="/gelato/map/${match}/">${result.name}</a></p>`;
            }

            const osmData = await loadOverpassData(aoiPolygon);
            const result2 = await createMap(aoiPolygon, null, osmData, center, zoom);
            currentMap = result2.map;
            document.getElementById('table-toggle').style.display = '';

            const tc = document.getElementById('table-container');
            tc.innerHTML = '';
            tc.style.display = 'none';
            const table = createTable(OSM_HEADER, osmData);
            tc.appendChild(table);
            setupTableToggle(tc);
            if (result2.queriedLayer && result2.queriedLayer.markerList) {
                setupRandomPick({
                    markers: result2.queriedLayer.markerList,
                    colours: result2.queriedLayer.colourList,
                    tbody: tc.querySelector('tbody'),
                    cluster: result2.queriedLayer.markerClusterGroup,
                    map: result2.map
                });
            }

            setupTableToggle(tc);
            if (result2.queriedLayer && result2.queriedLayer.markerList) {
                setupRandomPick({
                    markers: result2.queriedLayer.markerList,
                    colours: result2.queriedLayer.colourList,
                    tbody: tc.querySelector('tbody'),
                    cluster: result2.queriedLayer.markerClusterGroup,
                    map: result2.map
                });
            }
        } catch (err) {
            console.error('[search]', err);
            document.getElementById('table-toggle').style.display = 'none';
            let msg = err.message;
            if (msg.includes('429')) msg += ' (rate-limited — wait a few seconds and retry)';
            const errEl = document.getElementById('map');
            errEl.innerHTML = '';
            const errP = document.createElement('p');
            errP.style.cssText = 'padding:2rem;text-align:center';
            errP.textContent = `Error: ${msg}`;
            errEl.appendChild(errP);
        }
    });
}   
