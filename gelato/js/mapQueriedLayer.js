// Generic — builds queried OSM layer from Overpass data
import { getColourScale } from './colourScale.js';
/*function overpassQuery(polyString) {
    
    return `
    [out:json];
    (
      node[amenity=ice_cream](poly:${polyString});
      node[shop=ice_cream](poly:${polyString});
      node[ice_cream=yes](poly:${polyString});
    );
    out meta;
    `;
}

function getOverpassPolyString(polygon) {
    if (!(polygon instanceof L.Polygon)) {
        throw new Error(`Invalid polygon type: expected L.Polygon, got ${polygon.type}`);
    }

    const latLngs = polygon.getLatLngs()[0];    
    const polyCoords = latLngs.map(latlng => `${latlng.lat} ${latlng.lng}`).join(' ');
    
    return `"${polyCoords}"`;
}   


function fetchOverpassData(polyString) {
    const overpassUrl = 'https://overpass-api.de/api/interpreter';
    const query = overpassQuery(polyString);
    
    return fetch(overpassUrl, {
        method: 'POST',
        body: query
    })
    .catch(error => console.error('Error fetching POIs:', error));
}*/


/*function processTimesteps(data) {
    return data.elements
        .map(poi => poi.timestamp)
        .filter(Boolean)
        .map(ts => new Date(ts));
}*/



function getMarkerText(name, coords, address, schedule, timestamp) {
    /*
    let date = new Date().toLocaleDateString('en', { 
      weekday: 'long', 
      hour: '2-digit', 
      minute: '2-digit', 
      hour12: false 
    });   
    */
    
    // let address = tags?.address;
    // let schedule = tags?.opening_hours;

    const latlngDisplay = `${coords.lat} ${coords.lng}`;
    
    const nameDisplay = name ? name : '<span style="color: red;">Missing name!</span>';
    
    const scheduleDisplay = schedule ? schedule.split(';').join('<br>') 
        : '<span style="color: red;">Missing schedule!</span>';
    
    const date = new Date(timestamp);
    const formattedDate = date.toLocaleDateString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
        }).replace(/\//g, '.');
    
    const timestampDisplay = `Last update: ${formattedDate}`;
    
    return `<div>
    ${nameDisplay}<br>
    ${latlngDisplay}<br><br>
    ${scheduleDisplay}<br><br>
    ${timestampDisplay}
    </div>`;
}


function createColouredMarker(index, lat, lng, timestamp, colourScale) {
  const colour = colourScale(new Date(timestamp).getTime());

    const icon = L.divIcon({
        className: 'custom-marker-icon', // Use a custom class
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        html: `<div style="background: ${colour};"><span>${index}</span></div>`
    });

  return L.marker([lat, lng], { icon });
}


function processPoi(index, poi, markers, colourScale, markerList, colourList) {
    // const { lat, lon, tags, timestamp } = poi;
    // const schedule = tags.opening_hours;
    
    const { coords: { lat, lng }, amenity, timestamp, name, address, schedule } = poi;   
    
    const text = getMarkerText(name, { lat, lng }, address, schedule, timestamp);
    
    const popup = L.popup().setContent(text);

    if (lat && lng) {
        const marker = createColouredMarker(index, lat, lng, timestamp, colourScale);
        marker.bindPopup(popup);
            
        markers.addLayer(marker);
    markerList.push(marker);
    colourList.push(colourScale(new Date(timestamp).getTime()));
    }
}


function processOverpassData(data) {
    const markers = L.markerClusterGroup();
    const markerList = [];
    const colourList = [];
    // const timestamps = processTimesteps(data);
    const timestamps = data.map(datum => datum.timestamp);
    
    const minTimestamp = new Date(Math.min(...timestamps.map(t => t.getTime())));
    const maxTimestamp = new Date(Math.max(...timestamps.map(t => t.getTime())));
    
    const colourScale = getColourScale(minTimestamp.getTime(), maxTimestamp.getTime());
        

    data.forEach((poi, index) => processPoi(index+1, poi, markers, colourScale, markerList, colourList));
    return { clusterGroup: markers, markerList, colourList };
}



export async function createQueriedLayer(aoi, data) {
    
    // const useMockPolygon = false;
    
    // const polygon = await areaOfInterest(useMockPolygon);
    // const polyString = getOverpassPolyString(polygon);    

    // const response = await fetchOverpassData(polyString);
    // const data = await response.json();
    
    const layer = L.layerGroup();
    let markerList = [];
    let colourList = [];
    let markerClusterGroup = null;

    if (data !== null)  {
        const { clusterGroup, markerList: ml, colourList: cl } = processOverpassData(data);
        markerClusterGroup = clusterGroup;
        markerList = ml;
        colourList = cl;
        clusterGroup.addTo(layer);
    }

    aoi.addTo(layer);

    return { clusterGroup: layer, markerClusterGroup, markerList, colourList };
}
