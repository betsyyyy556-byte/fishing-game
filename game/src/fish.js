// Species table: spot 0 shallows, 1 reeds, 2 deep. rarity drives weight, fight and price.
export const SPECIES = [
 {name:'Sunny Perch', icon:'🐟', color:'#f2b544', belly:'#ffe3a3', spot:0, rar:'COMMON', kg:[0.2,0.9], price:14, fight:0.7},
 {name:'Pond Carp', icon:'🐠', color:'#c98a4b', belly:'#f0d2a0', spot:0, rar:'COMMON', kg:[0.6,2.4], price:11, fight:0.9},
 {name:'Glass Minnow', icon:'🐟', color:'#9fd8e8', belly:'#e8fbff', spot:0, rar:'COMMON', kg:[0.05,0.2], price:30, fight:0.4},
 {name:'Reed Pike', icon:'🦈', color:'#5f9e5a', belly:'#d8edb8', spot:1, rar:'UNCOMMON', kg:[1.2,4.5], price:16, fight:1.25},
 {name:'Lantern Catfish', icon:'🐡', color:'#6a6fb0', belly:'#cfd2ff', spot:1, rar:'UNCOMMON', kg:[1.5,5.5], price:15, fight:1.1},
 {name:'Ember Koi', icon:'🎏', color:'#e85d3d', belly:'#ffd9c4', spot:1, rar:'RARE', kg:[0.8,2.8], price:55, fight:1.0},
 {name:'Deep Sturgeon', icon:'🐋', color:'#4a6b7a', belly:'#bcd3da', spot:2, rar:'RARE', kg:[4,14], price:22, fight:1.6},
 {name:'Moon Eel', icon:'🌙', color:'#8a7fd4', belly:'#e6e0ff', spot:2, rar:'EPIC', kg:[1,3.5], price:90, fight:1.45},
 {name:'Old King Salmon', icon:'👑', color:'#d4657a', belly:'#ffd7de', spot:2, rar:'LEGENDARY', kg:[6,18], price:45, fight:2.0},
];
export const BAITS = [
 {name:'Garden Worm', cost:0, rare:0, bite:1, desc:'Free. Honest work.'},
 {name:'Sweet Corn', cost:30, rare:0.12, bite:1.25, desc:'+rare chance, faster bites.'},
 {name:'Glow Shrimp', cost:90, rare:0.3, bite:1.5, desc:'Deep fish cannot resist it.'},
];
export const RODS = [
 {name:'Bamboo Rod', cost:0, power:1, desc:'Bends. Mostly.'},
 {name:'Carbon Rod', cost:70, power:1.35, desc:'Reel 35% faster, calmer tension.'},
 {name:'Dawnwater Rod', cost:180, power:1.8, desc:'Built for the Old King himself.'},
];
export function pickSpecies(spot, rareBonus, rnd = Math.random) {
  const pool = SPECIES.filter(s => s.spot === spot);
  const w = pool.map(s => ({COMMON:60, UNCOMMON:34, RARE:16, EPIC:6, LEGENDARY:2.5}[s.rar]) * (1 + rareBonus * (s.rar === 'COMMON' ? 0 : 2)));
  let r = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { if ((r -= w[i]) <= 0) return pool[i]; }
  return pool[0];
}
