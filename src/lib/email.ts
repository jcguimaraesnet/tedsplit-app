// E-mail through Resend (verification and "esqueci a senha"). Without
// RESEND_API_KEY, development prints the e-mail to the log; production only
// records that it was not sent, because the links carry tokens.

type Email = { to: string; subject: string; text: string };

export async function sendEmail({ to, subject, text }: Email) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      console.warn(`[email] not sent (no RESEND_API_KEY): ${subject}`);
    } else {
      console.info(`[email] to ${to}: ${subject}\n${text}`);
    }
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? "Ted Split <nao-responda@tedsplit.app>",
      to,
      subject,
      text,
    }),
  });
  if (!response.ok) {
    console.error(`[email] Resend answered ${response.status}: ${subject}`);
  }
}
