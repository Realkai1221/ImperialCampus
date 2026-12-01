// Pages Function: connects the website to the multiplayer rooms Worker (imperial-mp, see /server).
//   /api/mp/ws?room=N   opens a WebSocket into room N (1..ROOMS)
//   /api/mp/status      how many players are online, for the title screen
const ROOMS = 6;
const ALLOWED_ORIGIN = /^(https:\/\/([a-z0-9-]+\.)?imperial-simulator\.pages\.dev|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra } });

const room = (env, n) => env.ROOMS.get(env.ROOMS.idFromName(`campus-${n}`));

export async function onRequest({ request, env, params }) {
  const path = Array.isArray(params.path) ? params.path.join('/') : String(params.path || '');
  if (!env.ROOMS) return json({ ok: false, error: 'Multiplayer is not set up yet' }, 503);

  if (path === 'ws') {
    if (!ALLOWED_ORIGIN.test(request.headers.get('Origin') || '')) return new Response('Forbidden', { status: 403 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    const n = Number(new URL(request.url).searchParams.get('room'));
    return room(env, Number.isInteger(n) && n >= 1 && n <= ROOMS ? n : 1).fetch(request);
  }

  if (path === 'status') {
    // Rooms fill in order, so count until the first empty one.
    let online = 0;
    for (let n = 1; n <= ROOMS; n++) {
      let count = 0;
      try {
        const res = await room(env, n).fetch('https://room/count');
        count = (await res.json()).count || 0;
      } catch {
        count = 0;
      }
      online += count;
      if (count === 0) break;
    }
    return json({ ok: true, online }, 200, { 'cache-control': 'public, max-age=15' });
  }

  return new Response('Not found', { status: 404 });
}
