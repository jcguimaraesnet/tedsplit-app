// Notices sent to people's devices.
//
// Prototype: there is no Web Push yet. The service worker, the VAPID keys and
// the subscriptions table come with the server and the database, so this only
// logs what would be sent. The screens and actions already call it.

export type Notice = {
  title: string;
  body: string;
  /** Screen the notice opens when tapped. */
  url: string;
};

/** Sends a notice to every device where the person turned notices on. */
export async function notifyUser(userId: string, notice: Notice) {
  console.info(`[notify] ${userId}: ${notice.title} — ${notice.body}`);
}
