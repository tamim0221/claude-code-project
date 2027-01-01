/* ربط مباشر بين الجوالين عبر خوادم MQTT عامة ومجانية. ننشر على كل خادم متاح ونتجاهل المكرر.
   الشخصية السرية ما تنرسل إلا بعد الفوز. */
{
const URLS = window.BROKERS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const ROOT = 'khammen-alshakhs-v1/', ALIVE = 10000;
let code = null, mine = {}, seq = 0, others = new Map(), onPeers = null, onConn = null, was = null;
const clients = URLS.map(u => {
  const c = mqtt.connect(u, { clientId: 'kh' + Math.random().toString(36).slice(2, 14), keepalive: 25, reconnectPeriod: 3000, connectTimeout: 8000, clean: true });
  c.on('connect', () => { if (code) c.subscribe(ROOT + code + '/+'); send(); conn() });
  c.on('close', conn); c.on('error', () => {});
  c.on('message', (t, buf) => {
    if (!code || buf.length > 8000 || !t.startsWith(ROOT + code + '/')) return;
    let m; try { m = JSON.parse(buf.toString()) } catch { return }
    const g = m?.g; if (!Number.isFinite(m?.q) || typeof m.i != 'string' || m.i == mine.g?.i) return;
    const old = others.get(m.i);
    if (old && old.q >= m.q) return;              // نسخة مكررة أو قديمة
    if (!old && others.size >= 20) return;
    others.set(m.i, { q: m.q, at: Date.now(), g: m.bye ? null : g });
    if (!old && !m.bye) send();                   // عرّف الداخل الجديد بحالتنا فوراً
    fire();
  });
  return c;
});
const up = () => clients.some(c => c.connected);
function conn() { const u = up(); if (u !== was) { was = u; onConn?.(u) } }
function fire() { onPeers?.({ peers: room.peers() }) }
function send(bye) {
  const g = mine.g; if (!code || !g) return;
  seq = Math.max(seq + 1, Date.now());
  const s = JSON.stringify({ q: seq, i: g.i, ...(bye ? { bye: 1 } : { g }) });
  for (const c of clients) if (c.connected) c.publish(ROOT + code + '/' + g.i, s);
}
const room = {
  peers: () => [{ sameTab: true, presence: mine }, ...[...others.values()].filter(o => o.g && Date.now() - o.at < ALIVE).map(o => ({ sameTab: false, presence: { g: o.g } }))],
  onPeers(f) { onPeers = f; setTimeout(fire) },
  onConnection(f) { onConn = f; was = up(); setTimeout(() => f(up())) },
  async presence(p) {
    const next = p.g?.c || null;
    if (next != code) {
      send(true);
      for (const c of clients) if (c.connected) { if (code) c.unsubscribe(ROOT + code + '/+'); if (next) c.subscribe(ROOT + next + '/+') }
      code = next; others.clear();
    }
    mine = p; send(); setTimeout(fire);
  }
};
setInterval(() => { send(); fire() }, 2500);
addEventListener('pagehide', () => send(true));
document.addEventListener('visibilitychange', () => { if (!document.hidden) { for (const c of clients) if (!c.connected) c.reconnect(); send() } });
window.SOLO = true;
window.claude = { use: n => n != 'room' ? Promise.resolve(null) : new Promise(r => { const t = Date.now(), k = setInterval(() => { if (up() || Date.now() - t > 20000) { clearInterval(k); r(up() ? room : null) } }, 100) }) };
}
