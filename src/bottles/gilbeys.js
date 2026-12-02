// Gilbey's Special Dry Gin 70cl — yassı flask, kırmızı kapak, kesik köşeli elmas etiket.
import { fitText } from '../core/bottle.js';

const RED = '#c41e26', INK = '#161412', PAPER = '#f6f3ec';

function drawLabel(g, W, H) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2, top = 6, bot = H - 6, L = 6, R = W - 6, sy0 = H * .465, sy1 = H * .535;
  const poly = ins => { g.beginPath(); g.moveTo(cx, top + ins * 1.25); g.lineTo(R - ins, sy0); g.lineTo(R - ins, sy1); g.lineTo(cx, bot - ins * 1.25); g.lineTo(L + ins, sy1); g.lineTo(L + ins, sy0); g.closePath(); };
  poly(0); g.fillStyle = PAPER; g.fill();
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.save(); poly(0); g.clip(); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(120,100,80,${rnd() * .05})`; g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); } g.restore();
  g.save(); poly(0); g.clip(); g.lineJoin = 'miter';
  poly(26); g.lineWidth = 52; g.strokeStyle = RED; g.stroke();
  poly(70); g.lineWidth = 12; g.strokeStyle = RED; g.stroke();
  g.fillStyle = PAPER; g.fillRect(L, sy0 + 8, 92, sy1 - sy0 - 16); g.fillRect(R - 92, sy0 + 8, 92, sy1 - sy0 - 16);
  g.restore();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  // arma: siyah kalkan, altın kule, kırmızı kurdele
  const ay = H * .165;
  g.beginPath(); g.moveTo(cx - 36, ay - 40); g.lineTo(cx + 36, ay - 40); g.lineTo(cx + 36, ay + 6); g.quadraticCurveTo(cx + 34, ay + 38, cx, ay + 56); g.quadraticCurveTo(cx - 34, ay + 38, cx - 36, ay + 6); g.closePath();
  g.fillStyle = INK; g.fill(); g.lineWidth = 5; g.strokeStyle = '#c9a04a'; g.stroke();
  g.fillStyle = '#c9a04a'; g.beginPath();
  [[-14, 30], [-14, -12], [-20, -12], [-20, -26], [-12, -26], [-12, -20], [-4, -20], [-4, -26], [4, -26], [4, -20], [12, -20], [12, -26], [20, -26], [20, -12], [14, -12], [14, 30]].forEach(([x, y], i) => i ? g.lineTo(cx + x, ay + y) : g.moveTo(cx + x, ay + y));
  g.closePath(); g.fill(); g.fillStyle = INK; g.fillRect(cx - 5, ay + 12, 10, 18);
  g.fillStyle = RED; g.beginPath(); g.moveTo(cx - 70, ay + 46); g.lineTo(cx + 70, ay + 46); g.lineTo(cx + 62, ay + 58); g.lineTo(cx + 70, ay + 70); g.lineTo(cx - 70, ay + 70); g.lineTo(cx - 62, ay + 58); g.closePath(); g.fill();
  g.font = '600 17px "Josefin Sans"'; g.fillStyle = '#5a5550'; g.fillText('ESTABLISHED IN LONDON 1857', cx, H * .262);
  g.fillStyle = INK; g.font = '900 118px "Playfair Display"'; fitText(g, "GILBEY'S", cx, H * .355, W * .66);
  g.fillStyle = '#4a4540'; g.font = '74px "Pinyon Script"'; g.fillText('Special Dry', cx + 14, H * .425);
  g.fillStyle = INK; g.font = '900 128px "Playfair Display"'; g.fillText('GIN', cx, H * .525);
  g.font = '400 22px "Josefin Sans"'; g.fillStyle = '#3a3633';
  ['A delicate blend of 12 natural', 'ingredients giving a smooth,', 'refreshing taste with a hint of citrus.'].forEach((l, i) => g.fillText(l, cx, H * .575 + i * 28));
  // botanik çizim: ardıç dalı + narenciye dilimi
  g.save(); g.strokeStyle = '#3a3633'; g.lineWidth = 2; g.lineCap = 'round';
  const by = H * .665;
  g.beginPath(); g.moveTo(cx - 120, by + 20); g.quadraticCurveTo(cx - 40, by - 30, cx + 30, by - 4); g.stroke();
  for (let i = 0; i < 9; i++) { const t = i / 8, x = cx - 115 + t * 140, y = by + 18 - Math.sin(t * Math.PI) * 30 - t * 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y - 22); g.moveTo(x, y); g.lineTo(x + 14, y + 14); g.stroke(); }
  [[cx - 70, by - 4], [cx - 30, by - 14], [cx + 6, by - 6]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 8, 0, 7); g.stroke(); });
  g.beginPath(); g.arc(cx + 82, by + 6, 34, 0, 7); g.stroke(); g.beginPath(); g.arc(cx + 82, by + 6, 28, 0, 7); g.stroke();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.beginPath(); g.moveTo(cx + 82, by + 6); g.lineTo(cx + 82 + Math.cos(a) * 27, by + 6 + Math.sin(a) * 27); g.stroke(); }
  g.restore();
  g.font = '600 26px "Josefin Sans"'; g.fillStyle = INK; g.fillText('37.5% Vol        70cl  ℮', cx, H * .745);
  g.font = '400 17px "Josefin Sans"'; g.fillStyle = '#5a5550'; g.fillText('Produced in Great Britain', cx, H * .772);
}

// yaldız: kalkan kenarı ve kule (drawLabel'daki konumlarla aynı)
const TOWER = [[-14, 30], [-14, -12], [-20, -12], [-20, -26], [-12, -26], [-12, -20], [-4, -20], [-4, -26], [4, -26], [4, -20], [12, -20], [12, -26], [20, -26], [20, -12], [14, -12], [14, 30]];
function foil(g, W, H) {
  const cx = W / 2, ay = H * .165;
  g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 36, ay - 40); g.lineTo(cx + 36, ay - 40); g.lineTo(cx + 36, ay + 6); g.quadraticCurveTo(cx + 34, ay + 38, cx, ay + 56); g.quadraticCurveTo(cx - 34, ay + 38, cx - 36, ay + 6); g.closePath(); g.stroke();
  g.beginPath(); TOWER.forEach(([x, y], i) => i ? g.lineTo(cx + x, ay + y) : g.moveTo(cx + x, ay + y)); g.closePath(); g.fill();
}

function drawCap(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#b8141d'); gr.addColorStop(1, '#8f0d15');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 6) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, 0, 2, H * .2); g.fillRect(x, H * .82, 2, H * .18); }
  g.fillStyle = '#d6b05a'; g.fillRect(0, H * .2, W, 3); g.fillRect(0, H * .8, W, 3);
  g.fillStyle = '#e2bd62'; g.font = `italic ${Math.round(H * .34)}px "Pinyon Script"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) { g.save(); g.translate(W * (i + .5) / 3, H * .5); g.rotate(-.12); g.fillText("Gilbey's", 0, 0); g.restore(); }
}

export default {
  id: 'gilbeys',
  name: "Gilbey's",
  room: { title: 'Sakin Masa', tagline: 'Sohbet, dertleşme, kafa dinleme', accent: '#5dffc8' },
  dims: { W: 108, D: 54, BODY: 166, SH: 204, NECK: 218, neckR: 14, n: 3.4, shoulderPow: 1.3, base: 9 },
  glass: { attenuationColor: '#e9f7f1', attenuationDistance: 900 },
  label: { w: 94, h: 146, y0: 14, texW: 1024, texH: 1408, draw: drawLabel, foil, bump: .45 },
  cap: { r: 16, y0: 212, y1: 246, draw: drawCap, top: { color: '#d8b25c', metalness: 1, roughness: .22 }, tamper: '#9a0f17' },
  liquid: { clear: true, hue: .44, sat: .95, light: .42, hueSpeed: .045, fill: .72 },   // cin: berrak başlar; döndükçe renklenir (ardıç yeşilinden tüm renklere), durunca berraklaşır
};
