import { signOut } from "@/app/actions";
import { TopBar } from "@/components/layout-parts";
import { ProfileForm } from "@/components/simple-forms";
import * as repo from "@/lib/data/repository";
import { vapidPublicKey } from "@/lib/notify";

export const metadata = { title: "Sua conta" };

export default async function Account() {
  const me = await repo.currentUser();
  return (
    <>
      <TopBar
        title="Sua conta"
        backHref="/"
        right={
          <form action={signOut}>
            <button
              type="submit"
              className="mr-2 rounded-lg px-3 py-2 font-bold text-correction outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Sair
            </button>
          </form>
        }
      />
      <ProfileForm
        initial={{
          name: me.name,
          email: me.email,
          pixKey: me.pixKey,
          avatar: me.avatar ?? null,
        }}
        vapidKey={vapidPublicKey}
      />
    </>
  );
}
