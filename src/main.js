// Şişe Odaları — her şişe bir sohbet odası.
// Lobi: şişeler yan yana, kaydır/ok ile seç, "Odaya gir". Oda: şişeyi çevir, sıvıyı çalkala, shot iç, sohbet et.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeStudio } from './core/studio.js';
import { buildBottle } from './core/bottle.js';
import { makeLiquid } from './core/liquid.js';
import { makeDrunkPass } from './core/drunk.js';
import { BOTTLES, FONTS } from './bottles/index.js';
import { joinRoom } from './chat.js';

const $ = id => document.getElementById(id);
await Promise.all(FONTS.map(f => document.fonts.load(f).catch(() => null)));

// —— Sahne ——
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const DPR = Math.min(window.devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(DPR);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 1, 6000);
const studio = makeStudio(renderer, scene);
studio.U.uFade.value = 620; studio.U.uRefl.value = .36;
const key = new THREE.DirectionalLight('#fff7ee', 2.2); key.position.set(-200, 420, 600); scene.add(key);
const fill = new THREE.DirectionalLight('#e8fff8', .6); fill.position.set(300, 100, 300); scene.add(fill);
const Y0 = studio.FLOOR.y, SPACING = 190;

const items = BOTTLES.map((cfg, i) => {
  const b = buildBottle(cfg), mid = b.height / 2;
  const pivot = new THREE.Group(); b.root.position.y = -mid; pivot.add(b.root); scene.add(pivot);
  const lq = makeLiquid(cfg, b.prof); b.root.add(lq.mesh);
  const home = new THREE.Vector3((i - (BOTTLES.length - 1) / 2) * SPACING, Y0 + mid, 0);
  pivot.position.copy(home); lq.sync(b.root);
  return { cfg, b, pivot, lq, mid, home, spin: i * 1.7 };
});

// —— Post ——
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .22, .45, 1.05); composer.addPass(bloom);
const drunkPass = makeDrunkPass(); composer.addPass(drunkPass);
composer.addPass(new OutputPass());

// —— Durum ——
let mode = 'lobby', sel = Math.max(0, BOTTLES.findIndex(b => b.id === 'gilbeys'));
let drunk = 0, shots = 0, pour = -1, pourDone = false, room = null;
const wide = () => innerWidth >= 900;
const PANEL = 380;
let vH = 1;
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); composer.setPixelRatio(DPR);
  camera.aspect = w / h;
  if (mode === 'room' && wide()) camera.setViewOffset(w, h, PANEL / 2, 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  drunkPass.uniforms.uAsp.value = w / h;
  studio.U.uRes.value.set(w * DPR, h * DPR);
  vH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
}
addEventListener('resize', resize); resize();
const effAspect = () => (mode === 'room' && wide()) ? (innerWidth - PANEL) / innerHeight : camera.aspect;
function camTarget() {
  const it = items[sel];
  if (mode === 'lobby') {
    const narrow = effAspect() < 1, f = narrow ? 1 : .55;   // telefonda seçili şişeye odaklan, komşular kenardan görünsün
    const d = Math.max(420 / vH, (narrow ? 330 : 640) / (vH * effAspect()));
    return { pos: new THREE.Vector3(it.home.x * f, 110, d), look: new THREE.Vector3(it.home.x * f, Y0 + 118, 0) };
  }
  const d = Math.max(400 / vH, 280 / (vH * effAspect()));
  return { pos: new THREE.Vector3(it.home.x, 80, d), look: new THREE.Vector3(it.home.x, it.home.y - 22, 0) };
}
const cam = camTarget(); camera.position.copy(cam.pos);
const camLook = cam.look.clone();

// —— Arayüz ——
const dots = $('dots'); BOTTLES.forEach(() => dots.appendChild(document.createElement('i')));
function setAccent() { document.documentElement.style.setProperty('--acc', items[sel].cfg.room.accent); }
function updateLobbyCard() {
  const r = items[sel].cfg;
  $('lbBottle').textContent = r.name; $('lbTitle').textContent = r.room.title; $('lbTag').textContent = r.room.tagline;
  [...dots.children].forEach((d, i) => d.classList.toggle('on', i === sel));
  setAccent();
}
function select(i) { sel = (i + items.length) % items.length; updateLobbyCard(); }
$('prev').onclick = () => select(sel - 1);
$('next').onclick = () => select(sel + 1);
$('enter').onclick = () => enterRoom();
$('back').onclick = () => leaveRoom();
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (mode === 'lobby') { if (e.key === 'ArrowLeft') select(sel - 1); if (e.key === 'ArrowRight') select(sel + 1); if (e.key === 'Enter') enterRoom(); }
  else if (e.key === 'Escape') leaveRoom();
});

function enterRoom() {
  if (mode === 'room') return;
  mode = 'room'; document.body.dataset.mode = 'room'; resize();
  const it = items[sel], r = it.cfg.room;
  $('chatTitle').textContent = r.title; $('chatTag').textContent = `${it.cfg.name} odası · ${r.tagline}`;
  history.replaceState(null, '', '#oda=' + it.cfg.id);
  room = joinRoom(it.cfg.id);
  const list = $('msgs'); list.innerHTML = '';
  addMsg({ sys: true, text: `${r.title} odasına girdin. Şişeyi çevir, çalkala; sohbet aşağıda.` });
  room.history().forEach(m => addMsg(m));
  room.onMessage(m => addMsg(m));
  toast(r.title);
}
function leaveRoom() {
  if (mode === 'lobby') return;
  mode = 'lobby'; document.body.dataset.mode = 'lobby'; document.body.classList.remove('chat-open'); resize();
  room?.leave(); room = null; history.replaceState(null, '', location.pathname + location.search);
  updateLobbyCard();
}
// sohbet
const myNick = () => { const v = $('nick').value.trim(); try { localStorage.setItem('sise-odalari:nick', v); } catch (_) { } return v; };
try { $('nick').value = localStorage.getItem('sise-odalari:nick') || ''; } catch (_) { }
function addMsg(m) {
  const li = document.createElement('li');
  if (m.sys) { li.className = 'sys'; li.textContent = m.text; }
  else { li.className = m.nick === $('nick').value.trim() ? 'me' : ''; const b = document.createElement('b'); b.textContent = m.nick; li.append(b, document.createTextNode(m.text)); }
  const list = $('msgs'); list.appendChild(li); list.scrollTop = list.scrollHeight;
}
$('chatForm').addEventListener('submit', e => {
  e.preventDefault();
  const nick = myNick(), text = $('msg').value.trim();
  if (!nick) { $('nick').focus(); toast('Önce takma ad 🙂'); return; }
  if (!text || !room) return;
  room.send({ nick, text }); $('msg').value = '';
});
$('chatToggle').onclick = () => { const o = document.body.classList.toggle('chat-open'); $('chatToggle').setAttribute('aria-expanded', o); };
$('chatClose').onclick = () => { document.body.classList.remove('chat-open'); $('chatToggle').setAttribute('aria-expanded', false); };

// —— Dokunma / sürükleme ——
const rotV = new THREE.Vector2();
let dragging = false, sx = 0, sy = 0, lastX = 0, lastY = 0, lastT = 0, idle = 0;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointerdown', e => { dragging = true; sx = lastX = e.clientX; sy = lastY = e.clientY; lastT = performance.now(); canvas.setPointerCapture(e.pointerId); audio(); });
canvas.addEventListener('pointermove', e => {
  if (!dragging) return;
  const now = performance.now(), dt = Math.max(8, now - lastT) / 1000, dx = e.clientX - lastX, dy = e.clientY - lastY;
  if (mode === 'room') { rotV.x = THREE.MathUtils.lerp(rotV.x, dx * .012 / dt, .5); rotV.y = THREE.MathUtils.lerp(rotV.y, dy * .012 / dt, .5); idle = 0; }
  lastX = e.clientX; lastY = e.clientY; lastT = now;
});
canvas.addEventListener('pointerup', e => {
  if (!dragging) return; dragging = false;
  if (mode !== 'lobby') return;
  const dx = e.clientX - sx, dy = e.clientY - sy;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { select(sel + (dx < 0 ? 1 : -1)); return; }
  if (Math.hypot(dx, dy) < 8) {   // dokunma: şişeyi seç, seçiliyse odaya gir
    const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(items.map(i => i.pivot), true)[0];
    if (hit) { const i = items.findIndex(it => { let o = hit.object; while (o) { if (o === it.pivot) return true; o = o.parent; } return false; }); if (i === sel) enterRoom(); else if (i >= 0) select(i); }
  }
});
canvas.addEventListener('pointercancel', () => { dragging = false; });

// —— Telefon sensörleri ——
let tilt = null, shake = 0;
const onOrient = e => { if (e.beta != null) tilt = { b: e.beta, g: e.gamma }; };
const onMotion = e => { const a = e.acceleration || e.accelerationIncludingGravity; if (!a) return; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); shake = Math.max(shake, Math.min(4, (e.acceleration ? m : Math.abs(m - 9.8)) * .35)); };
const needsPerm = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
if (needsPerm && 'ontouchstart' in window) $('sensor').style.display = 'inline-block';
else if (!needsPerm) { addEventListener('deviceorientation', onOrient); addEventListener('devicemotion', onMotion); }
$('sensor').onclick = async () => {
  try { const r = await DeviceOrientationEvent.requestPermission(); if (DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission();
    if (r === 'granted') { addEventListener('deviceorientation', onOrient); addEventListener('devicemotion', onMotion); $('sensor').style.display = 'none'; } } catch (_) { $('sensor').textContent = 'Sensör yok'; }
};

// —— Ses ——
let AC = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { } } if (AC?.state === 'suspended') AC.resume(); }
function clink() { if (!AC) return; const t = AC.currentTime; [2350, 3170, 4410].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.12 / (i + 1), t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.2); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 1.3); }); }
function glug() { if (!AC) return; const t = AC.currentTime; for (let i = 0; i < 4; i++) { const o = AC.createOscillator(), g = AC.createGain(), s = t + .12 + i * .13; o.frequency.setValueAtTime(180 + i * 25, s); o.frequency.exponentialRampToValueAtTime(90, s + .1); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.25, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + .12); o.connect(g).connect(AC.destination); o.start(s); o.stop(s + .14); } }

// —— Shot ——
const LEVELS = [[0, 'Ayık'], [.15, 'Çakırkeyif'], [.4, 'Kafalar güzel'], [.65, 'Dünya dönüyor'], [.9, 'Yarın pişman olacaksın']];
const TOASTS = ['Şerefe! 🥂', 'Bir tane daha mı? 😏', 'Oha, yavaş! 🌀', 'Kim bu adam? 🤪', 'Taksi çağırıyorum 🚕'];
function toast(txt) { const t = $('toast'); t.textContent = txt; t.style.opacity = 1; t.style.transform = 'translateX(-50%)'; clearTimeout(toast.h); toast.h = setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translateX(-50%) translateY(-14px)'; }, 1400); }
$('shot').onclick = () => {
  audio(); const lq = items[sel].lq;
  if (lq.S.fill < .1) { lq.reset(); clink(); toast('Yeni şişe açıldı 🍾'); return; }
  if (pour >= 0) return;
  pour = 0; pourDone = false; shots++; glug(); setTimeout(clink, 650);
  lq.S.wobV.add(new THREE.Vector2(0, -1.6));
  $('flash').style.opacity = 1; setTimeout(() => $('flash').style.opacity = 0, 180);
  drunk = Math.min(1.25, drunk + .24);
  toast(TOASTS[Math.min(TOASTS.length - 1, shots - 1)]);
  if (room && myNick()) room.send({ nick: myNick(), text: `🥃 bir shot içti (${shots}.)` });
  navigator.vibrate?.(40);
};
$('ayil').onclick = () => { drunk = 0; toast('Bir kahve, bir su ☕'); };
function updateHUD() {
  let name = LEVELS[0][1]; for (const [v, n] of LEVELS) if (drunk >= v) name = n;
  $('stateTxt').textContent = name; $('shots').textContent = shots;
  $('meter').style.width = Math.min(100, drunk / 1.1 * 100) + '%';
  const empty = items[sel].lq.S.fill < .1;
  $('shot').textContent = empty ? '🍾 Yeni şişe aç' : '🥃 Shot iç';
}

// —— Döngü ——
const qTmp = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Yax = new THREE.Vector3(0, 1, 0);
let last = performance.now(), T = 0, frameN = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; frameN++; idle += dt;
  const d = Math.min(1.2, drunk); drunk = Math.max(0, drunk - dt * .012);
  items.forEach((it, i) => {
    const isSel = i === sel, show = mode === 'lobby' || isSel;
    it.pivot.visible = show;
    if (!show) return;
    let pourTilt = 0;
    if (mode === 'room' && isSel) {
      if (!dragging) rotV.multiplyScalar(Math.exp(-2.2 * dt));
      if (tilt && !dragging) { const target = new THREE.Quaternion().setFromEuler(new THREE.Euler(THREE.MathUtils.degToRad(THREE.MathUtils.clamp(tilt.b - 45, -80, 80)) * .9, 0, THREE.MathUtils.degToRad(-tilt.g) * .9)); it.pivot.quaternion.slerp(target, 1 - Math.exp(-6 * dt)); }
      qTmp.setFromAxisAngle(Yax, rotV.x * dt); it.pivot.quaternion.premultiply(qTmp);
      qTmp.setFromAxisAngle(X, rotV.y * dt); it.pivot.quaternion.premultiply(qTmp);
      if (idle > 3 && !tilt && pour < 0) { const e = new THREE.Euler().setFromQuaternion(it.pivot.quaternion, 'YXZ'); it.pivot.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, e.y + .25 * dt, 0, 'YXZ')), 1 - Math.exp(-1.2 * dt)); }
      if (pour >= 0) { pour += dt; const u = pour / 1.1; pourTilt = Math.sin(Math.min(1, u) * Math.PI) * 1.05;
        if (u > .45 && !pourDone) { it.lq.S.fill = Math.max(.05, it.lq.S.fill - .085); pourDone = true; } if (u >= 1) pour = -1; }
      it.pivot.position.set(it.home.x + Math.sin(T * .9) * 14 * d, it.home.y + 14 + Math.sin(T * 1.3) * 6 * d, 0);
    } else {
      // lobi: seçili şişe hafif yükselir ve döner, diğerleri yavaşça döner
      const e = new THREE.Euler().setFromQuaternion(it.pivot.quaternion, 'YXZ');
      it.spin += dt * (isSel ? .5 : .15);
      it.pivot.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.sin(it.spin) * .6, 0, 'YXZ')), 1 - Math.exp(-3 * dt));
      it.pivot.position.lerp(new THREE.Vector3(it.home.x, it.home.y + (isSel ? 16 : 0), 0), 1 - Math.exp(-5 * dt));
    }
    const baseQ = it.pivot.quaternion.clone();
    if (pourTilt) it.pivot.quaternion.premultiply(qTmp.setFromAxisAngle(X, pourTilt));
    it.lq.update(it.b.root, dt, (isSel ? shake : 0) + (pourTilt ? .05 : 0) + (isSel ? d * .02 : 0), T);
    it.baseQ = baseQ;
  });
  shake *= Math.exp(-6 * dt);
  // kamera
  const tgt = camTarget(), k = 1 - Math.exp(-4 * dt), sway = d * .9;
  camera.position.lerp(tgt.pos.add(new THREE.Vector3(Math.sin(T * .55) * 70 * sway, Math.sin(T * .8) * 30 * sway, 0)), k);
  camLook.lerp(tgt.look, k);
  camera.up.set(Math.sin(T * .7) * .12 * d, 1, 0).normalize(); camera.lookAt(camLook);
  // ışık
  const acc = items[sel].lq.U.uCol.value;
  if (frameN % 2 === 0) studio.updateEnv({ front: 4, back: 1.6, sweep: { x: Math.sin(T * .35) * .7, I: 4.5, tilt: -.28, az: Math.atan2(camera.position.x - camLook.x, camera.position.z) + Math.PI }, aura: { I: .1, col: acc } });
  scene.backgroundIntensity = .85; studio.U.uBgI.value = .85;
  const U = studio.U; U.uTime.value = T * .6; U.uSpot.value = .05;
  U.uA.value.copy(acc); U.uB.value.copy(items[sel].lq.U.uTop.value);
  items.forEach((it, i) => U.uC.value[i]?.set(it.pivot.position.x, 0, it.cfg.dims.W * .7, it.pivot.visible ? (i === sel ? .55 + it.lq.U.uGlow.value * .5 : .18) : 0));
  drunkPass.uniforms.uD.value = d; drunkPass.uniforms.uT.value = T; bloom.strength = .22 + d * .25;
  scene.updateMatrixWorld(); camera.updateMatrixWorld();
  studio.reflect(camera);
  composer.render();
  items.forEach(it => { if (it.baseQ) it.pivot.quaternion.copy(it.baseQ); });
  if (mode === 'room') updateHUD();
  requestAnimationFrame(loop);
}
updateLobbyCard();
const m = location.hash.match(/oda=([\w-]+)/); if (m) { const i = items.findIndex(it => it.cfg.id === m[1]); if (i >= 0) { select(i); enterRoom(); } }
requestAnimationFrame(t => { last = t; document.body.classList.add('ready'); loop(t); });
window.__sise = { items, get sel() { return sel; }, get mode() { return mode; }, get drunk() { return drunk; } };
