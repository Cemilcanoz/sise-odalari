// Jägermeister — 70 cl. Referans: Wikimedia Commons "Jägermeister with shot glasses.jpg".
// Yassı dikdörtgen yeşil cam, belirgin omuz, kısa boyun; siyah kılıflı kapak (turuncu bant, gümüş tepe);
// krem etiket, yeşil çerçeve, yanlarda gotik dize, turuncu halkalı yeşil madalyonda geyik ve haç, altın yapraklar,
// kırmızı bantta "Jägermeister", altta 56 BOTANICALS ve üretici yazıları.
import { fitText } from '../core/bottle.js';

const GRN = '#1c7a36', DGRN = '#0f4d22', RED = '#c3241c', ORG = '#f29a1f', CREAM = '#f5f1e4', INK = '#1a1714', GOLD = '#c9a24a';
const POEM = 'Das ist des Jägers Ehrenschild, daß er beschützt und hegt sein Wild, weidmännisch jagt, wie sich\'s gehört, den Schöpfer im Geschöpfe ehrt.';

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const MED = { y: .235, r: .19 };   // madalyon merkezi (H oranı) ve yarıçap (W oranı)
function leaves(g, cx, y, W, mode) {   // altın meşe/defne yaprakları: madalyonun altında iki kol
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const t = i / 8, a = Math.PI * (.5 + s * (.18 + t * .5)), rad = W * MED.r * 1.02;
    const x = cx + Math.cos(a) * rad, yy = y + Math.sin(a) * rad;
    g.save(); g.translate(x, yy); g.rotate(a + s * .9); g.beginPath(); g.ellipse(0, 0, 26 - t * 8, 10 - t * 2, 0, 0, 7);
    mode === 'stroke' ? g.stroke() : g.fill(); g.restore();
  }
}
function stag(g, cx, cy, s) {
  // boynuzlar
  g.strokeStyle = '#efe6cf'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const k of [-1, 1]) {
    g.lineWidth = 11 * s; g.beginPath(); g.moveTo(cx + k * 30 * s, cy - 40 * s); g.bezierCurveTo(cx + k * 70 * s, cy - 70 * s, cx + k * 120 * s, cy - 120 * s, cx + k * 118 * s, cy - 205 * s); g.stroke();
    g.lineWidth = 7 * s;
    [[62, -70, 98, -70], [88, -100, 140, -118], [108, -140, 150, -170], [114, -175, 92, -215], [118, -190, 140, -228]].forEach(([x0, y0, x1, y1]) => { g.beginPath(); g.moveTo(cx + k * x0 * s, cy + y0 * s); g.lineTo(cx + k * x1 * s, cy + y1 * s); g.stroke(); });
  }
  // kulaklar
  g.fillStyle = '#7d634a';
  for (const k of [-1, 1]) { g.save(); g.translate(cx + k * 58 * s, cy - 30 * s); g.rotate(k * -.6); g.beginPath(); g.ellipse(0, 0, 34 * s, 13 * s, 0, 0, 7); g.fill(); g.restore(); }
  // baş
  const hg = g.createLinearGradient(cx, cy - 50 * s, cx, cy + 130 * s); hg.addColorStop(0, '#8f7456'); hg.addColorStop(.6, '#6f5840'); hg.addColorStop(1, '#4a3a2a');
  g.fillStyle = hg; g.beginPath(); g.moveTo(cx - 42 * s, cy - 48 * s); g.quadraticCurveTo(cx, cy - 64 * s, cx + 42 * s, cy - 48 * s);
  g.quadraticCurveTo(cx + 50 * s, cy + 40 * s, cx + 20 * s, cy + 120 * s); g.quadraticCurveTo(cx, cy + 134 * s, cx - 20 * s, cy + 120 * s); g.quadraticCurveTo(cx - 50 * s, cy + 40 * s, cx - 42 * s, cy - 48 * s); g.fill();
  g.fillStyle = '#d8c8a8'; g.beginPath(); g.ellipse(cx, cy + 105 * s, 18 * s, 22 * s, 0, 0, 7); g.fill();   // burun
  g.fillStyle = '#2a1f16'; g.beginPath(); g.ellipse(cx, cy + 118 * s, 12 * s, 7 * s, 0, 0, 7); g.fill();
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(cx + k * 26 * s, cy + 6 * s, 8 * s, 6 * s, k * .3, 0, 7); g.fill(); }   // gözler
  // boyun yelesi
  g.fillStyle = '#e8dcc2'; g.beginPath(); g.moveTo(cx - 60 * s, cy + 150 * s); g.quadraticCurveTo(cx, cy + 100 * s, cx + 60 * s, cy + 150 * s); g.lineTo(cx + 40 * s, cy + 175 * s); g.lineTo(cx - 40 * s, cy + 175 * s); g.closePath(); g.fill();
}
function drawLabel(g, W, H) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2, my = H * MED.y, mr = W * MED.r;
  rr(g, 4, 4, W - 8, H - 8, 56); g.fillStyle = GRN; g.fill();
  rr(g, 74, 44, W - 148, H - 88, 30); g.fillStyle = CREAM; g.fill();
  g.strokeStyle = RED; g.lineWidth = 3; rr(g, 84, 54, W - 168, H - 108, 24); g.stroke();
  // kenarlarda gotik dize
  g.fillStyle = '#f3ecd4'; g.font = '400 34px "UnifrakturMaguntia"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  [[39, -1], [W - 39, 1]].forEach(([x, rot]) => { g.save(); g.translate(x, H / 2); g.rotate(rot * Math.PI / 2); fitText(g, POEM, 0, 0, H - 120); g.restore(); });
  g.font = '400 30px "UnifrakturMaguntia"'; g.fillText('Jägermeister', cx, 24);
  // madalyon
  const rg = g.createLinearGradient(cx, my - mr, cx, my + mr); rg.addColorStop(0, '#f4b347'); rg.addColorStop(1, '#c0650f');
  g.fillStyle = rg; g.beginPath(); g.arc(cx, my, mr + 22, 0, 7); g.fill();
  const gg = g.createRadialGradient(cx, my - mr * .4, 10, cx, my, mr); gg.addColorStop(0, '#3aa24a'); gg.addColorStop(1, DGRN);
  g.fillStyle = gg; g.beginPath(); g.arc(cx, my, mr, 0, 7); g.fill();
  // haç ve ışıltısı
  const cy = my - mr * .52;
  const glow = g.createRadialGradient(cx, cy, 2, cx, cy, mr * .5); glow.addColorStop(0, 'rgba(255,248,210,.95)'); glow.addColorStop(1, 'rgba(255,230,140,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, mr * .5, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.fillRect(cx - 7, cy - 42, 14, 84); g.fillRect(cx - 28, cy - 22, 56, 13);
  g.save(); g.beginPath(); g.arc(cx, my, mr, 0, 7); g.clip(); stag(g, cx, my + mr * .05, mr / 250); g.restore();
  g.fillStyle = GOLD; leaves(g, cx, my, W, 'fill');
  // kırmızı bant ve isim
  const by = H * .445, bh = H * .085;
  g.fillStyle = RED; g.fillRect(84, by, W - 168, bh); g.fillStyle = '#7a1410'; g.fillRect(84, by, W - 168, 5); g.fillRect(84, by + bh - 5, W - 168, 5);
  g.font = '400 168px "UnifrakturMaguntia"'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.save(); g.translate(cx, by + bh * .8); const tw = g.measureText('Jägermeister').width, sc = Math.min(1, (W - 220) / tw); g.scale(sc, 1);
  g.strokeStyle = '#3a0d08'; g.lineWidth = 12; g.strokeText('Jägermeister', 0, 0); g.fillStyle = ORG; g.fillText('Jägermeister', 0, 0); g.restore();
  // alt yazılar
  g.fillStyle = INK; g.textAlign = 'center';
  const ly = H * .6;
  g.font = '600 34px "Josefin Sans"'; g.textAlign = 'right'; g.fillText('SELECTED', cx - 70, ly); g.textAlign = 'left'; g.fillText('BOTANICALS', cx + 70, ly);
  g.textAlign = 'center'; g.fillStyle = RED; g.font = '900 112px "Playfair Display"'; g.fillText('56', cx, ly + 24);
  g.fillStyle = INK; g.font = '400 26px "Josefin Sans"'; g.fillText('COLD MACERATED ESSENCE', cx, ly + 80); g.fillText('REFINED IN OAK', cx, ly + 112);
  g.font = '400 24px "Josefin Sans"'; g.fillText('CRAFTED BY', cx, ly + 172);
  g.font = '700 52px "Playfair Display"'; fitText(g, 'MAST-JÄGERMEISTER SE', cx, ly + 228, W - 220);
  g.font = '400 30px "Josefin Sans"'; g.fillText('WOLFENBÜTTEL, GERMANY', cx, ly + 272);
  g.font = '600 28px "Josefin Sans"'; g.fillText('SINCE 1878', cx, ly + 330);
  g.textAlign = 'left'; g.fillText('70 cl', 120, ly + 330); g.textAlign = 'right'; g.fillText('35% vol.', W - 120, ly + 330);
  // alt kırmızı şerit
  g.fillStyle = RED; g.fillRect(84, H - 130, W - 168, 60);
  g.fillStyle = '#fbe9c7'; g.textAlign = 'center'; g.font = '700 34px "Josefin Sans"'; g.save(); g.letterSpacing = '6px'; g.fillText('56 KRÄUTER-LIKÖR', cx, H - 88); g.restore();
}
function foil(g, W, H) {   // yaldızlı kısımlar: madalyon halkası ve yapraklar
  const cx = W / 2, my = H * MED.y, mr = W * MED.r;
  g.lineWidth = 22; g.beginPath(); g.arc(cx, my, mr + 11, 0, 7); g.stroke();
  leaves(g, cx, my, W, 'fill');
}
// Kapak kılıfı: siyah, üstte gümüş halka, beyaz el yazısı, turuncu-kırmızı bant
function drawCap(g, W, H) {
  g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, W, H);
  const sg = g.createLinearGradient(0, 0, 0, H * .16); sg.addColorStop(0, '#e9ecee'); sg.addColorStop(1, '#9ea4a8');
  g.fillStyle = sg; g.fillRect(0, 0, W, H * .16);
  for (let x = 0; x < W; x += 6) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, 0, 2, H * .16); }
  g.fillStyle = '#e0471d'; g.fillRect(0, H * .66, W, H * .08);
  g.fillStyle = '#f3efe6'; g.fillRect(0, H * .745, W, 3);
  g.font = `${H * .22}px "Pinyon Script"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 2; i++) { g.save(); g.translate(W * (i + .5) / 2, H * .44); g.rotate(-.06); g.fillText('Jägermeister', 0, 0); g.restore(); }
}

export default {
  id: 'jagermeister',
  name: 'Jägermeister',
  room: { title: 'Parti Odası', tagline: 'Oyun, kaos, sabaha kadar', accent: '#ff8a2a' },
  dims: { W: 92, D: 56, BODY: 160, SH: 186, NECK: 214, n: 4.6, shoulderPow: 1.05, base: 10,
    neck: [[186, 16.5], [196, 15.4], [212, 15.2], [214, 16]] },
  glass: { color: '#5fcf7c', attenuationColor: '#0b5a26', attenuationDistance: 34, thickness: 6, env: 1.55 },
  label: { w: 72, h: 134, y0: 18, texW: 1024, draw: drawLabel, foil, roughness: .5, bump: .4 },
  cap: { r: 16.3, y0: 194, y1: 238, draw: drawCap, top: { color: '#c9cdd0', metalness: 1, roughness: .22 }, metalness: .2, roughness: .4, clearcoat: .5 },
  liquid: { hue: .045, sat: .75, light: .2, hueSpeed: .05, hueRange: .06, fill: .78 },   // koyu kızıl-kahve
};
