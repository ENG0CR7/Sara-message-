// Service Worker for Sara Message website
// Place this file in the website's root directory beside index.html.

const SITE_URL = "https://eng0cr7.github.io/Sara-message-/";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};

  if (event.data) {
    try {
      data = event.data.json();
    } catch {
      data = { body: event.data.text() };
    }
  }

  const title = data.title || "رسالة جديدة";
  const options = {
    body: data.body || "يوجد تحديث جديد على الصفحة.",
    icon: data.icon || `${SITE_URL}favicon.ico`,
    badge: data.badge || `${SITE_URL}favicon.ico`,
    data: {
      url: data.url || SITE_URL
    },
    renotify: false,
    tag: data.tag || "sara-message-update"
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || SITE_URL,
    SITE_URL
  ).href;

  event.waitUntil((async () => {
    const windowClients = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    for (const client of windowClients) {
      if (client.url.startsWith(SITE_URL) && "focus" in client) {
        await client.focus();
        if ("navigate" in client && client.url !== targetUrl) {
          await client.navigate(targetUrl);
        }
        return;
      }
    }

    if (self.clients.openWindow) {
      await self.clients.openWindow(targetUrl);
    }
  })());
});
