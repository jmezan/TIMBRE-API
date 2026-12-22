// Service worker del Portero: recibe los avisos Web Push y los muestra.
// Tiene que estar en la misma carpeta que edificio.html.
const FN = "https://vrgkfaueuszwmocdnylw.supabase.co/functions/v1/puerta";
const KEY = "sb_publishable_F134Y7czJn-F5r1BWR3oRQ_arEXKV2M";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  e.waitUntil((async () => {
    let m = null;
    try { if (e.data) m = e.data.json(); } catch {}
    if (!m) {
      try {
        const sub = await self.registration.pushManager.getSubscription();
        const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY },
          body: JSON.stringify({ accion: "push_pendiente", endpoint: sub && sub.endpoint }) });
        if (r.ok) m = await r.json();
      } catch {}
    }
    m = m || {};
    await self.registration.showNotification(m.titulo || "Portero", {
      body: m.cuerpo || "Hay alguien en la puerta.",
      tag: m.tag || "portero",
      renotify: true,
      requireInteraction: true,
      vibrate: [400, 150, 400, 150, 800],
      data: { url: m.url || null },
    });
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url;
  e.waitUntil((async () => {
    if (url) return self.clients.openWindow(url);
    const ventanas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (ventanas[0]) return ventanas[0].focus();
    return self.clients.openWindow(self.registration.scope);
  })());
});
