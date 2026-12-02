// Canlı sıvı: şişenin iç hacmi, dünya uzayındaki bir düzlemin üstü kesilir (discard).
// Yüzey normali yay-sönüm ile çalkalanır; renk, toplam dönüşle kayar.
// Cam transmission kullandığı için sıvı opak çizilir (yalnız opak cisimler camın içinden görünür).
import * as THREE from 'three';
import { bodyGeo } from './bottle.js';

export function makeLiquid(cfg, prof) {
  const d = cfg.dims, Lq = cfg.liquid, INSET = 2.4, TOP = d.NECK - 3, BASE = d.base ?? 9;   // BASE: kalın cam dibi, sıvı bunun üstünden başlar
  const geo = bodyGeo(prof, TOP, INSET, 120, 160, BASE);
  const U = {
    uPlaneP: { value: new THREE.Vector3() }, uPlaneN: { value: new THREE.Vector3(0, 1, 0) },
    uCol: { value: new THREE.Color() }, uTop: { value: new THREE.Color() },
    uGlow: { value: .25 }, uTime: { value: 0 }, uTint: { value: 1 },   // uTint: 0 = berrak (cin gibi), 1 = tam renk
  };
  const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .12, metalness: 0, clearcoat: .6, clearcoatRoughness: .08, envMapIntensity: .55, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWPos; uniform vec3 uPlaneP, uPlaneN, uCol, uTop; uniform float uGlow, uTime, uTint;`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float hgt = dot(vWPos - uPlaneP, uPlaneN);
        float rip = .9 * sin(vWPos.x * .09 + uTime * 3.1) * sin(vWPos.z * .11 - uTime * 2.3);
        if (hgt > rip) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float depth = clamp(-hgt / 120., 0., 1.);
        vec3 body = mix(uCol * .5, uCol * .14, depth);
        // berrak sıvı: karanlık stüdyo camın içinden görünüyormuş gibi koyu, hafif yeşilimsi
        vec3 clearC = vec3(.012, .02, .018);
        diffuseColor.rgb = gl_FrontFacing ? mix(clearC, body, uTint) : mix(vec3(.05, .07, .065), uTop, uTint);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float edge = exp(-abs(hgt - rip) * .35);
        totalEmissiveRadiance = uCol * (uGlow + .18) * (gl_FrontFacing ? .6 : 1.) * uTint + mix(vec3(.75, .9, .85), uTop, uTint) * edge * .55;`);
  };
  mat.customProgramCacheKey = () => 'sise-liquid';
  const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = -1;

  const S = { tint: Lq.clear ? 0 : 1, fill: Lq.fill ?? .72, wob: new THREE.Vector2(), wobV: new THREE.Vector2(), hue: Lq.hue, lastQ: new THREE.Quaternion(), lastPos: new THREE.Vector3(), spin: 0 };
  const reset = () => { S.fill = Lq.fill ?? .72; S.hue = Lq.hue; S.tint = Lq.clear ? 0 : 1; };
  const tq = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3(), c = new THREE.Vector3();
  const axes = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const ext = [d.W / 2 - INSET, (TOP - BASE) / 2, d.D / 2 - INSET];

  // parent: şişenin kökü (bottle.root). Her karede bir kez çağrılır.
  function update(parent, dt, extraShake = 0, time = 0) {
    dt = Math.min(dt, 1 / 20);
    parent.updateMatrixWorld();
    const q = parent.getWorldQuaternion(new THREE.Quaternion()), pos = parent.getWorldPosition(new THREE.Vector3());
    tq.copy(S.lastQ).invert().premultiply(q);
    const ang = 2 * Math.acos(Math.min(1, Math.abs(tq.w)));
    S.spin = dt > 0 ? ang / dt : 0;
    ax.set(tq.x, tq.y, tq.z); if (ax.lengthSq() > 1e-10) ax.normalize();
    const lin = pos.clone().sub(S.lastPos).divideScalar(Math.max(dt, 1e-3));
    S.wobV.add(new THREE.Vector2(-lin.x * .0025 + ax.z * S.spin * .045, -lin.z * .0025 - ax.x * S.spin * .045));
    if (extraShake) S.wobV.add(new THREE.Vector2((Math.random() - .5) * extraShake, (Math.random() - .5) * extraShake));
    S.wobV.addScaledVector(S.wob, -38 * dt); S.wobV.multiplyScalar(Math.exp(-3.2 * dt));
    S.wob.addScaledVector(S.wobV, dt); S.wob.clampLength(0, .42);
    // renk: döndükçe tonu kaydır (hueRange varsa o aralıkta gidip gelir)
    S.hue += Math.min(S.spin, 12) * dt * (Lq.hueSpeed ?? .045);
    const h = Lq.hueRange ? Lq.hue + Math.sin(S.hue - Lq.hue) * Lq.hueRange : S.hue % 1;
    U.uCol.value.setHSL(((h % 1) + 1) % 1, Lq.sat ?? .95, Lq.light ?? .42, THREE.SRGBColorSpace);
    U.uTop.value.setHSL(((h % 1) + 1) % 1, .9, Math.min(.8, (Lq.light ?? .42) + .28), THREE.SRGBColorSpace);
    // berrak sıvılar döndükçe renklenir, durunca yavaşça berraklaşır
    if (Lq.clear) { S.tint = Math.min(1, Math.max(0, S.tint + Math.min(S.spin, 12) * dt * .06 - dt * .035)); }
    U.uTint.value = S.tint;
    U.uGlow.value = .12 + Math.min(.6, S.wob.length() * .8 + S.spin * .02);
    U.uTime.value = time;
    axes[0].set(1, 0, 0).applyQuaternion(q); axes[1].set(0, 1, 0).applyQuaternion(q); axes[2].set(0, 0, 1).applyQuaternion(q);
    const hh = Math.abs(axes[0].dot(up)) * ext[0] + Math.abs(axes[1].dot(up)) * ext[1] + Math.abs(axes[2].dot(up)) * ext[2];
    c.set(0, (TOP + BASE) / 2, 0).applyMatrix4(parent.matrixWorld);
    U.uPlaneP.value.set(c.x, c.y + (2 * S.fill - 1) * hh, c.z);
    U.uPlaneN.value.set(S.wob.x, 1, S.wob.y).normalize();
    S.lastQ.copy(q); S.lastPos.copy(pos);
  }
  function sync(parent) { parent.updateMatrixWorld(true); parent.getWorldQuaternion(S.lastQ); parent.getWorldPosition(S.lastPos); }
  return { mesh, U, S, update, sync, reset };
}
