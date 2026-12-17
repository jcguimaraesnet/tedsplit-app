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
  const who = (userId: string, capitalized: boolean) =>
    userId === me.id
      ? capitalized
        ? "Você"
        : "você"
      : firstName(nameOf(userId));

  return (
    <main className="flex-1 pb-8">
      <section aria-labelledby="my-balance" className="px-4 pt-6">
        <h2 id="my-balance" className="text-pencil">
          {iParticipate || myBalance !== 0
            ? "Seu saldo"
            : "Você só acompanha este grupo"}
        </h2>
        {myBalance > 0 && (
          <p className="mt-1 text-2xl font-bold text-ink">
            Você tem a receber{" "}
            <span className="highlighter money text-[2.5rem] leading-tight font-extrabold">
              {formatBRL(myBalance)}
            </span>
          </p>
        )}
        {myBalance < 0 && (
          <p className="mt-1 text-2xl font-bold text-correction">
            Você deve{" "}
            <span className="highlighter money text-[2.5rem] leading-tight font-extrabold">
              {formatBRL(-myBalance)}
            </span>
          </p>
        )}
        {myBalance === 0 && (
          <p className="mt-1 text-2xl font-bold text-ink">
            {iParticipate ? "Você está quite." : "Você não tem nada a pagar."}
          </p>
        )}
      </section>

      <SectionTitle id="settle">Para acertar</SectionTitle>
      {transfers.length === 0 ? (
        <p className="px-4 text-graphite">
          Ninguém deve nada. As contas estão acertadas.
        </p>
      ) : (
        <ul
          aria-labelledby="settle"
          className="divide-y divide-rule border-y border-rule"
        >
          {transfers.map((t) => {
            const involvesMe = t.from === me.id || t.to === me.id;
            const payee = users[t.to];
            return (
              <li
                key={`${t.from}-${t.to}`}
                className={cn("px-4 py-4", involvesMe && "bg-secondary/60")}
              >
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-1">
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
                  <p className="min-w-0 flex-1 text-graphite">
                    <span className="font-bold">{who(t.from, true)}</span> paga
                    para <span className="font-bold">{who(t.to, false)}</span>
                  </p>
                  <p className="money text-lg font-bold text-ink">
                    {formatBRL(t.amountCents)}
                  </p>
                </div>
                <div className="mt-3 grid gap-2">
                  {/* Only the person who pays needs the key of who receives. */}
                  {payee && t.from === me.id && (
                    <CopyPixKey name={payee.name} pixKey={payee.pixKey} />
                  )}
                  <div className="flex items-center gap-2">
                    <Button
                      asChild
                      variant={t.from === me.id ? "default" : "outline"}
                      className="flex-1"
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
      <p className="px-4 pt-3 text-sm text-pencil">
        {group.simplifyDebts ? (
          <>
            Com a simplificação de dívidas ligada, o grupo faz o menor número de
            transferências.{" "}
            <Link
              href={`${base}/breakdown`}
              className="font-bold text-ink underline underline-offset-4"
            >
              Ver o cálculo
            </Link>
          </>
        ) : (
          "Sem simplificação: cada um paga direto a quem pagou as despesas. Dá para ligar a simplificação no rateio."
        )}
      </p>

      <SectionTitle id="shares">Parte de cada um</SectionTitle>
      <ul
        aria-labelledby="shares"
        className="divide-y divide-rule border-y border-rule"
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
