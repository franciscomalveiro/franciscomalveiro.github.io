export function setupRadioHandler(map, queriedLayer, dataLayer, tableContainer) {
  const radios = document.querySelectorAll('input[name="layer"]');
  
  const switchLayer = (value) => {
    if (map.hasLayer(queriedLayer)) {
      map.removeLayer(queriedLayer);
    }
    if (map.hasLayer(dataLayer)) {
      map.removeLayer(dataLayer);
    }

    if (value === 'queried') {
      queriedLayer.addTo(map);
      tableContainer.style.display = '';
    } else if (value === 'surveyed') {
      dataLayer.addTo(map);
      tableContainer.style.display = 'none';
    }
  };

  const defaultRadio = document.querySelector('input[name="layer"]:checked');
  if (defaultRadio) {
    switchLayer(defaultRadio.value);
  }

  radios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      switchLayer(e.target.value);
    });
  });
}   