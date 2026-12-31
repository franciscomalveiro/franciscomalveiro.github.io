// Generic — random pick: highlight one marker, reorder table, reset

export function setupRandomPick({ markers, colours, tbody, cluster, map, btnId = 'random-btn', resetId = 'reset-link' }) {
    const btn = document.getElementById(btnId);
    const resetLink = document.getElementById(resetId);
    console.log("[randomPick] cluster:", cluster?.constructor?.name, "zoomToShowLayer:", typeof cluster?.zoomToShowLayer);
    if (!btn || markers.length <= 1) return;

    const originalView = map.getCenter();
    const originalZoom = map.getZoom();

    const originalOrder = Array.from(tbody.querySelectorAll('tr'));
    let lastIdx = -1;

    function makeIcon(colour, index) {
        return L.divIcon({
            className: 'custom-marker-icon',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            html: `<div style="background: ${colour};"><span>${index}</span></div>`
        });
    }

    function resetAll() {
        map.closePopup();
        map.setView(originalView, originalZoom);
        markers.forEach((m, i) => m.setIcon(makeIcon(colours[i], i + 1)));
        originalOrder.forEach(r => { r.classList.remove('dimmed', 'selected'); });
        originalOrder.forEach(r => tbody.appendChild(r));
        resetLink.style.display = 'none';
        lastIdx = -1;
    }

    btn.addEventListener('click', () => {
        let idx;
        do { idx = Math.floor(Math.random() * markers.length); } while (idx === lastIdx && markers.length > 1);
        lastIdx = idx;
        console.log("[randomPick] map:", map?.constructor?.name, "setView:", typeof map?.setView, "markers[idx]:", markers[idx] ? "ok" : "MISSING");

        const ll = markers[idx].getLatLng();
        map.setView(ll, 18);
        setTimeout(() => markers[idx].openPopup(), 300);

        markers.forEach((m, i) => {
            m.setIcon(makeIcon(i === idx ? '#3366ff' : '#999', i + 1));
        });

        originalOrder.forEach(r => tbody.appendChild(r));
        const selected = originalOrder[idx];
        tbody.insertBefore(selected, tbody.firstChild);
        originalOrder.forEach(r => r.classList.remove('dimmed', 'selected'));
        originalOrder.forEach(r => { if (r !== selected) r.classList.add('dimmed'); });
        selected.classList.add('selected');

        resetLink.style.display = '';
    });

    resetLink.addEventListener('click', (e) => { e.preventDefault(); resetAll(); });
}   
