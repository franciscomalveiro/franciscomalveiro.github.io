// Generic — show/hide toggle button for a table container

export function setupTableToggle(tableContainer) {
    const btn = document.getElementById('table-toggle');
    if (!btn) return;

    const clone = btn.cloneNode(true);
    btn.parentNode.replaceChild(clone, btn);

    clone.addEventListener('click', () => {
        const visible = tableContainer.style.display !== 'none';
        tableContainer.style.display = visible ? 'none' : '';
        clone.textContent = visible ? 'Show table' : 'Hide table';
        const randomBtn = document.getElementById('random-btn');
        if (randomBtn) randomBtn.style.display = visible ? 'none' : '';
    });
}
