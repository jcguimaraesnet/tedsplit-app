import { HandCoins } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { CopyPixKey } from "@/components/copy-buttons";
import { SectionTitle } from "@/components/layout-parts";
import { RemindDebtButton } from "@/components/remind-debt-button";
import { Button } from "@/components/ui/button";
import { loadGroup } from "@/lib/data/group-context";
import * as repo from "@/lib/data/repository";
import { formatBRL } from "@/lib/domain/money";
import { firstName, plural, todayInBrasilia } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Saldos" };

export default async function Balances({
  params,
}: PageProps<"/groups/[id]/balances">) {
  const { id } = await params;
  const {
    group,
    me,
    iParticipate,
    users,
    nameOf,
    colorOf,
    avatarOf,
    summary,
    transfers,
  } = await loadGroup(id);
  const reminded = new Set(
    await repo.remindedToday(group.id, me.id, todayInBrasilia()),
  );
  const myBalance =
    summary.rows.find((r) => r.userId === me.id)?.balanceCents ?? 0;
  const base = `/groups/${group.id}`;
  // "Você" gets the highlighter: it is the user's part.
  const who = (userId: string, capitalized: boolean) =>
    userId === me.id ? (
      <mark className="rounded bg-highlighter px-0.5 font-bold text-inherit">
        {capitalized ? "Você" : "você"}
      </mark>
    ) : (
      <span className="font-bold">{firstName(nameOf(userId))}</span>
    );

  return (
    <main className="flex-1 pb-8">
      <section
        aria-labelledby="my-balance"
        className={cn(
          "mx-4 mt-3.5 rounded-3xl p-[1.125rem]",
          myBalance !== 0 ? "highlighter-fill" : "bg-paper shadow-card",
        )}
      >
        <h2
          id="my-balance"
          className="text-[0.9375rem] font-bold text-graphite"
        >
          {myBalance > 0 && "Seu saldo · você tem a receber"}
          {myBalance < 0 && "Seu saldo · você deve"}
          {myBalance === 0 &&
            (iParticipate ? "Seu saldo" : "Você só acompanha este grupo")}
        </h2>
        {myBalance !== 0 ? (
          <p
            className={cn(
              "money mt-0.5 text-[2.375rem] leading-[1.1] font-extrabold tracking-[-0.01em]",
              myBalance > 0 ? "text-ink" : "text-correction",
            )}
          >
            {formatBRL(Math.abs(myBalance))}
          </p>
        ) : (
          <p className="mt-1 text-2xl font-bold text-ink">
            {iParticipate ? "Você está quite." : "Você não tem nada a pagar."}
          </p>
        )}
      </section>

      <div className="flex items-baseline justify-between gap-3 px-5 pt-5 pb-2">
        <h2 id="settle" className="text-lg font-extrabold text-ink">
          Para acertar
        </h2>
        {group.simplifyDebts && transfers.length > 0 && (
          <Link
            href={`${base}/breakdown`}
            className="text-sm font-bold text-ink underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Ver o cálculo
          </Link>
        )}
      </div>
      {transfers.length === 0 ? (
        <p className="px-5 text-graphite">
          Ninguém deve nada. As contas estão acertadas.
        </p>
      ) : (
        <ul
          aria-labelledby="settle"
          className="mx-4 divide-y divide-rule overflow-hidden rounded-3xl bg-paper shadow-card"
        >
          {transfers.map((t) => {
            const payee = users[t.to];
            return (
              <li key={`${t.from}-${t.to}`} className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex shrink-0 -space-x-2">
                    <Avatar
                      name={nameOf(t.from)}
                      color={colorOf(t.from)}
                      emoji={avatarOf(t.from)}
                      size="sm"
                      className="ring-2 ring-paper"
                    />
                    <Avatar
                      name={nameOf(t.to)}
                      color={colorOf(t.to)}
                      emoji={avatarOf(t.to)}
                      size="sm"
                      className="ring-2 ring-paper"
                    />
                  </div>
                  <p className="min-w-0 flex-1 leading-snug text-graphite">
                    {who(t.from, true)} paga para {who(t.to, false)}
                  </p>
                  <p className="money text-[1.0625rem] font-extrabold text-ink">
                    {formatBRL(t.amountCents)}
                  </p>
                </div>
                <div className="mt-2.5 grid gap-2">
                  {/* Only the person who pays needs the key of who receives. */}
                  {payee && t.from === me.id && (
                    <CopyPixKey name={payee.name} pixKey={payee.pixKey} />
                  )}
                  <div className="flex items-center gap-2">
                    <Button
                      asChild
                      variant={t.from === me.id ? "default" : "outline"}
                      className="flex-1 rounded-[0.875rem] font-bold"
                    >
                      <Link
                        href={`${base}/payments/new?from=${t.from}&to=${t.to}&amount=${t.amountCents}`}
                      >
                        <HandCoins />
                        Registrar pagamento
                      </Link>
                    </Button>
                    {t.to === me.id && (
                      <RemindDebtButton
                        groupId={group.id}
                        debtorId={t.from}
                        debtorName={firstName(nameOf(t.from))}
                        remindedToday={reminded.has(t.from)}
                      />
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="px-5 pt-3 text-sm text-pencil">
        {group.simplifyDebts
          ? "Com a simplificação de dívidas ligada, o grupo faz o menor número de transferências."
          : "Sem simplificação: cada um paga direto a quem pagou as despesas. Dá para ligar a simplificação no rateio."}
      </p>

      <SectionTitle id="shares">Parte de cada um</SectionTitle>
      <ul
        aria-labelledby="shares"
        className="mx-4 divide-y divide-rule overflow-hidden rounded-3xl bg-paper shadow-card"
      >
        {summary.rows
          .filter((r) => r.shares > 0)
          .map((r) => (
            <li key={r.userId} className="flex items-center gap-3 px-4 py-3">
              <Avatar
                name={nameOf(r.userId)}
                color={colorOf(r.userId)}
                emoji={avatarOf(r.userId)}
                size="sm"
              />
              <p className="min-w-0 flex-1 text-graphite">
                {nameOf(r.userId)}{" "}
                <span className="text-sm text-pencil">
                  ({plural(r.shares, "cota", "cotas")})
                </span>
              </p>
              <p className="money font-bold text-graphite">
                {formatBRL(r.shareCents)}
              </p>
            </li>
          ))}
      </ul>
    </main>
  );
}
