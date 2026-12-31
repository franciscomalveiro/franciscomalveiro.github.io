// Generic — flavour colour map, no city dependency
export const FLAVOURS = {
    stracciatella: '#f5e6c8',
    pistachio:     '#93c47d',
    chocolate:     '#5c3a21',
    raspberry:     '#e75480',
    lemon:         '#f7d94e',
    mango:         '#f0a030',
    blueberry:     '#6b7db3',
    default:       '#e75480'
};

export function flavourColor(name) {
    return FLAVOURS[name] ?? FLAVOURS.default;
}   
