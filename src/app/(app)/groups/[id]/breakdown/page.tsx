import type { ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import { TopBar } from "@/components/layout-parts";
import { loadGroup } from "@/lib/data/group-context";
import { formatBRL } from "@/lib/domain/money";
import { firstName, plural } from "@/lib/format";

export const metadata = { title: "Como o saldo foi calculado" };

/** A numbered step: the breakdown really is a sequence. */
function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="border-b border-rule px-4 py-6">
      <h2 className="flex items-baseline gap-3 text-lg font-bold text-ink">
        <span
          aria-hidden
          className="money flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink text-base"
        >
          {number}
        </span>
        {title}
      </h2>
      <div className="mt-3 pl-11 text-graphite">{children}</div>
    </li>
  );
}

function Line({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={
        strong
          ? "flex justify-between border-t border-rule pt-1.5 font-bold"
          : "flex justify-between"
      }
    >
      <dt>{label}</dt>
      <dd className="money">{value}</dd>
    </div>
  );
}

export default async function Breakdown({
  params,
}: PageProps<"/groups/[id]/breakdown">) {
  const { id } = await params;
  const { group, summary, transfers, nameOf, colorOf, avatarOf } =
    await loadGroup(id);
  const shareValue =
    summary.totalShares > 0 ? summary.totalCents / summary.totalShares : 0;

  return (
    <>
      <TopBar
        title="Como o saldo foi calculado"
        backHref={`/groups/${group.id}/balances`}
      />
      <main className="flex-1 pb-10">
        {!group.simplifyDebts && (
          <p className="mx-4 mt-4 rounded-lg bg-muted px-3 py-2.5 text-sm text-graphite">
            A simplificação está desligada neste grupo. Os passos 1 a 3 valem do
            mesmo jeito; no passo 4, cada um paga direto a quem pagou as
            despesas.
          </p>
        )}
        <ol>
          <Step number={1} title="Quanto o grupo gastou">
            <dl className="flex flex-col gap-1">
              <Line
                label="Total das despesas"
                value={formatBRL(summary.totalCents)}
              />
              <Line
                label="Cotas no rateio"
                value={String(summary.totalShares)}
              />
              <Line
                label="Valor de uma cota"
                value={`≈ ${formatBRL(Math.round(shareValue))}`}
                strong
              />
            </dl>
          </Step>

          <Step number={2} title="A parte de cada um">
            <p className="mb-3 text-sm text-pencil">
              Cotas × valor de uma cota, despesa por despesa. Quando a conta não
              fecha no centavo, o centavo que sobra vai para quem tinha a maior
              fração.
            </p>
            <dl className="flex flex-col gap-1">
              {summary.rows
                .filter((r) => r.shares > 0)
                .map((r) => (
                  <Line
                    key={r.userId}
                    label={`${firstName(nameOf(r.userId))}, ${plural(r.shares, "cota", "cotas")}`}
                    value={formatBRL(r.shareCents)}
                  />
                ))}
            </dl>
          </Step>

          <Step number={3} title="O saldo de cada um">
            <p className="mb-4 text-sm text-pencil">
              O que a pessoa pagou em despesas, menos a parte dela no rateio,
              mais os pagamentos que fez, menos os que recebeu.
            </p>
            <div className="flex flex-col gap-5">
              {summary.rows.map((r) => (
                <div key={r.userId}>
                  <p className="mb-1.5 flex items-center gap-2 font-bold">
                    <Avatar
                      name={nameOf(r.userId)}
                      color={colorOf(r.userId)}
                      emoji={avatarOf(r.userId)}
                      size="sm"
                    />
                    {nameOf(r.userId)}
                  </p>
                  <dl className="flex flex-col gap-1">
                    <Line
                      label="Pagou em despesas"
                      value={formatBRL(r.paidCents)}
                    />
                    <Line
                      label="Parte no rateio"
                      value={`− ${formatBRL(r.shareCents)}`}
                    />
                    {r.sentCents > 0 && (
                      <Line
                        label="Pagamentos que fez"
                        value={`+ ${formatBRL(r.sentCents)}`}
                      />
                    )}
                    {r.receivedCents > 0 && (
                      <Line
                        label="Pagamentos que recebeu"
                        value={`− ${formatBRL(r.receivedCents)}`}
                      />
                    )}
                    <Line
                      strong
                      label={
                        r.balanceCents > 0
                          ? "Tem a receber"
                          : r.balanceCents < 0
                            ? "Deve"
                            : "Está quite"
                      }
                      value={formatBRL(Math.abs(r.balanceCents))}
                    />
                  </dl>
                </div>
              ))}
            </div>
          </Step>

          <Step number={4} title="As transferências">
            <p className="mb-3 text-sm text-pencil">
              {group.simplifyDebts
                ? "A cada passo, quem mais deve paga para quem mais tem a receber, até todo mundo zerar. Assim o grupo acerta com o menor número de Pix."
                : "Cada um paga a parte dele a quem pagou as despesas. Entre duas pessoas, os valores se compensam."}
            </p>
            {transfers.length === 0 ? (
              <p>Ninguém deve nada.</p>
            ) : (
              <dl className="flex flex-col gap-1">
                {transfers.map((t) => (
                  <Line
                    key={`${t.from}-${t.to}`}
                    label={`${firstName(nameOf(t.from))} paga para ${firstName(nameOf(t.to))}`}
                    value={formatBRL(t.amountCents)}
                  />
                ))}
              </dl>
            )}
          </Step>
        </ol>
      </main>
    </>
  );
}
