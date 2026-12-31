// Trips mode — loads trips.csv, renders a table of spots

import { loadLocalData } from './localData.js';
import { createTable } from './table.js';

export async function runTripsMode() {
    const data = await loadLocalData('/gelato/data/trips.csv');

    // Add an OSM link column
    data.forEach(row => {
        const lat = parseFloat(row.latitude);
        const lon = parseFloat(row.longitude);
        row.osm_link = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
    });

    const header = {
        city: 'City',
        address: 'Address',
        date: 'Date',
        osm_link: 'OSM'
    };

    const table = createTable(header, data);
    document.getElementById('table-container').appendChild(table);
}   
