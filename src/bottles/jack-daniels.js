// Jack Daniel's Old No. 7 — 70 cl. Referans: Wikimedia Commons "Jack Daniel's Old No. 7 1,14l.jpg" (CC BY-SA 3.0, Imalipusram).
// Kare gövde, kısa yuvarlak omuz, şişkinlikli uzun boyun, boynun üst yarısını saran siyah kılıf, gövdeyi kaplayan siyah etiket.
import { fitText, arcText } from '../core/bottle.js';

const W8 = '#f4f1ea', BLK = '#0b0b0b';

// Etiketin üst kenarı: ortada yükselen, köşelerde kıvrılan süslü hat
function labelPath(g, W, H, ins = 0) {
  const cx = W / 2, t = 70 + ins;
  g.beginPath();
  g.moveTo(ins, t + 60);
  g.bezierCurveTo(ins + 40, t + 60, ins + 60, t + 20, ins + 110, t + 22);
  g.bezierCurveTo(cx - 220, t + 26, cx - 140, ins * .6, cx, ins * .6 + 2);
  g.bezierCurveTo(cx + 140, ins * .6, cx + 220, t + 26, W - ins - 110, t + 22);
  g.bezierCurveTo(W - ins - 60, t + 20, W - ins - 40, t + 60, W - ins, t + 60);
  g.lineTo(W - ins, H - ins); g.lineTo(ins, H - ins); g.closePath();
}
function curl(g, x, y, s, dir) {   // küçük filigran kıvrımı
  g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + dir * 30 * s, y - 24 * s, x + dir * 64 * s, y + 6 * s, x + dir * 40 * s, y + 26 * s);
  g.bezierCurveTo(x + dir * 24 * s, y + 38 * s, x + dir * 10 * s, y + 20 * s, x + dir * 26 * s, y + 14 * s); g.stroke();
}
function drawLabel(g, W, H) {
  g.clearRect(0, 0, W, H);
  const cx = W / 2;
  labelPath(g, W, H, 0); g.fillStyle = BLK; g.fill();
  // ince baskı dokusu (siyah kâğıtta hafif gren)
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.save(); labelPath(g, W, H, 0); g.clip(); for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * .035})`; g.fillRect(rnd() * W, rnd() * H, 1.4, 1.4); } g.restore();
  g.strokeStyle = W8; g.lineWidth = 5; labelPath(g, W, H, 22); g.stroke();
  g.lineWidth = 1.8; labelPath(g, W, H, 34); g.stroke();
  // yan kenar yazıları (dikey)
  g.fillStyle = W8; g.font = '600 19px "Josefin Sans"'; g.textAlign = 'center';
  [[50, -1], [W - 50, 1]].forEach(([x, rot]) => { g.save(); g.translate(x, H * .56); g.rotate(rot * Math.PI / 2); g.fillText(rot < 0 ? 'MADE IN TENNESSEE · CHARCOAL MELLOWED · DROP BY DROP' : 'BOTTLED AT THE DISTILLERY · LYNCHBURG · TENN.', 0, 0); g.restore(); });
  // kemerli başlık
  g.textBaseline = 'alphabetic'; g.font = '900 104px "Playfair Display"';
  g.save(); g.translate(cx, 0); g.scale(.82, 1); g.translate(-cx, 0); arcText(g, "JACK DANIEL'S", cx, 690, 520, 4); g.restore();
  g.font = '600 38px "Josefin Sans"'; g.save(); g.letterSpacing = '10px'; g.fillText('OLD TIME', cx, 300); g.restore();
  // filigran kutu: Old No.7 / BRAND
  g.strokeStyle = W8; g.lineWidth = 4;
  const bx0 = cx - 190, bx1 = cx + 190, by0 = 330, by1 = 560;
  g.beginPath(); g.moveTo(bx0 + 40, by0); g.lineTo(bx1 - 40, by0); g.quadraticCurveTo(bx1, by0, bx1, by0 + 40); g.lineTo(bx1, by1 - 40); g.quadraticCurveTo(bx1, by1, bx1 - 40, by1);
  g.lineTo(bx0 + 40, by1); g.quadraticCurveTo(bx0, by1, bx0, by1 - 40); g.lineTo(bx0, by0 + 40); g.quadraticCurveTo(bx0, by0, bx0 + 40, by0); g.stroke();
  g.lineWidth = 2.5; curl(g, bx0, by0 + 80, 1.2, -1); curl(g, bx1, by0 + 80, 1.2, 1); curl(g, bx0, by1 - 70, 1.2, -1); curl(g, bx1, by1 - 70, 1.2, 1);
  g.font = '700 78px "Playfair Display"'; g.fillText('Old', cx, 420);
  g.font = '900 118px "Playfair Display"'; g.fillText('No.7', cx, 520);
  g.font = '600 34px "Josefin Sans"'; g.save(); g.letterSpacing = '8px'; g.fillText('BRAND', cx, 610); g.restore();
  g.font = '600 30px "Josefin Sans"'; g.save(); g.letterSpacing = '8px'; g.fillText('QUALITY', cx, 690); g.restore();
  g.font = 'italic 900 150px "Playfair Display"'; fitText(g, 'Tennessee', cx, 830, W * .74);
  g.font = '600 38px "Josefin Sans"'; g.save(); g.letterSpacing = '18px'; g.fillText('SOUR MASH', cx, 890); g.restore();
  g.font = '900 168px "Playfair Display"'; g.save(); g.translate(cx, 1060); g.scale(.9, 1); g.fillText('WHISKEY', 0, 0); g.restore();
  g.fillRect(cx - 320, 1092, 640, 3);
  g.font = '600 34px "Josefin Sans"'; g.textAlign = 'left'; g.fillText('70 cl', cx - 320, 1146); g.textAlign = 'right'; g.fillText('40% alc./vol.', cx + 320, 1146); g.textAlign = 'center';
  g.font = '400 26px "Josefin Sans"'; g.fillText('DISTILLED AND BOTTLED BY', cx, 1210);
  g.font = '700 44px "Playfair Display"'; g.fillText('JACK DANIEL DISTILLERY', cx, 1262);
  g.font = '400 30px "Josefin Sans"';
  ['LEM MOTLOW, PROPRIETOR', 'LYNCHBURG, TENN. U.S.A.', 'EST. & REG. IN 1866'].forEach((t, i) => g.fillText(t, cx, 1310 + i * 42));
  g.lineWidth = 2; curl(g, cx - 250, 1470, 1, -1); curl(g, cx + 250, 1470, 1, 1);
  g.beginPath(); g.moveTo(cx - 240, 1470); g.lineTo(cx + 240, 1470); g.stroke();
}
// Boyun kılıfı + kapak (tek silindir): üstte Jack Daniel's, ortada Old No.7 madalyonu, altta Tennessee Whiskey
function drawCap(g, W, H) {
  g.fillStyle = BLK; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 5) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, 0, 2, H * .18); }   // kapak tırtıkları
  g.fillStyle = W8; g.fillRect(0, H * .2, W, 3); g.fillRect(0, H * .965, W, 3);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 2; i++) {
    const x = W * (i + .5) / 2;
    g.font = `900 ${H * .085}px "Playfair Display"`; g.save(); g.translate(x, H * .29); g.scale(.82, 1); g.fillText("JACK DANIEL'S", 0, 0); g.restore();
    g.font = `600 ${H * .04}px "Josefin Sans"`; g.fillText('OLD TIME', x, H * .36);
    g.strokeStyle = W8; g.lineWidth = 3; g.beginPath(); g.ellipse(x, H * .5, H * .16, H * .1, 0, 0, 7); g.stroke();
    g.font = `700 ${H * .05}px "Playfair Display"`; g.fillText('OLD', x, H * .465); g.font = `900 ${H * .07}px "Playfair Display"`; g.fillText('No.7', x, H * .53);
    g.font = `${H * .12}px "Pinyon Script"`; g.fillText('Tennessee Whiskey', x, H * .83);
  }
}

export default {
  id: 'jack-daniels',
  name: "Jack Daniel's",
  room: { title: 'Gece Kuşları', tagline: 'Geç saat muhabbeti, müzik, uykusuzlar', accent: '#ffb347' },
  dims: {
    W: 80, D: 80, BODY: 146, SH: 166, NECK: 230, n: 7.5, shoulderPow: 1, base: 10,
    neck: [[166, 17], [178, 14.6], [186, 14.2], [192, 15.4], [198, 15.4], [204, 14], [226, 13.6], [228, 14.6], [230, 14.6]],
  },
  glass: { attenuationColor: '#e7f1ec', attenuationDistance: 500, thickness: 11 },
  label: { w: 70, h: 112, y0: 14, texW: 1024, draw: drawLabel, backColor: '#141414', roughness: .5, bump: .35 },
  cap: { r: 15.2, y0: 198, y1: 244, draw: drawCap, flare: 1.2, top: { color: '#0d0d0d', metalness: .05, roughness: .55 }, metalness: .05, roughness: .5, clearcoat: .25 },
  liquid: { hue: .066, sat: .88, light: .15, hueSpeed: .03, hueRange: .09, fill: .78 },   // kehribar; döndükçe bal ↔ bakır arası
};
