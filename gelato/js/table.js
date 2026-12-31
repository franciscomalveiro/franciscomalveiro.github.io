// Generic — table renderer for queried data
// Determine split level: year → month → day
function getSplitLevel(dates) {
    const years = new Set(dates.map(d => d.getFullYear()));
    if (years.size > 1) return 'year';
    const months = new Set(dates.map(d => d.getFullYear() * 100 + d.getMonth()));
    if (months.size > 1) return 'month';
    return 'day';
}

// Parse a date string (DD/MM/YYYY or YYYY-MM-DD)
function parseDate(str) {
    if (!str) return null;
    if (str instanceof Date) return isNaN(str.getTime()) ? null : str;
    const s = str.trim();
    // Try DD/MM/YYYY
    let m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
    // Try YYYY-MM-DD
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    // Fallback
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
}

function getGroupKey(d, level) {
    if (level === 'year') return d.getFullYear();
    if (level === 'month') return d.getFullYear() * 100 + d.getMonth();
    return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
}

export const OSM_HEADER = {
    coords: 'Coordinates',
    amenity: 'Amenity',
    timestamp: 'Last Update',
    name: 'Name',
    address: 'Address',
    schedule: 'Schedule'
};

export function createTable(header, tableData) {
  const table = document.createElement('table');

  const thead = table.createTHead();
  thead.id = 'tableHead';
  const tbody = table.createTBody();
  tbody.id = 'tableBody';

  if (tableData === null || tableData.length === 0) return table;

  // Header row
  const headerRow = thead.insertRow();
  const thIndex = document.createElement('th');
  thIndex.textContent = '#';
  headerRow.appendChild(thIndex);

  Object.keys(header).forEach(key => {
    const th = document.createElement('th');
    th.textContent = header[key];
    headerRow.appendChild(th);
  });

  // Data rows
  tableData.forEach((rowData, index) => {
    const row = tbody.insertRow();
    const indexCell = row.insertCell();
    indexCell.textContent = index + 1;

    Object.keys(header).forEach(key => {
      const cell = row.insertCell();
      let value = 'undefined';

      if (key === 'coords' && rowData.coords) {
        value = `${rowData.coords.lat},${rowData.coords.lng}`;
      } else if (key === 'timestamp') {
        value = rowData.timestamp ? rowData.timestamp.toLocaleDateString() : 'undefined';
      } else if (key === 'address' && rowData.address) {
        const addr = rowData.address;
        const parts = [addr.housenum, addr.street, addr.city, addr.postcode].filter(Boolean);
        value = parts.length > 0 ? parts.join(', ') : '';
      } else {
        value = rowData[key];
      }

      cell.textContent = value;
    });
  });

    // Post-process: add group-break classes
    const dateKey = Object.keys(header).find(k => /time|date|update/i.test(header[k]));
    if (dateKey && tableData.length > 1) {
        const dates = tableData.map(row => parseDate(row[dateKey])).filter(Boolean);
        if (dates.length > 1) {
            const level = getSplitLevel(dates);
            const rows = tbody.querySelectorAll("tr");
            let prevKey = null;
            rows.forEach((tr, i) => {
                const d = tableData[i] ? parseDate(tableData[i][dateKey]) : null;
                if (!d) return;
                const key = getGroupKey(d, level);
                if (prevKey !== null && key !== prevKey) {
                    tr.classList.add("group-break");
                }
                prevKey = key;
            });
        }
    }
  return table;
}
