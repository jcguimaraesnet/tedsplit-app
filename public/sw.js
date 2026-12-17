// Service worker of the Ted Split PWA: shows Web Push notices and opens the
// screen a notice points to when it is tapped.

self.addEventListener("push", (event) => {
  let notice = {};
  try {
    notice = event.data ? event.data.json() : {};
  } catch {
    notice = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(notice.title || "Ted Split", {
      body: notice.body || "",
      icon: "/icon.svg",
      lang: "pt-BR",
      data: { url: notice.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Only screens of this app: never a URL from elsewhere.
  const target = new URL(
    event.notification.data?.url || "/",
    self.location.origin,
  );
  const url =
    target.origin === self.location.origin ? target.href : self.location.origin;
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windows) => {
        for (const w of windows) {
          if (w.url === url && "focus" in w) return w.focus();
        }
        return self.clients.openWindow(url);
      }),
  );
});
