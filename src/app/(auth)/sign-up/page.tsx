import { SignUpForm } from "@/components/simple-forms";
import * as repo from "@/lib/data/repository";

export const metadata = { title: "Criar conta" };

export default async function SignUp({ searchParams }: PageProps<"/sign-up">) {
  const { friend } = await searchParams;
  const code = typeof friend === "string" ? friend : undefined;
  const owner = code ? await repo.findUserByFriendCode(code) : null;
  return (
    <SignUpForm
      friend={owner && code ? { code, name: owner.name } : undefined}
    />
  );
}
