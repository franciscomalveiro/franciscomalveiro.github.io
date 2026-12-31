// Generic — SVG gelato cone marker icon
export function gelatoIcon(flavourColor = '#5c3a21', visiblePct = 0.7, tiltDeg = -5) {   
    const clipBottom = ((1 - visiblePct) * 100).toFixed(1);

    return L.divIcon({
        className: 'gelato-marker',
        html: `<svg viewBox="0 0 32 42" width="32" height="42">
            <g transform="rotate(${tiltDeg}, 16, 40)">
                <circle cx="16" cy="18" r="10" fill="${flavourColor}"
                    style="clip-path: inset(0 0 ${clipBottom}% 0)"/>
                <polygon points="6,18 26,18 16,40" fill="#c8956c"/>
                <line x1="10" y1="18" x2="16" y2="40" stroke="#a0724a" stroke-width="1.5"/>
                <line x1="16" y1="18" x2="16" y2="40" stroke="#a0724a" stroke-width="1.5"/>
                <line x1="22" y1="18" x2="16" y2="40" stroke="#a0724a" stroke-width="1.5"/>
            </g>
        </svg>`,
        iconSize: [32, 42],
        iconAnchor: [16, 40],
        popupAnchor: [0, -38]
    });
}   
