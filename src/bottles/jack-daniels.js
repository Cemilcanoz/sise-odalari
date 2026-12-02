// Jack Daniel's Old No. 7 70cl — kare şişe, uzun boyun, siyah kapak, siyah etiket, kehribar sıvı.
// Not: etiket sadeleştirilmiş çizimdir; gerçek süslemeler TASKS.md'de görev olarak duruyor.
import { fitText } from '../core/bottle.js';

const W8 = '#f2efe8', BLK = '#0d0d0d';

function frame(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}
function drawLabel(g, W, H) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2;
  // üstte kemerli siyah etiket
  g.beginPath(); g.moveTo(10, 120); g.quadraticCurveTo(cx, -40, W - 10, 120); g.lineTo(W - 10, H - 10); g.lineTo(10, H - 10); g.closePath();
  g.fillStyle = BLK; g.fill();
  g.strokeStyle = W8; g.lineWidth = 4;
  g.beginPath(); g.moveTo(34, 136); g.quadraticCurveTo(cx, -8, W - 34, 136); g.lineTo(W - 34, H - 34); g.lineTo(34, H - 34); g.closePath(); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.moveTo(48, 146); g.quadraticCurveTo(cx, 8, W - 48, 146); g.lineTo(W - 48, H - 48); g.lineTo(48, H - 48); g.closePath(); g.stroke();
  // köşe süsleri
  g.lineWidth = 3; [[70, H - 70, 1, -1], [W - 70, H - 70, -1, -1]].forEach(([x, y, sx, sy]) => { g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x + sx * 20, y); g.quadraticCurveTo(x + sx * 60, y + sy * 10, x + sx * 90, y + sy * 40); g.stroke(); });
  g.fillStyle = W8; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = 'italic 400 46px "Playfair Display"'; g.fillText('Old', cx - 120, 250);
  g.font = '900 120px "Playfair Display"'; g.fillText('No. 7', cx + 40, 270);
  g.font = 'italic 32px "Playfair Display"'; g.fillText('brand', cx, 320);
  g.font = '400 118px "Rye"'; fitText(g, "Jack Daniel's", cx, 470, W * .78);
  g.fillRect(cx - 260, 500, 520, 3);
  g.font = '600 54px "Josefin Sans"'; g.save(); g.letterSpacing = '14px'; g.fillText('TENNESSEE', cx, 600); g.restore();
  g.font = '400 116px "Rye"'; fitText(g, 'WHISKEY', cx, 735, W * .7);
  g.fillRect(cx - 260, 770, 520, 3);
  g.font = 'italic 40px "Playfair Display"'; g.fillText('Sour Mash', cx, 850);
  g.font = '400 30px "Josefin Sans"'; g.fillText('DISTILLED AND BOTTLED BY', cx, 930);
  g.font = '600 30px "Josefin Sans"'; g.fillText("JACK DANIEL DISTILLERY", cx, 972);
  g.font = '400 26px "Josefin Sans"'; g.fillText('LYNCHBURG, TENNESSEE', cx, 1010);
  g.font = '600 34px "Josefin Sans"'; g.fillText('40% alc./vol.      70cl', cx, 1110);
}
function drawNeck(g, W, H) {
  g.fillStyle = BLK; g.fillRect(0, 0, W, H);
  g.fillStyle = W8; g.fillRect(0, 8, W, 3); g.fillRect(0, H - 11, W, 3);
  g.font = '400 64px "Rye"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 2; i++) g.fillText("Jack Daniel's", W * (i + .5) / 2, H / 2 + 2);
}
function drawCap(g, W, H) {
  g.fillStyle = '#121212'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 5) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, 0, 2, H); }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, H * .86, W, 2);
}

export default {
  id: 'jack-daniels',
  name: "Jack Daniel's",
  room: { title: 'Gece Kuşları', tagline: 'Geç saat muhabbeti, müzik, uykusuzlar', accent: '#ffb347' },
  dims: { W: 82, D: 82, BODY: 150, SH: 176, NECK: 236, neckR: 13, n: 7, shoulderPow: 1, lip: 1.4 },
  glass: { attenuationColor: '#f3f1ea', attenuationDistance: 900, thickness: 11 },
  label: { w: 72, h: 92, y0: 40, texW: 1024, texH: 1310, draw: drawLabel, backColor: '#1b1b1b', roughness: .45 },
  neckLabel: { r: 13.5, h: 18, y0: 198, draw: drawNeck },
  cap: { r: 15.5, y0: 230, y1: 258, draw: drawCap, top: { color: '#111111', metalness: .1, roughness: .5 }, metalness: .05, roughness: .55, clearcoat: .2 },
  liquid: { hue: .075, sat: .95, light: .3, hueSpeed: .03, hueRange: .09, fill: .74 },   // kehribar; döndükçe bal ↔ bakır arası
};
