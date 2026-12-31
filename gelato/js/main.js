// Entry point — dispatches to city or all mode


import { runCityMode } from './mode-city.js';
import { runAllMode } from './mode-all.js';
import { runSearchMode } from './mode-search.js';
import { runTripsMode } from './mode-trips.js';

function getCityFromPath() {
    const parts = window.location.pathname.split('/');
    const idx = parts.indexOf('map');
    if (idx === -1) return null;
    const city = parts[idx + 1];
    return (city && !city.includes('.')) ? city : null;
}

const city = getCityFromPath();

try {
    if (city === 'search') {
        await runSearchMode();
    } else if (city === 'trips') {
        await runTripsMode();
    } else if (city) {
        await runCityMode(city);
    } else {
        await runAllMode();
    }
} catch (e) {
    console.error("[main] ERROR:", e);
    document.body.innerHTML = `<p style="padding:2rem">Error: ${e.message}</p>`;
}
