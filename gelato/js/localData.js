// Generic — CSV loader via PapaParse, takes relative path
function loadCSV(relativePath) {
  return new Promise((resolve, reject) => {
    fetch(relativePath)
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.text();
      })
      .then(blob => {
        const rows = [];
        Papa.parse(blob, {
          header: true,
          skipEmptyLines: true,
          step: function(row) {
            if (row.data && Object.keys(row.data).length > 0) {
              rows.push(row.data);
            }
          },
          complete: function() {
            const totalLines = rows.length;
            console.log(`File confirmed: ${relativePath}`);
            console.log(`Total lines detected in input file: ${totalLines}`);
            console.log(`Finished parsing CSV.`);
            resolve(rows);
          },
          error: function(error) {
            console.error('Error:', error);
            reject(error);
          }
        });
      })
      .catch(error => {
        console.error('Fetch error:', error);
        reject(error);
      });
  });
}

function filterLocalData(data) {
  return data.filter(row => {
    const hasLat = row.latitude != null && row.latitude !== '';
    const hasLng = row.longitude != null && row.longitude !== '';
    return hasLat && hasLng;
  });
}

export async function loadLocalData(filePath) {
  
  console.log(`Attempting to load: ${filePath}`);
  
  try {
    const data = await loadCSV(filePath);
    const filtered = filterLocalData(data);
    console.log(`There are ${filtered.length} valid points`);
    return filtered;
  } catch (err) {
    console.error("Failed to load CSV:", err.message);
    return [];
  }
}
