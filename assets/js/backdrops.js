// Editor backdrops: the colour behind the invoice while you work. Taken from the ProUI palette library
// (colors/palettes.json); each lists the colours it shows (`stops`) so the contrast check can pick a
// readable ink for the labels on it.
export const BACKDROPS = [
  { id: 'coal', name: 'Coal', stops: ['#141415', '#1c1c1e'], bg: 'radial-gradient(120% 90% at 50% 0%, #1f1f21 0%, #141415 60%)' },
  { id: 'mono', name: 'Black and white', stops: ['#f4f3f1', '#e6e5e2'], bg: 'linear-gradient(180deg, #f7f7f5 0%, #e6e5e2 100%)' },
  { id: 'steel-fog', name: 'Steel Fog', stops: ['#e6ebef', '#d3dbe2'], bg: 'linear-gradient(160deg, #e6ebef 0%, #d3dbe2 100%)' },
  { id: 'night-blue', name: 'Night Blue', stops: ['#0b0d12', '#12151c', '#1d2a55'], bg: 'radial-gradient(90% 70% at 70% 100%, #1d2a55 0%, #12151c 55%, #0b0d12 100%)' },
  { id: 'deep-tide', name: 'Deep Tide', stops: ['#0f1419', '#0b2f73'], bg: 'linear-gradient(180deg, #0f1419 0%, #0b2f73 100%)' },
  { id: 'harbour-blue', name: 'Harbour Blue', stops: ['#06213f', '#0b3a6b'], bg: 'linear-gradient(200deg, #0b3a6b 0%, #06213f 100%)' },
  { id: 'showroom', name: 'Showroom', stops: ['#f5f5f7', '#e4e4e7'], bg: 'linear-gradient(180deg, #ffffff 0%, #f5f5f7 55%, #e4e4e7 100%)' },
  { id: 'concrete-lime', name: 'Concrete Lime', stops: ['#f6f6f4', '#e4e4e0'], bg: 'linear-gradient(180deg, #f6f6f4 0%, #e4e4e0 100%)', mark: '#c8ff2e' },
  { id: 'graphite-bone', name: 'Graphite Bone', stops: ['#2a2a2a', '#1a1a1a'], bg: 'linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 100%)' },
  { id: 'caramel-night', name: 'Caramel Night', stops: ['#040d12', '#2a1d14'], bg: 'radial-gradient(80% 70% at 50% 110%, #4a3324 0%, #2a1d14 35%, #040d12 100%)' },
  { id: 'carbon-moss', name: 'Carbon Moss', stops: ['#121214', '#1d1d20', '#1b2a0a'], bg: 'radial-gradient(70% 60% at 20% 100%, #1b2a0a 0%, #1d1d20 50%, #121214 100%)' },
  { id: 'ink-vermilion', name: 'Ink Vermilion', stops: ['#0b0b0b', '#3a1206'], bg: 'radial-gradient(90% 70% at 50% 120%, #7a250c 0%, #3a1206 40%, #0b0b0b 100%)' },
  { id: 'frost-chrome', name: 'Frost Chrome', stops: ['#e8eef2', '#c9ccd0'], bg: 'linear-gradient(170deg, #f6f8f9 0%, #e8eef2 45%, #c9ccd0 100%)' },
  { id: 'liquid-silver', name: 'Liquid Silver', stops: ['#cfe3f2', '#b9c2cb'], bg: 'linear-gradient(150deg, #eef3f7 0%, #cfe3f2 45%, #b9c2cb 100%)' },
  { id: 'clay-studio', name: 'Clay Studio', stops: ['#efe8dd', '#d9cbb8'], bg: 'linear-gradient(180deg, #fbf8f3 0%, #efe8dd 50%, #d9cbb8 100%)' },
];

export const backdropById = (id) => BACKDROPS.find((b) => b.id === id) || BACKDROPS[0];
