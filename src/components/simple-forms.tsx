"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  completeSignUp,
  createGroup,
  requestPasswordReset,
  resetPassword,
  saveProfile,
  signIn,
  signInWithGoogle,
  signUp,
} from "@/app/actions";
import { AvatarPicker } from "@/components/avatar-picker";
import { a11yProps, Field } from "@/components/fields";
import { FriendChecklist, type FriendOption } from "@/components/friend-forms";
import { GroupAvatarPicker } from "@/components/group-avatar";
import { ActionBar } from "@/components/layout-parts";
import { NotificationsSwitch } from "@/components/notification-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormAction } from "@/components/use-form-action";

export function NewGroupForm({ friends }: { friends: FriendOption[] }) {
  const { state, onSubmit, pending, errors } = useFormAction(createGroup);
  return (
    <form onSubmit={onSubmit} className="flex flex-1 flex-col" noValidate>
      <div className="flex flex-col gap-6 px-4 pt-6 pb-4">
        <Field
          id="name"
          label="Nome do grupo"
          error={errors.name}
          hint="Viagem, festa, evento: o que o grupo vai dividir."
        >
          <Input
            {...a11yProps("name", errors.name, true)}
            name="name"
            placeholder="Ex.: Réveillon na praia"
            maxLength={60}
            autoComplete="off"
            autoFocus
          />
        </Field>
        <GroupAvatarPicker error={errors.avatar} />
      </div>
      {friends.length > 0 && (
        <FriendChecklist
          friends={friends}
          legend="Quem entra no grupo"
          legendVisible
        />
      )}
      <p className="px-4 pt-4 pb-6 text-sm text-pencil">
        Você entra no rateio com 1 cota.{" "}
        {friends.length > 0
          ? "Quem você marcar entra só acompanhando. Depois, ajuste as cotas em Rateio."
          : "Depois de criar, adicione seus amigos e ajuste as cotas em Rateio."}
      </p>
      {state.message && (
        <p role="alert" className="px-4 pb-4 font-bold text-correction">
          {state.message}
        </p>
      )}
      <ActionBar>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Criando…" : "Criar grupo"}
        </Button>
      </ActionBar>
    </form>
  );
}

export function ProfileForm({
  initial,
  vapidKey,
}: {
  initial: {
    name: string;
    email: string;
    pixKey: string;
    avatar: string | null;
  };
  /** VAPID public key for this device's notices, or null when they are off. */
  vapidKey: string | null;
}) {
  const router = useRouter();
  const { state, onSubmit, pending, errors } = useFormAction(saveProfile);
  useEffect(() => {
    if (state.ok) {
      // The toast lives in the root layout, so it stays up after the redirect.
      toast.success("Dados salvos");
      router.replace("/");
    }
  }, [state, router]);
  // The save button sits right under the fields it saves. The settings below
  // it (notices, agents, privacy) take effect on their own.
  return (
    <div className="flex flex-col pb-8">
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-6 px-4 pt-6"
        noValidate
      >
        <Field id="name" label="Nome" error={errors.name}>
          <Input
            {...a11yProps("name", errors.name)}
            name="name"
            defaultValue={initial.name}
            autoComplete="name"
          />
        </Field>
        <AvatarPicker
          initial={initial.avatar}
          name={initial.name}
          error={errors.avatar}
        />
        <Field
          id="email"
          label="E-mail"
          hint="O e-mail da conta não muda por aqui."
        >
          <Input
            id="email"
            value={initial.email}
            readOnly
            aria-describedby="email-hint"
            className="bg-muted text-pencil"
          />
        </Field>
        <Field
          id="pixKey"
          label="Chave Pix"
          error={errors.pixKey}
          hint="Quem te dever num grupo copia esta chave para te pagar. Só os membros dos seus grupos a veem."
        >
          <Input
            {...a11yProps("pixKey", errors.pixKey, true)}
            name="pixKey"
            defaultValue={initial.pixKey}
            autoComplete="off"
          />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Salvando…" : "Salvar dados"}
        </Button>
      </form>
      <div className="mx-4 mt-8 flex flex-col gap-5 border-t border-rule pt-5">
        <NotificationsSwitch vapidKey={vapidKey} />
        <div className="border-t border-rule pt-5">
          <Link
            href="/account/agent-access"
            className="-m-1 flex items-center gap-4 rounded-lg p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex-1">
              <span className="block font-bold text-graphite">
                Acesso para agentes
              </span>
              <span className="block text-sm text-pencil">
                Deixe um agente de IA consultar os seus grupos e lançar despesas
                e pagamentos pelo MCP.
              </span>
            </span>
            <ChevronRight aria-hidden className="size-5 text-pencil" />
          </Link>
        </div>
        <p className="border-t border-rule pt-3">
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center font-bold text-ink underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Privacidade e termos
          </Link>
        </p>
      </div>
    </div>
  );
}

function GoogleButton({
  label,
  action,
  friend,
}: {
  label: string;
  action: (form: FormData) => Promise<void>;
  /** The friend link the person came from, carried to the next step. */
  friend?: string;
}) {
  return (
    <form action={action}>
      {friend && <input type="hidden" name="friend" value={friend} />}
      <Button
        type="submit"
        variant="outline"
        size="lg"
        className="w-full border-2"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
          <path
            fill="#4285F4"
            d="M22.6 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6a5.1 5.1 0 0 1-2.2 3.3v2.8h3.6c2-1.9 3.2-4.7 3.2-8.2Z"
          />
          <path
            fill="#34A853"
            d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z"
          />
          <path
            fill="#FBBC05"
            d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 9.9l3.7-2.8Z"
          />
          <path
            fill="#EA4335"
            d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z"
          />
        </svg>
        {label}
      </Button>
    </form>
  );
}

function OrWithEmail() {
  return (
    <div className="flex items-center gap-3 text-sm text-pencil">
      <span className="h-px flex-1 bg-rule" />
      ou com e-mail
      <span className="h-px flex-1 bg-rule" />
    </div>
  );
}

function FormMessage({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="font-bold text-correction">
      {message}
    </p>
  );
}

export function SignInForm({
  googleEnabled,
  notice,
}: {
  googleEnabled: boolean;
  /** A message from the step before, like a failed Google sign-in. */
  notice?: string;
}) {
  const { state, onSubmit, pending, errors } = useFormAction(signIn);
  return (
    <div className="flex flex-col gap-6">
      {notice && (
        <p className="rounded-xl bg-secondary px-4 py-3 text-graphite">
          {notice}
        </p>
      )}
      {googleEnabled && (
        <>
          <GoogleButton label="Entrar com Google" action={signInWithGoogle} />
          <OrWithEmail />
        </>
      )}
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <Field id="email" label="E-mail" error={errors.email}>
          <Input
            {...a11yProps("email", errors.email)}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
          />
        </Field>
        <Field id="password" label="Senha" error={errors.password}>
          <Input
            {...a11yProps("password", errors.password)}
            name="password"
            type="password"
            autoComplete="current-password"
          />
        </Field>
        <FormMessage message={state.message} />
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Entrando…" : "Entrar"}
        </Button>
        <Link
          href="/forgot-password"
          className="self-center text-sm font-bold text-ink underline underline-offset-4"
        >
          Esqueci a senha
        </Link>
      </form>
      <p className="text-center text-graphite">
        Ainda não tem conta?{" "}
        <Link
          href="/sign-up"
          className="font-bold text-ink underline underline-offset-4"
        >
          Criar conta
        </Link>
      </p>
    </div>
  );
}

export function SignUpForm({
  friend,
  googleEnabled,
}: {
  /** Set when the person came from someone's friend link. */
  friend?: { code: string; name: string };
  googleEnabled: boolean;
}) {
  const { state, onSubmit, pending, errors } = useFormAction(signUp);
  return (
    <div className="flex flex-col gap-6">
      {friend && (
        <p className="rounded-xl bg-secondary px-4 py-3 text-graphite">
          Convite de <strong className="text-ink">{friend.name}</strong>: ao
          criar a conta, vocês já ficam amigos no Ted Split.
        </p>
      )}
      {googleEnabled && (
        <>
          <GoogleButton
            label="Continuar com Google"
            action={signInWithGoogle}
            friend={friend?.code}
          />
          <OrWithEmail />
        </>
      )}
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        {friend && <input type="hidden" name="friend" value={friend.code} />}
        <Field id="name" label="Nome" error={errors.name}>
          <Input
            {...a11yProps("name", errors.name)}
            name="name"
            autoComplete="name"
          />
        </Field>
        <AvatarPicker error={errors.avatar} />
        <Field id="email" label="E-mail" error={errors.email}>
          <Input
            {...a11yProps("email", errors.email)}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
          />
        </Field>
        <Field
          id="password"
          label="Senha"
          error={errors.password}
          hint="Pelo menos 8 caracteres."
        >
          <Input
            {...a11yProps("password", errors.password, true)}
            name="password"
            type="password"
            autoComplete="new-password"
          />
        </Field>
        <Field
          id="pixKey"
          label="Chave Pix"
          error={errors.pixKey}
          hint="Obrigatória: é para ela que o grupo vai te pagar. Pode ser e-mail, celular ou chave aleatória."
        >
          <Input
            {...a11yProps("pixKey", errors.pixKey, true)}
            name="pixKey"
            autoComplete="off"
          />
        </Field>
        <FormMessage message={state.message} />
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Criando conta…" : "Criar conta"}
        </Button>
      </form>
      <p className="text-center text-graphite">
        Já tem conta?{" "}
        <Link
          href="/sign-in"
          className="font-bold text-ink underline underline-offset-4"
        >
          Entrar
        </Link>
      </p>
    </div>
  );
}

/** After signing up with Google: the Pix key is required, the avatar optional. */
export function WelcomeForm({
  name,
  friend,
}: {
  name: string;
  /** The friend link the person came from, if any. */
  friend?: string;
}) {
  const { onSubmit, pending, errors } = useFormAction(completeSignUp);
  return (
    <form onSubmit={onSubmit} className="flex flex-1 flex-col" noValidate>
      {friend && <input type="hidden" name="friend" value={friend} />}
      <div className="flex flex-col gap-6 px-4 py-6">
        <Field
          id="pixKey"
          label="Chave Pix"
          error={errors.pixKey}
          hint="Obrigatória: é para ela que o grupo vai te pagar. Pode ser e-mail, celular ou chave aleatória."
        >
          <Input
            {...a11yProps("pixKey", errors.pixKey, true)}
            name="pixKey"
            autoComplete="off"
            autoFocus
          />
        </Field>
        <AvatarPicker name={name} error={errors.avatar} />
      </div>
      <ActionBar>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Salvando…" : "Começar"}
        </Button>
      </ActionBar>
    </form>
  );
}

export function ForgotPasswordForm() {
  const { state, onSubmit, pending, errors } =
    useFormAction(requestPasswordReset);
  if (state.ok) {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-xl bg-secondary px-4 py-3 text-graphite">
          {state.message}
        </p>
        <Link
          href="/sign-in"
          className="self-center font-bold text-ink underline underline-offset-4"
        >
          Voltar para Entrar
        </Link>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <p className="text-graphite">
        Digite o e-mail da sua conta. Mandamos um link para você criar uma senha
        nova.
      </p>
      <Field id="email" label="E-mail" error={errors.email}>
        <Input
          {...a11yProps("email", errors.email)}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoFocus
        />
      </Field>
      <FormMessage message={state.message} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Enviando…" : "Mandar o link"}
      </Button>
      <Link
        href="/sign-in"
        className="self-center text-sm font-bold text-ink underline underline-offset-4"
      >
        Voltar para Entrar
      </Link>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const { state, onSubmit, pending, errors } = useFormAction(resetPassword);
  useEffect(() => {
    if (state.ok) {
      toast.success("Senha trocada", {
        description: "Entre com a senha nova.",
      });
      router.replace("/sign-in");
    }
  }, [state, router]);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="token" value={token} />
      <Field
        id="password"
        label="Senha nova"
        error={errors.password}
        hint="Pelo menos 8 caracteres."
      >
        <Input
          {...a11yProps("password", errors.password, true)}
          name="password"
          type="password"
          autoComplete="new-password"
          autoFocus
        />
      </Field>
      <FormMessage message={state.message} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Salvando…" : "Salvar senha nova"}
      </Button>
    </form>
  );
}
