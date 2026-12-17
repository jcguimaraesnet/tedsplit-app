import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { signInWithGoogle } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { googleEnabled } from "@/lib/auth";
import { PERSON_COLORS, plural } from "@/lib/format";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import styles from "./opening.module.css";

export const metadata = { title: { absolute: "Ted Split" } };

/**
 * The opening screen, the first thing someone without a session sees: Ted,
 * a sample split, what the app is, a sample conversation with Ted, and the
 * ways in.
 */
export default async function Opening() {
  if (await getSession()) redirect("/");

  return (
    <div className="flex flex-1 flex-col bg-secondary">
      <header className="relative z-10 px-6 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <h1
          className={cn(
            "text-xl leading-tight font-extrabold text-ink",
            styles.rise,
          )}
          style={{ animationDelay: "0.3s" }}
        >
          Ted Split
        </h1>
      </header>

      <main className="flex flex-1 flex-col items-center px-5 pt-3">
        <TedBadge />

        <ExampleSplit />

        <p
          className={cn(
            "relative z-10 mt-6 self-stretch px-1 text-[1.1875rem] leading-[1.2] font-extrabold tracking-[-0.01em] text-ink",
            styles.rise,
          )}
          style={{ animationDelay: "2.2s" }}
        >
          Um app de rateio de contas para você conversar na{" "}
          <span className={styles.highlight}>sua inteligência artificial.</span>
        </p>

        <div
          role="img"
          aria-label="Conversa de exemplo: alguém lança o aluguel da casa, o Ted divide pelas 8 cotas do grupo e avisa Bárbara que ela deve R$ 600,00"
          className="relative z-10 mt-4 flex w-full flex-col gap-2 rounded-3xl bg-paper p-3 shadow-card"
        >
          <Message
            delay={2.6}
            avatar={
              <Avatar
                name="Rafael"
                color={PERSON_COLORS[0]}
                emoji="🌊"
                size="sm"
                className="size-[1.625rem] text-sm"
              />
            }
          >
            Adicione a despesa aluguel da casa por <b>R$ 4.800,00</b>
          </Message>

          <div className="relative">
            <TypingDots />
            <Message delay={4.1} fromTed>
              Registrado! Sua despesa foi dividida por 8 cotas.
            </Message>
          </div>

          <Message
            delay={4.9}
            avatar={
              <Avatar
                name="Bárbara"
                color={PERSON_COLORS[5]}
                size="sm"
                className="size-[1.625rem]"
              />
            }
          >
            E quanto estou devendo?
          </Message>

          <Message delay={5.6} fromTed>
            Bárbara, você está devendo{" "}
            <b className="text-highlighter">R$ 600,00</b> no grupo.
          </Message>
        </div>
      </main>

      <div
        className={cn(
          "mt-8 rounded-t-[2rem] bg-paper px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgb(28_61_150/0.08)]",
          styles.rise,
        )}
        style={{ animationDelay: "0.55s" }}
      >
        <div className="flex flex-col gap-2.5">
          {googleEnabled && (
            <form action={signInWithGoogle}>
              <button
                type="submit"
                className={cn(
                  entryButton,
                  "w-full border-2 border-ink/55 bg-paper text-graphite",
                )}
              >
                <GoogleLogo />
                Entrar com Google
              </button>
            </form>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/sign-up"
              className={cn(
                entryButton,
                "bg-ink text-base font-extrabold text-primary-foreground shadow-lift hover:bg-ink/90",
              )}
            >
              Criar conta
            </Link>
            <Link
              href="/sign-in"
              className={cn(
                entryButton,
                "border-2 border-ink/55 bg-paper text-base whitespace-nowrap text-ink",
              )}
            >
              Entrar com e-mail
            </Link>
          </div>
        </div>
        <p className="mt-4 text-center text-[0.8125rem] text-pencil">
          Ao continuar, você aceita os{" "}
          <Link
            href="/terms"
            className="font-bold underline underline-offset-4"
          >
            termos de uso
          </Link>{" "}
          e a{" "}
          <Link
            href="/privacy"
            className="font-bold underline underline-offset-4"
          >
            política de privacidade
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

const entryButton =
  "flex h-14 items-center justify-center gap-2.5 rounded-[1.125rem] text-[1.0625rem] font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px";

// The sample split under Ted: four people, eight shares.
const example = [
  { name: "Ana", shares: 2, color: PERSON_COLORS[0] },
  { name: "Carlos", shares: 2, color: PERSON_COLORS[1] },
  { name: "Rita", shares: 1, color: PERSON_COLORS[2] },
  { name: "Paulo", shares: 3, color: PERSON_COLORS[4] },
];

/** The split bar, built segment by segment, with each one's shares below. */
function ExampleSplit() {
  return (
    <div className="relative z-10 mt-6 w-full px-1">
      <div
        role="img"
        aria-label={`Rateio de exemplo: ${example.map((p) => `${p.name}, ${plural(p.shares, "cota", "cotas")}`).join("; ")}`}
        className="flex h-11 gap-1"
      >
        {example.map((p, i) => (
          <span
            key={p.name}
            aria-hidden
            className={cn(
              "flex min-w-0 items-center overflow-hidden rounded-xl text-sm font-extrabold",
              p.shares === 1 ? "px-1" : "px-2.5",
              styles.grow,
            )}
            style={{
              flexGrow: p.shares,
              flexBasis: 0,
              backgroundColor: p.color.background,
              color: p.color.text,
              animationDelay: `${1.1 + i * 0.15}s`,
            }}
          >
            {p.name}
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className={cn(
          "mt-1.5 flex gap-1 text-[0.8125rem] whitespace-nowrap text-pencil",
          styles.rise,
        )}
        style={{ animationDelay: "2s" }}
      >
        {example.map((p) => (
          <span
            key={p.name}
            className={p.shares === 1 ? "" : "pl-0.5"}
            style={{ flexGrow: p.shares, flexBasis: 0 }}
          >
            {plural(p.shares, "cota", "cotas")}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Ted on an ink disc, with ripples around him. */
function TedBadge() {
  return (
    <div className={cn("relative size-24 shrink-0", styles.badge)}>
      {[0.6, 1.8, 3].map((delay) => (
        <span
          key={delay}
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-full border-2 border-ink/35",
            styles.ring,
          )}
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
      <div className="absolute inset-0 flex items-center justify-center rounded-full bg-ink shadow-[0_10px_24px_rgb(28_61_150/0.3)]">
        <div className={styles.float}>
          <TedFace animated className="w-[4.25rem]" />
        </div>
      </div>
    </div>
  );
}

/**
 * The robot from the app icon, white on ink (src/app/icon.svg), with a yellow
 * antenna. Animated, it blinks, glows and talks.
 */
function TedFace({
  animated = false,
  className,
}: {
  animated?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 -2 48 46"
      role={animated ? "img" : undefined}
      aria-label={animated ? "Ted, o robô do Ted Split" : undefined}
      aria-hidden={animated ? undefined : true}
      className={className}
    >
      <line
        x1="24"
        y1="9"
        x2="24"
        y2="5"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {animated && (
        <circle
          cx="24"
          cy="4"
          r="5"
          fill="var(--highlighter)"
          opacity="0.4"
          className={styles.glow}
        />
      )}
      <circle cx="24" cy="4" r="3" fill="var(--highlighter)" />
      <rect x="2.5" y="20" width="5" height="11" rx="2.5" fill="#ffffff" />
      <rect x="40.5" y="20" width="5" height="11" rx="2.5" fill="#ffffff" />
      <rect x="6" y="9" width="36" height="33" rx="11" fill="#ffffff" />
      <g className={animated ? styles.eyes : undefined}>
        <circle cx="17" cy="21" r="4" fill="var(--ink)" />
        <circle cx="31" cy="21" r="4" fill="var(--ink)" />
        <circle cx="17.8" cy="21.6" r="1.7" fill="#ffffff" />
        <circle cx="31.8" cy="21.6" r="1.7" fill="#ffffff" />
      </g>
      <g className={animated ? styles.mouth : undefined}>
        <rect x="14" y="30.5" width="8" height="4" rx="1.2" fill="#2e86ab" />
        <rect x="22.8" y="30.5" width="4" height="4" rx="1.2" fill="#e07a1f" />
        <rect
          x="27.6"
          y="30.5"
          width="6.4"
          height="4"
          rx="1.2"
          fill="#1f8a70"
        />
      </g>
    </svg>
  );
}

function TedAvatar() {
  return (
    <span className="flex size-[1.625rem] shrink-0 items-center justify-center rounded-full bg-ink">
      <TedFace className="w-[1.1rem]" />
    </span>
  );
}

/** One chat bubble. Ted's are in ink; people's are on the desk. */
function Message({
  delay,
  fromTed = false,
  avatar,
  children,
}: {
  delay: number;
  fromTed?: boolean;
  avatar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={cn("flex items-end gap-2", styles.message)}
      style={{ animationDelay: `${delay}s` }}
    >
      {fromTed ? <TedAvatar /> : avatar}
      <p
        className={cn(
          "max-w-[16.25rem] rounded-2xl rounded-bl-[0.3rem] px-2.5 py-2 text-[0.84375rem] leading-[1.35]",
          fromTed ? "bg-ink text-primary-foreground" : "bg-desk text-graphite",
        )}
      >
        {children}
      </p>
    </div>
  );
}

/** Ted typing, right before his first answer. */
function TypingDots() {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute top-0 left-[2.125rem] flex h-[2.125rem] items-center gap-1 rounded-2xl rounded-bl-[0.3rem] bg-ink px-3",
        styles.typing,
      )}
    >
      {[0, 0.15, 0.3].map((delay) => (
        <span
          key={delay}
          className={cn("size-1.5 rounded-full bg-paper", styles.dot)}
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </div>
  );
}

function GoogleLogo() {
  return (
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
  );
}
