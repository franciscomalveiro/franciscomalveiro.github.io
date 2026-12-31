// Per-city mode — AOI, single CSV, Overpass, radio buttons

import { createMap } from './map.js';
import { createTable, OSM_HEADER } from './table.js';
import { loadLocalData } from './localData.js';
import { loadOverpassData } from './overpassData.js';
import { getAOI } from './aoi.js';
import { setupRadioHandler } from './radioHandler.js';
import { setupTableToggle } from './tableToggle.js';
import { setupRandomPick } from './randomPick.js';

export async function runCityMode(city) {
    const aoi = await getAOI(city, `/gelato/data/${city}.json`);
    const localData = await loadLocalData(`/gelato/data/csv/${city}.csv`);
    const osmData = await loadOverpassData(aoi.polygon);

    const { map, queriedLayer, dataLayer } = await createMap(
        aoi.polygon, localData, osmData, aoi.center, aoi.zoom
    );

    const table = createTable(OSM_HEADER, osmData);
    const tc = document.getElementById('table-container');
    tc.style.display = 'none';
    tc.appendChild(table);
    setupTableToggle(tc);
    if (queriedLayer.markerList) {
        setupRandomPick({
            markers: queriedLayer.markerList,
            colours: queriedLayer.colourList,
            tbody: tc.querySelector('tbody'),
            cluster: queriedLayer.markerClusterGroup,
            map
        });
    }
    setupRadioHandler(map, queriedLayer, dataLayer, table);
}   
