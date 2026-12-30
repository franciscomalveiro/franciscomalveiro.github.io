function processRow(row) {
    const lat = row.data.latitude;
    const lon = row.data.longitude;
    const address = row.data.address;
    const date = row.data.date;
    const order = row.data.order;
    const house_number = row.data.house_number;

    if (lat === null || lat === '' || lon === null || lon === '') {
        return null; 
    }

    return { 
        lat: parseFloat(lat), 
        lon: parseFloat(lon), 
        address,
        date,
        order,
        house_number
    };
}

async function processPoiFile(loadfile) {
    const response = await fetch(loadfile);
    if (!response.ok) {
        throw new Error(`CSV file not found: ${loadfile}`);
    }
    
    const text = await response.text();
    const data = [];

    return new Promise((resolve, reject) => {
        Papa.parse(text, {
            header: true,
            skipEmptyLines: true,
            step: (row) => {
                const result = processRow(row);
                if (result) {
                    data.push(result);
                }
            },
            complete: () => {
                console.log(`Parsed ${data.length} valid points.`);
                resolve(data);
            },
            error: (error) => reject(error)
        });
    });
}


function formatDate(dateString) {
    if (!dateString || dateString.length !== 8) return dateString;

    const year = parseInt(dateString.substring(0, 4), 10);
    const month = parseInt(dateString.substring(4, 6), 10) - 1;
    const day = parseInt(dateString.substring(6, 8), 10);

    const dateObj = new Date(year, month, day);

    if (isNaN(dateObj.getTime())) return dateString;

    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');

    return `${y}.${m}.${d}`;
}


async function fileExists(url) {
    try {
        const response = await fetch(url, { method: 'HEAD' });
        return response.ok;
    } catch (err) {
        return false;
    }
}




function createMarker(datum, index, colour = '#007cba') {
    const { latitude, longitude, address, date, order, house_number } = datum;

    const uniqueId = `${date}_${order}`;
    const imagePath = `../fig/processed/${uniqueId}.jpg`;
    
    if (isNaN(latitude) || isNaN(longitude)) {
        return null;
    }

    const icon = L.divIcon({
        className: 'custom-marker-icon',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        html: `<div style="background: ${colour}; width: 100%; height: 100%; border-radius: 50%;"></div>`
    });
  
    const popupContent = `
        <div style="min-width: 150px;">
            <strong>Date:</strong> ${formatDate(date)}<br>
            <strong>Coords:</strong> ${parseFloat(latitude).toFixed(5)}, ${parseFloat(longitude).toFixed(5)}<br>
            <strong>Address:</strong> ${address}<br>
            <div id="img-container-${uniqueId}"></div>
        </div>
    `;
  
    const marker = L.marker([latitude, longitude], { icon });
    marker.bindPopup(popupContent);

    marker.on('popupopen', async function() {
        const container = document.getElementById(`img-container-${uniqueId}`);
        if (container) {
            const exists = await fileExists(imagePath);
            if (exists) {
                const imgElement = document.createElement('img');
                imgElement.src = imagePath;
                imgElement.alt = 'Location Photo';
                imgElement.style.cssText = 'width: 100%; max-width: 200px; height: auto; margin-top: 5px; border-radius: 4px;';
                container.appendChild(imgElement);
            }
        }
    });

    return marker;
}

function processSurveyedData(data) {
    const markers = L.markerClusterGroup();
    
    data.forEach((entry, index) => {
        const marker = createMarker(entry, index + 1, '#ff5722');
        if (marker) {
            markers.addLayer(marker);
        }
    });
  
    console.log(`Total markers added: ${markers.getLayers().length}`);
    
    return markers;
}

export async function createDataLayer(data) {  
    const layer = L.layerGroup();
    const markers = processSurveyedData(data);
        
    markers.addTo(layer); 

    return layer;
}   