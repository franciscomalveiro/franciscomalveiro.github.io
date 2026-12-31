// Generic — creates Leaflet map with queried and/or visited layers

import { createQueriedLayer } from './mapQueriedLayer.js';
import { createDataLayer } from './mapDataLayer.js';

L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

export async function createMap(polygon, localData, osmData, center, zoom) {
    const map = L.map('map').setView(center, zoom);

    const tileProvider = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    L.tileLayer(tileProvider, { attribution }).addTo(map);

    let queriedLayer = null;
    let dataLayer = null;

    if (osmData) {
        const ql = await createQueriedLayer(polygon, osmData);
        queriedLayer = ql.clusterGroup;
        queriedLayer.markerList = ql.markerList;
        queriedLayer.colourList = ql.colourList;
        queriedLayer.markerClusterGroup = ql.markerClusterGroup;
        queriedLayer.addTo(map);
    }

    if (localData) {
        dataLayer = await createDataLayer(localData);
        if (!osmData) dataLayer.addTo(map);
    }

    requestAnimationFrame(() => map.invalidateSize());

    return { map, queriedLayer, dataLayer };
}
