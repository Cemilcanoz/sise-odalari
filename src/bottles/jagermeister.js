// Jägermeister 0,7 l — koyu yeşil cam, yuvarlak köşeli kare gövde, turuncu çerçeveli etiket, geyik + haç madalyonu.
// Not: etiket ve kapak sadeleştirilmiş çizimdir; referans fotoğrafla birebir eşleme TASKS.md'de görev.
import { fitText } from '../core/bottle.js';

const ORG = '#e86f1c', CREAM = '#efe3c4', INK = '#151512', GRN = '#163a24';

function drawLabel(g, W, H) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2, R = 60;
  // turuncu çerçeve + krem iç
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  rr(6, 6, W - 12, H - 12, R); g.fillStyle = ORG; g.fill();
  rr(30, 30, W - 60, H - 60, R - 20); g.fillStyle = CREAM; g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; rr(42, 42, W - 84, H - 84, R - 28); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  // madalyon: koyu yeşil daire, geyik başı ve parlayan haç
  const my = H * .36, mr = 230;
  g.fillStyle = GRN; g.beginPath(); g.arc(cx, my, mr, 0, 7); g.fill();
  g.strokeStyle = ORG; g.lineWidth = 10; g.stroke();
  const glow = g.createRadialGradient(cx, my - 120, 4, cx, my - 120, 120); glow.addColorStop(0, 'rgba(255,240,190,1)'); glow.addColorStop(1, 'rgba(255,200,90,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(cx, my - 120, 120, 0, 7); g.fill();
  g.fillStyle = '#fff7d8'; g.fillRect(cx - 8, my - 190, 16, 120); g.fillRect(cx - 44, my - 156, 88, 16);
  // geyik başı (stilize): baş + boynuzlar
  g.fillStyle = '#d9c9a3'; g.strokeStyle = '#d9c9a3'; g.lineCap = 'round'; g.lineWidth = 12;
  g.beginPath(); g.moveTo(cx - 40, my - 20); g.quadraticCurveTo(cx - 52, my + 70, cx - 18, my + 150); g.lineTo(cx + 18, my + 150); g.quadraticCurveTo(cx + 52, my + 70, cx + 40, my - 20); g.closePath(); g.fill();
  [-1, 1].forEach(s => {
    g.beginPath(); g.moveTo(cx + s * 34, my - 14); g.quadraticCurveTo(cx + s * 120, my - 60, cx + s * 150, my - 170); g.stroke();
    [[80, -60, 120, -110], [110, -100, 170, -120], [130, -140, 190, -170]].forEach(([x0, y0, x1, y1]) => { g.beginPath(); g.moveTo(cx + s * x0, my + y0); g.lineTo(cx + s * x1, my + y1); g.stroke(); });
    g.beginPath(); g.ellipse(cx + s * 62, my + 10, 26, 12, s * -.5, 0, 7); g.fill();
  });
  g.fillStyle = GRN; g.beginPath(); g.arc(cx - 18, my + 50, 8, 0, 7); g.arc(cx + 18, my + 50, 8, 0, 7); g.fill();
  // isim bandı
  g.fillStyle = INK; g.font = '400 132px "UnifrakturMaguntia"'; fitText(g, 'Jägermeister', cx, H * .72, W * .8);
  g.font = '600 34px "Josefin Sans"'; g.save(); g.letterSpacing = '8px'; g.fillText('KRÄUTERLIKÖR', cx, H * .79); g.restore();
  g.font = 'italic 30px "Playfair Display"'; g.fillText('Das ist des Jägers Ehrenschild …', cx, H * .845);
  g.font = '600 32px "Josefin Sans"'; g.fillText('35% vol          0,7 l', cx, H * .905);
}
function drawCap(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f07a22'); gr.addColorStop(1, '#c9560f');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 6) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, 0, 2, H); }
  g.fillStyle = INK; g.fillRect(0, H * .78, W, H * .22);
}

export default {
  id: 'jagermeister',
  name: 'Jägermeister',
  room: { title: 'Parti Odası', tagline: 'Oyun, kaos, sabaha kadar', accent: '#ff8a2a' },
  dims: { W: 96, D: 64, BODY: 152, SH: 192, NECK: 214, neckR: 14.5, n: 3.0, shoulderPow: 1.1 },
  glass: { color: '#7fc79a', attenuationColor: '#0b4a22', attenuationDistance: 26, thickness: 7, env: 1.5 },
  label: { w: 84, h: 100, y0: 36, texW: 1024, texH: 1220, draw: drawLabel, roughness: .5 },
  cap: { r: 16.5, y0: 208, y1: 238, draw: drawCap, top: { color: '#e06a1a', metalness: .3, roughness: .35 }, metalness: .1, roughness: .4 },
  liquid: { hue: .03, sat: .85, light: .26, hueSpeed: .05, hueRange: .06, fill: .74 },   // koyu kızıl-kahve
};
