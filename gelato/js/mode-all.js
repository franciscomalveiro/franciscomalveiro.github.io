// All-visited mode — loads every city's CSV, renders markers

import { createMap } from './map.js';
import { loadLocalData } from './localData.js';

export async function runAllMode() {
    const cities = ['torino', 'paris'];
    const allSpots = [];
    for (const c of cities) {
        try {
            const data = await loadLocalData(`/gelato/data/csv/${c}.csv`);
            allSpots.push(...data);
        } catch (e) {
            console.warn(`[mode-all] skipped ${c}: ${e.message}`);
        }
    }

    let center = [45.06, 7.68], zoom = 5;
    if (allSpots.length > 1) {
        const lats = allSpots.map(s => parseFloat(s.latitude));
        const lngs = allSpots.map(s => parseFloat(s.longitude));
        center = [
            (Math.min(...lats) + Math.max(...lats)) / 2,
            (Math.min(...lngs) + Math.max(...lngs)) / 2
        ];
    } else if (allSpots.length === 1) {
        center = [parseFloat(allSpots[0].latitude), parseFloat(allSpots[0].longitude)];
        zoom = 12;
    }

    await createMap(null, allSpots, null, center, zoom);
}
