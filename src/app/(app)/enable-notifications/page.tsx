import { NotificationsPrompt } from "@/components/notification-settings";
import { TedLogo } from "@/components/ted-logo";
import { vapidPublicKey } from "@/lib/notify";

export const metadata = { title: "Avisos" };

/** Right after signing up, by e-mail or with Google. */
export default function EnableNotifications() {
  return (
    <>
      <header className="px-4 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <TedLogo />
        <h1 className="mt-8 text-[1.75rem] leading-tight font-bold text-ink">
          Quer receber avisos no celular?
        </h1>
        <p className="mt-2 text-graphite">
          O Ted avisa quando alguém registrar um pagamento para você ou te
          lembrar de uma dívida. Só isso.
        </p>
      </header>
      <NotificationsPrompt vapidKey={vapidPublicKey} />
    </>
  );
}
