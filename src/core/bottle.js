// Şişe fabrikası: bir ayar nesnesinden (src/bottles/*.js) 3B şişe kurar.
// Birim: mm. Taban y=0, ön yüz +z. Gövde her yükseklikte süperelips kesittir
// (n büyüdükçe köşeler keskinleşir: 2 = elips, 3–4 = yuvarlak köşeli dikdörtgen, 7+ = neredeyse kare).
import * as THREE from 'three';

const sm = x => x * x * (3 - 2 * x);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Ölçülerden profil fonksiyonu üretir: y → [yarı genişlik, yarı derinlik, süperelips üssü]
export function makeProfile(d) {
  const A = d.W / 2, B = d.D / 2, NR = d.neckR, n = d.n ?? 3.4, sp = d.shoulderPow ?? 1.3, lip = d.lip ?? 1.2;
  return y => {
    if (y < 6) { const u = sm(cl(y / 6)); return [A - 5 + 5 * Math.sqrt(u), B - 4 + 4 * Math.sqrt(u), n]; }
    if (y < d.BODY) return [A, B, n];
    if (y < d.SH) {
      const k = sm((y - d.BODY) / (d.SH - d.BODY));
      return [A + (NR - A) * k, B + (NR - B) * Math.pow(k, sp), n + (2 - n) * k];
    }
    if (y < d.NECK - 4) return [NR, NR, 2];
    const u = (y - (d.NECK - 4)) / 4, r = NR + lip * Math.sin(u * Math.PI); return [r, r, 2];   // ağız halkası
  };
}
export function sePt(a, b, n, th) {
  const c = Math.cos(th), s = Math.sin(th);
  return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)];
}
// Kapalı gövde (inset: içe kaydırma, sıvı için)
export function bodyGeo(prof, yTop, inset = 0, seg = 160, rows = 220) {
  const pos = [], uv = [], idx = [], ys = [];
  for (let i = 0; i <= rows; i++) ys.push(inset + (yTop - inset) * i / rows);
  for (let i = 0; i <= rows; i++) {
    const y = ys[i]; let [a, b, n] = prof(y); a = Math.max(.5, a - inset); b = Math.max(.5, b - inset);
    for (let j = 0; j <= seg; j++) { const [x, z] = sePt(a, b, n, j / seg * Math.PI * 2); pos.push(x, y, z); uv.push(j / seg, y / yTop); }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const p = i * (seg + 1) + j, q = p + seg + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
  const fan = (y, flip) => {
    const c = pos.length / 3; let [a, b, n] = prof(y); a -= inset; b -= inset;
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
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
// Metni genişliğe sığdır (yatay sıkıştırma)
export function fitText(g, txt, x, y, maxW) { const w = g.measureText(txt).width; if (w > maxW) { g.save(); g.translate(x, y); g.scale(maxW / w, 1); g.fillText(txt, 0, 0); g.restore(); } else g.fillText(txt, x, y); }

// Gövdenin ön yüzüne oturan kavisli etiket
function curvedLabel(prof, L, tex, side = 1) {
  const [A, B, n] = prof(L.y0 + L.h / 2);
  const g = new THREE.PlaneGeometry(L.w, L.h, 96, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = Math.min(.999, Math.abs(p.getX(i)) / A); p.setZ(i, side * (B * Math.pow(1 - Math.pow(u, n), 1 / n) + .35)); }
  if (side < 0) { g.scale(-1, 1, 1); }
  g.computeVertexNormals();
  const front = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: tex, alphaTest: .5, roughness: L.roughness ?? .6, sheen: .3, envMapIntensity: L.env ?? 1.6, side: side > 0 ? THREE.FrontSide : THREE.BackSide }));
  const back = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: L.backColor ?? '#d9d4ca', alphaMap: tex, alphaTest: .5, side: side > 0 ? THREE.BackSide : THREE.FrontSide, roughness: .9 }));
  front.position.y = back.position.y = L.y0 + L.h / 2;
  return [front, back];
}
// Boyuna sarılan bant etiket (silindir)
function neckBand(N, tex) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(N.r, N.r, N.h, 128, 1, true),
    new THREE.MeshPhysicalMaterial({ map: tex, roughness: .5, envMapIntensity: 1.2, side: THREE.DoubleSide }));
  m.position.y = N.y0 + N.h / 2; return m;
}

export function buildBottle(cfg) {
  const d = cfg.dims, prof = cfg.prof || makeProfile(d);
  const root = new THREE.Group();
  const G = cfg.glass || {};
  const glass = new THREE.MeshPhysicalMaterial({
    color: G.color ?? '#ffffff', metalness: 0, roughness: G.roughness ?? .012, transmission: 1, thickness: G.thickness ?? 9, ior: 1.45,
    dispersion: G.dispersion ?? 1.2, attenuationColor: new THREE.Color(G.attenuationColor ?? '#e9f7f1'), attenuationDistance: G.attenuationDistance ?? 900,
    specularIntensity: 1, envMapIntensity: G.env ?? 1.35, side: THREE.DoubleSide,
  });
  root.add(new THREE.Mesh(bodyGeo(prof, d.NECK), glass));
  // etiketler
  const L = cfg.label;
  root.add(...curvedLabel(prof, L, canvasTex(L.texW ?? 1024, L.texH ?? Math.round(1024 * L.h / L.w), L.draw)));
  if (cfg.backLabel) { const BL = cfg.backLabel; root.add(...curvedLabel(prof, BL, canvasTex(BL.texW ?? 1024, BL.texH ?? Math.round(1024 * BL.h / BL.w), BL.draw), -1)); }
  if (cfg.neckLabel) root.add(neckBand(cfg.neckLabel, canvasTex(1536, Math.round(1536 * cfg.neckLabel.h / (Math.PI * 2 * cfg.neckLabel.r)), cfg.neckLabel.draw)));
  // kapak
  const C = cfg.cap, capH = C.y1 - C.y0;
  const ct = canvasTex(1536, 256, C.draw); ct.wrapS = THREE.RepeatWrapping;
  const side = new THREE.Mesh(new THREE.CylinderGeometry(C.r, C.r + .3, capH, 256, 1, true),
    new THREE.MeshPhysicalMaterial({ map: ct, metalness: C.metalness ?? .15, roughness: C.roughness ?? .3, clearcoat: C.clearcoat ?? .8, clearcoatRoughness: .2, envMapIntensity: 1.3 }));
  side.position.y = C.y0 + capH / 2; root.add(side);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(C.r - 1.2, C.r, 1.6, 128),
    new THREE.MeshPhysicalMaterial({ color: C.top?.color ?? '#222', metalness: C.top?.metalness ?? .6, roughness: C.top?.roughness ?? .25, envMapIntensity: 1.4 }));
  top.position.y = C.y1 + .8; root.add(top);
  if (C.tamper) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(C.r + .1, C.r + .1, 3.2, 128, 1, true),
      new THREE.MeshPhysicalMaterial({ color: C.tamper, metalness: .2, roughness: .35, clearcoat: .6, side: THREE.DoubleSide }));
    t.position.y = C.y0 - 3; root.add(t);
  }
  return { root, prof, glass, height: C.y1 + 2 };
}
