// Oda sohbeti — DEMO taşıyıcı: localStorage + BroadcastChannel (aynı tarayıcının sekmeleri arası).
// Gerçek zamanlı sunucu (TASKS.md #1) bu dosyadaki aynı arayüzü uygulamalı:
//   const room = joinRoom(roomId); room.history(); room.send({nick, text}); room.onMessage(cb); room.leave();
const KEY = id => `sise-odalari:chat:${id}`;
const MAX = 200;

export function joinRoom(roomId) {
  let listeners = [];
  const ch = 'BroadcastChannel' in window ? new BroadcastChannel(KEY(roomId)) : null;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY(roomId)) || '[]'); } catch (_) { return []; } };
  const write = list => { try { localStorage.setItem(KEY(roomId), JSON.stringify(list.slice(-MAX))); } catch (_) { } };
  if (ch) ch.onmessage = e => listeners.forEach(f => f(e.data));
  return {
    history: read,
    send({ nick, text }) {
      const m = { id: crypto.randomUUID?.() || String(Date.now() + Math.random()), nick: nick.slice(0, 20), text: text.slice(0, 400), t: Date.now() };
      write([...read(), m]); ch?.postMessage(m); listeners.forEach(f => f(m, true)); return m;
    },
    onMessage(cb) { listeners.push(cb); },
    leave() { listeners = []; ch?.close(); },
  };
}
