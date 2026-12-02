// Şişe fabrikası: bir ayar nesnesinden (src/bottles/*.js) 3B şişe kurar.
// Birim: mm. Taban y=0, ön yüz +z. Gövde her yükseklikte süperelips kesittir
// (n büyüdükçe köşeler keskinleşir: 2 = elips, 3–4 = yuvarlak köşeli dikdörtgen, 7+ = neredeyse kare).
import * as THREE from 'three';

const sm = x => x * x * (3 - 2 * x);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Ölçülerden profil fonksiyonu: y → [yarı genişlik, yarı derinlik, süperelips üssü]
// d.neck verilirse ([[y, r], ...], SH'den ağza) boyun bu noktalardan yumuşak geçişle çizilir (şişkinlik, halka vb.).
export function makeProfile(d) {
  const A = d.W / 2, B = d.D / 2, n = d.n ?? 3.4, sp = d.shoulderPow ?? 1.3, lip = d.lip ?? 1.2;
  const neck = d.neck;
  const NR = neck ? neck[0][1] : d.neckR;
  const neckR = y => {
    if (!neck) return y < d.NECK - 4 ? NR : NR + lip * Math.sin((y - (d.NECK - 4)) / 4 * Math.PI);
    for (let i = 1; i < neck.length; i++) { const [y0, r0] = neck[i - 1], [y1, r1] = neck[i]; if (y <= y1) return r0 + (r1 - r0) * sm(cl((y - y0) / (y1 - y0))); }
    return neck[neck.length - 1][1];
  };
  return y => {
    if (y < 6) { const u = sm(cl(y / 6)); return [A - 5 + 5 * Math.sqrt(u), B - 4 + 4 * Math.sqrt(u), n]; }
    if (y < d.BODY) return [A, B, n];
    if (y < d.SH) {
      const k = sm((y - d.BODY) / (d.SH - d.BODY));
      return [A + (NR - A) * k, B + (NR - B) * Math.pow(k, sp), n + (2 - n) * k];
    }
    const r = neckR(y); return [r, r, 2];
  };
}
export function sePt(a, b, n, th) {
  const c = Math.cos(th), s = Math.sin(th);
  return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)];
}
// Kapalı gövde. inset: içe kaydırma (sıvı için), yBot: alt kesim yüksekliği (kalın cam dibi)
export function bodyGeo(prof, yTop, inset = 0, seg = 160, rows = 240, yBot = inset) {
  const pos = [], uv = [], idx = [], ys = [];
  for (let i = 0; i <= rows; i++) ys.push(yBot + (yTop - yBot) * i / rows);
  for (let i = 0; i <= rows; i++) {
    const y = ys[i]; let [a, b, n] = prof(y); a = Math.max(.5, a - inset); b = Math.max(.5, b - inset);
    for (let j = 0; j <= seg; j++) { const [x, z] = sePt(a, b, n, j / seg * Math.PI * 2); pos.push(x, y, z); uv.push(j / seg, y / yTop); }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const p = i * (seg + 1) + j, q = p + seg + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  const fan = (y, flip) => {
    const c = pos.length / 3; let [a, b, n] = prof(y); a = Math.max(.5, a - inset); b = Math.max(.5, b - inset);
    pos.push(0, y, 0); uv.push(.5, .5);
    for (let j = 0; j <= seg; j++) { const [x, z] = sePt(a, b, n, j / seg * Math.PI * 2); pos.push(x, y, z); uv.push(.5, .5); }
    for (let j = 0; j < seg; j++) flip ? idx.push(c, c + 1 + j, c + 2 + j) : idx.push(c, c + 2 + j, c + 1 + j);
  };
  fan(ys[0], false); fan(ys[rows], true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
// Metni genişliğe sığdır (yatay sıkıştırma)
export function fitText(g, txt, x, y, maxW) { const w = g.measureText(txt).width; if (w > maxW) { g.save(); g.translate(x, y); g.scale(maxW / w, 1); g.fillText(txt, 0, 0); g.restore(); } else g.fillText(txt, x, y); }
// Yay üstüne yazı (kemerli başlıklar): merkez (cx, cy), yarıçap r, üst yayda ortalanır
export function arcText(g, txt, cx, cy, r, spacing = 0) {
  const widths = [...txt].map(ch => g.measureText(ch).width + spacing), total = widths.reduce((a, b) => a + b, 0);
  let a = -Math.PI / 2 - total / r / 2;
  [...txt].forEach((ch, i) => { const w = widths[i]; a += w / r / 2; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, 0); g.restore(); a += w / r / 2; });
}

// Etiket malzemesi: renk dokusu + kabartma (baskı ve kâğıt lifi) + isteğe bağlı yaldız (metal) maskesi
function labelMaterial(L, W, H) {
  const tex = canvasTex(W, H, L.draw);
  // kabartma: baskının parlaklığından + kâğıt lifi gürültüsü
  const bump = canvasTex(W, H, (g) => {
    g.drawImage(tex.image, 0, 0);
    let s = 13; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    g.globalAlpha = .08; for (let i = 0; i < 14000; i++) { g.fillStyle = rnd() < .5 ? '#000' : '#fff'; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1); }
  }, false);
  const opt = { map: tex, bumpMap: bump, bumpScale: L.bump ?? .5, alphaTest: .5, roughness: L.roughness ?? .62, sheen: .25, envMapIntensity: L.env ?? 1.6 };
  if (L.foil) {   // yaldız: beyaz = metal
    const mask = canvasTex(W, H, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; L.foil(g, W, H); }, false);
    // roughnessMap yeşil kanalı okur: kâğıtta L.roughness, yaldızda ~.25 (foil çizimi renk atamamalı)
    const rough = canvasTex(W, H, (g) => { g.fillStyle = `rgb(0,${Math.round((L.roughness ?? .62) * 255)},0)`; g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = 'rgb(0,64,0)'; L.foil(g, W, H); }, false);
    Object.assign(opt, { metalness: 1, metalnessMap: mask, roughness: 1, roughnessMap: rough });
  }
  return { mat: new THREE.MeshPhysicalMaterial(opt), tex };
}

// Gövdenin yüzeyine oturan kavisli etiket (side: 1 ön, -1 arka)
function curvedLabel(prof, L, side = 1) {
  const texW = L.texW ?? 1024, texH = L.texH ?? Math.round(texW * L.h / L.w);
  const [A, B, n] = prof(L.y0 + L.h / 2);
  const g = new THREE.PlaneGeometry(L.w, L.h, 128, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = Math.min(.999, Math.abs(p.getX(i)) / A); p.setZ(i, B * Math.pow(1 - Math.pow(u, n), 1 / n) + .35); }
  g.computeVertexNormals();
  const { mat, tex } = labelMaterial(L, texW, texH);
  const front = new THREE.Mesh(g, mat);
  const back = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: L.backColor ?? '#d9d4ca', alphaMap: tex, alphaTest: .5, side: THREE.BackSide, roughness: .9 }));
  const grp = new THREE.Group(); grp.add(front, back); grp.position.y = L.y0 + L.h / 2;
  if (side < 0) grp.rotation.y = Math.PI;
  return grp;
}
// Boyuna/kapağa sarılan silindirik doku (texH, gerçek en-boy oranından hesaplanır)
function wrapTexSize(r, h) { const W = 2048; return [W, Math.max(64, Math.round(W * h / (Math.PI * 2 * r)))]; }

export function buildBottle(cfg) {
  const d = cfg.dims, prof = cfg.prof || makeProfile(d);
  const root = new THREE.Group();
  const G = cfg.glass || {};
  const glass = new THREE.MeshPhysicalMaterial({
    color: G.color ?? '#ffffff', metalness: 0, roughness: G.roughness ?? .012, transmission: 1, thickness: G.thickness ?? 9, ior: 1.5,
    dispersion: G.dispersion ?? 1.2, attenuationColor: new THREE.Color(G.attenuationColor ?? '#dff3ea'), attenuationDistance: G.attenuationDistance ?? 600,
    specularIntensity: 1, specularColor: new THREE.Color('#ffffff'), envMapIntensity: G.env ?? 1.35, side: THREE.DoubleSide,
  });
  root.add(new THREE.Mesh(bodyGeo(prof, d.NECK), glass));
  // etiketler
  root.add(curvedLabel(prof, cfg.label, 1));
  if (cfg.backLabel) root.add(curvedLabel(prof, cfg.backLabel, -1));
  // kapak + isteğe bağlı boyun kılıfı (sleeve): ikisi de silindir, doku gerçek orana göre
  const C = cfg.cap, capH = C.y1 - C.y0;
  const [cw, ch] = wrapTexSize(C.r, capH);
  const ct = canvasTex(cw, ch, C.draw); ct.wrapS = THREE.RepeatWrapping;
  const cb = canvasTex(cw, ch, (g, W, H) => { g.drawImage(ct.image, 0, 0); }, false);
  const side = new THREE.Mesh(new THREE.CylinderGeometry(C.r, C.r + (C.flare ?? .3), capH, 256, 1, true),
    new THREE.MeshPhysicalMaterial({ map: ct, bumpMap: cb, bumpScale: C.bump ?? .4, metalness: C.metalness ?? .15, roughness: C.roughness ?? .3, clearcoat: C.clearcoat ?? .8, clearcoatRoughness: .2, envMapIntensity: 1.3 }));
  side.position.y = C.y0 + capH / 2; root.add(side);
  const topMat = new THREE.MeshPhysicalMaterial({ color: C.top?.color ?? '#222', metalness: C.top?.metalness ?? .6, roughness: C.top?.roughness ?? .25, envMapIntensity: 1.4 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(C.r - .9, C.r - .9, 1.2, 128), topMat); top.position.y = C.y1 + .3; root.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(C.r - .9, .9, 16, 128), topMat); rim.rotation.x = Math.PI / 2; rim.position.y = C.y1; root.add(rim);
  if (C.top?.h) { const band = new THREE.Mesh(new THREE.CylinderGeometry(C.r + .05, C.r + .05, C.top.h, 128, 1, true), topMat); band.position.y = C.y1 - C.top.h / 2; root.add(band); }
  if (C.tamper) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(C.r + .1, C.r + .1, 3.2, 128, 1, true),
      new THREE.MeshPhysicalMaterial({ color: C.tamper, metalness: .2, roughness: .35, clearcoat: .6, side: THREE.DoubleSide }));
    t.position.y = C.y0 - 3; root.add(t);
  }
  return { root, prof, glass, height: C.y1 + 2 };
}
