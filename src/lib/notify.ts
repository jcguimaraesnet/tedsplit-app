import { after } from "next/server";
import { sendNotification, setVapidDetails } from "web-push";
import * as repo from "@/lib/data/repository";

// Notices sent to people's devices, through Web Push. The push services of
// Google, Apple and Mozilla deliver them for free; the app signs each one
// with its VAPID keys. Without the keys (development without .env.local),
// the notice only goes to the log.

export type Notice = {
  title: string;
  body: string;
  /** Screen the notice opens when tapped. */
  url: string;
};

const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;

/** Given to the browser so it can subscribe; null when notices are off. */
export const vapidPublicKey = publicKey && privateKey ? publicKey : null;

if (publicKey && privateKey) {
  setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:contato@tedsplit.app",
    publicKey,
    privateKey,
  );
}

/** Push services the app sends to. Anything else is refused when saving. */
const PUSH_HOSTS = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "push.apple.com",
  "notify.windows.com",
];

export function isPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return (
      url.protocol === "https:" &&
      PUSH_HOSTS.some(
        (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
      )
    );
  } catch {
    return false;
  }
}

async function send(userId: string, notice: Notice) {
  if (!vapidPublicKey) {
    console.info(`[notify] ${userId}: ${notice.title} — ${notice.body}`);
    return;
  }
  const devices = await repo.pushSubscriptionsOf(userId);
  await Promise.all(
    devices.map(async (device) => {
      try {
        await sendNotification(
          {
            endpoint: device.endpoint,
            keys: { p256dh: device.p256dh, auth: device.auth },
          },
          JSON.stringify(notice),
          { TTL: 60 * 60 * 24 },
        );
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        // The device unsubscribed or the browser was reset: forget it.
        if (status === 404 || status === 410) {
          await repo.forgetPushEndpoint(device.endpoint);
        } else {
          console.error(`[notify] push failed with status ${status}`);
        }
      }
    }),
  );
}

/**
 * Sends a notice to every device where the person turned notices on. It goes
 * out after the response, so the screen never waits for the push services.
 */
export function notifyUser(userId: string, notice: Notice) {
  after(() => send(userId, notice));
}
