"use client";

import { Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { generateAgentToken, revokeAgentToken } from "@/app/actions";
import { ConfirmAction } from "@/components/confirm-action";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { AgentTokenInfo } from "@/lib/data/repository";
import { formatDateTime } from "@/lib/format";

async function copy(text: string, notice: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(notice);
  } catch {
    toast.error("O navegador não deixou copiar.");
  }
}

/** The MCP address, and the person's token: create, replace, revoke. */
export function AgentAccess({
  endpoint,
  info,
}: {
  endpoint: string;
  info: AgentTokenInfo | null;
}) {
  const router = useRouter();
  const [fresh, setFresh] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  // A token just created is shown until the page has no token anymore.
  const shown = info ? fresh : null;

  function generate() {
    startTransition(async () => {
      try {
        const { token } = await generateAgentToken();
        setFresh(token);
        setOpen(false);
        toast.success("Token gerado");
        router.refresh();
      } catch {
        toast.error("Não deu para gerar o token. Tente de novo.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-8 px-4 py-6">
      <p className="text-graphite">
        Um agente de IA, como um assistente no WhatsApp, pode usar os seus
        grupos ativos pelo MCP do Ted Split. Ele consulta saldos, quem paga
        quem, chaves Pix e as últimas despesas, e também lança despesas e
        registra pagamentos em seu nome, depois de confirmar com você. Ele não
        edita nem exclui nada.
      </p>

      <section aria-labelledby="endpoint-title" className="flex flex-col gap-3">
        <h2 id="endpoint-title" className="text-lg font-bold text-ink">
          Endereço do MCP
        </h2>
        <p className="rounded-xl bg-secondary px-4 py-3 font-bold break-all text-ink">
          {endpoint}
        </p>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => copy(endpoint, "Endereço copiado")}
        >
          <Copy />
          Copiar endereço
        </Button>
        <p className="text-sm text-pencil">
          O agente manda o token no cabeçalho{" "}
          <span className="font-bold">Authorization: Bearer</span>, seguido do
          token.
        </p>
      </section>

      <section aria-labelledby="token-title" className="flex flex-col gap-3">
        <h2 id="token-title" className="text-lg font-bold text-ink">
          Seu token
        </h2>

        {shown && (
          <>
            <p className="rounded-xl border-2 border-ink px-4 py-3 font-bold break-all text-ink">
              {shown}
            </p>
            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={() => copy(shown, "Token copiado")}
            >
              <Copy />
              Copiar token
            </Button>
            <p className="text-sm text-pencil">
              Guarde agora: o token só aparece desta vez. Se perder, gere outro.
            </p>
          </>
        )}

        {info ? (
          <p className="text-graphite">
            Criado em {formatDateTime(info.createdAt)}.{" "}
            {info.lastUsedAt
              ? `Último uso: ${formatDateTime(info.lastUsedAt)}.`
              : "Ainda não foi usado."}
          </p>
        ) : (
          <p className="text-graphite">Você ainda não tem token.</p>
        )}

        {info ? (
          <div className="flex flex-col gap-2">
            <AlertDialog open={open} onOpenChange={setOpen}>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  Gerar outro token
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Gerar outro token?</AlertDialogTitle>
                  <AlertDialogDescription>
                    O token atual para de funcionar na hora. O agente vai
                    precisar do token novo.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Voltar</AlertDialogCancel>
                  <AlertDialogAction
                    disabled={pending}
                    onClick={(e) => {
                      // Stays open until the new token exists.
                      e.preventDefault();
                      generate();
                    }}
                  >
                    Gerar outro token
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <ConfirmAction
              label="Revogar token"
              title="Revogar o token?"
              description="O agente perde o acesso aos seus grupos na hora. Para ligar de novo, gere outro token."
              confirmLabel="Revogar token"
              successNotice="Token revogado"
              action={revokeAgentToken}
            />
          </div>
        ) : (
          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={pending}
            onClick={generate}
          >
            {pending ? "Gerando…" : "Gerar token"}
          </Button>
        )}

        <p className="text-sm text-pencil">
          Quem tiver o token vê os seus grupos ativos e lança despesas e
          pagamentos em seu nome. Se ele vazar, gere outro ou revogue.
        </p>
      </section>
    </div>
  );
}
