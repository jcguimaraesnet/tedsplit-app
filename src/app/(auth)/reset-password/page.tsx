import Link from "next/link";
import { ResetPasswordForm } from "@/components/simple-forms";

export const metadata = { title: "Senha nova" };

/** Opened from the "trocar a senha" e-mail, with ?token=. */
export default async function ResetPassword({
  searchParams,
}: PageProps<"/reset-password">) {
  const { token, error } = await searchParams;
  if (typeof token !== "string" || error) {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-xl bg-secondary px-4 py-3 text-graphite">
          Este link expirou ou já foi usado.
        </p>
        <Link
          href="/forgot-password"
          className="self-center font-bold text-ink underline underline-offset-4"
        >
          Pedir outro link
        </Link>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
