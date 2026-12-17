import { SignInForm } from "@/components/simple-forms";
import { googleEnabled } from "@/lib/auth";

export const metadata = { title: "Entrar" };

export default async function SignIn({ searchParams }: PageProps<"/sign-in">) {
  const { erro } = await searchParams;
  return (
    <SignInForm
      googleEnabled={googleEnabled}
      notice={
        erro === "google"
          ? "Não deu para entrar com o Google. Se você já tem conta com este e-mail, entre com a senha."
          : undefined
      }
    />
  );
}
