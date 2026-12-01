// Multiplayer message formats, shared with server/src/index.js (keep the two in step).
//   state    client -> server, 10 bytes: type, x, y, z (decimetres), yaw (0-255), flags, speed (0.1 m/s)
//   snapshot server -> client: type, players in room, n, then n x (id, x, y, z, yaw, flags, speed) = 4 + 11n bytes
export const STATE = 1;
export const SNAPSHOT = 2;
export const FLAG_RIDING = 1;
export const FLAG_AIRBORNE = 2;
const TAU = Math.PI * 2;
const dm = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 10)));

export function encodeState(x, y, z, yaw, flags, speed) {
  const buf = new ArrayBuffer(10);
  const v = new DataView(buf);
  v.setUint8(0, STATE);
  v.setInt16(1, dm(x), true);
  v.setInt16(3, dm(y), true);
  v.setInt16(5, dm(z), true);
  v.setUint8(7, Math.round(((((yaw % TAU) + TAU) % TAU) / TAU) * 256) & 255);
  v.setUint8(8, flags & 3);
  v.setUint8(9, Math.max(0, Math.min(255, Math.round(speed * 10))));
  return buf;
}

export function decodeSnapshot(buf) {
  const v = new DataView(buf);
  if (v.byteLength < 4 || v.getUint8(0) !== SNAPSHOT) return null;
  const n = v.getUint16(2, true);
  if (v.byteLength < 4 + n * 11) return null;
  const players = [];
  for (let i = 0, o = 4; i < n; i++, o += 11) {
    players.push({
      id: v.getUint16(o, true),
      x: v.getInt16(o + 2, true) / 10,
      y: v.getInt16(o + 4, true) / 10,
      z: v.getInt16(o + 6, true) / 10,
      yaw: (v.getUint8(o + 8) / 256) * TAU,
      flags: v.getUint8(o + 9),
      speed: v.getUint8(o + 10) / 10,
    });
  }
  return { count: v.getUint8(1), players };
}
