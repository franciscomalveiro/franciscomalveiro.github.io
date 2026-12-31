// Generic — show/hide toggle button for a table container

export function setupTableToggle(tableContainer) {
    const btn = document.getElementById('table-toggle');
    if (!btn) return;

    // Remove any previous listeners (idempotent)
    const clone = btn.cloneNode(true);
    btn.parentNode.replaceChild(clone, btn);

    clone.addEventListener('click', () => {
        const visible = tableContainer.style.display !== 'none';
        tableContainer.style.display = visible ? 'none' : '';
        clone.textContent = visible ? 'Show table' : 'Hide table';
    });
}
