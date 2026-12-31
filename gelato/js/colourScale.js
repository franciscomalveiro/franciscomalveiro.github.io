// Generic — maps a timestamp range to a red→green colour scale (HSL hue interpolation)

export function getColourScale(minTime, maxTime) {
    if (minTime === maxTime) return () => 'hsl(120, 70%, 40%)';
    const range = maxTime - minTime;
    return (timestamp) => {
        const t = (timestamp - minTime) / range; // 0 = oldest, 1 = newest
        const hue = t * 120;                     // 0 = red, 120 = green
        return `hsl(${hue}, 70%, 40%)`;
    };
}   
