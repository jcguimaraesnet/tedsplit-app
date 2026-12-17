"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/layout-parts";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

// Notices are per device: the person allows them in each browser they use.
// Prototype: "on" is kept in this browser only and nothing is sent. With Web
// Push, turning on also subscribes this device (service worker + VAPID keys)
// and stores the subscription on the server; turning off unsubscribes it.

type Support = "checking" | "supported" | "install-first" | "unsupported";

const STORAGE_KEY = "tedsplit:notifications";

function detectSupport(): Exclude<Support, "checking"> {
  if ("Notification" in window) return "supported";
  // On iPhone and iPad, web notices exist only for apps on the home screen.
  const apple =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return apple ? "install-first" : "unsupported";
}

function useNotifications() {
  const [support, setSupport] = useState<Support>("checking");
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [on, setOn] = useState(false);

  useEffect(() => {
    const s = detectSupport();
    setSupport(s);
    if (s === "supported") {
      setPermission(Notification.permission);
      setOn(
        Notification.permission === "granted" &&
          localStorage.getItem(STORAGE_KEY) === "on",
      );
    }
  }, []);

  // The browser shows its own prompt, and only in answer to a tap.
  async function enable(): Promise<NotificationPermission> {
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === "granted") {
      localStorage.setItem(STORAGE_KEY, "on");
      setOn(true);
    }
    return result;
  }

  function disable() {
    localStorage.removeItem(STORAGE_KEY);
    setOn(false);
  }

  return { support, permission, on, enable, disable };
}

/** Install steps for iPhone, where notices need the app on the home screen. */
function InstallSteps() {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-secondary px-4 py-4 text-graphite">
      <p className="font-bold text-ink">
        No iPhone, os avisos só funcionam com o Ted Split na tela de início.
      </p>
      <ol className="list-decimal pl-5">
        <li>No Safari, toque em Compartilhar.</li>
        <li>Toque em “Adicionar à Tela de Início”.</li>
        <li>Abra o Ted Split pelo ícone e ative os avisos em Sua conta.</li>
      </ol>
    </div>
  );
}

/** The step right after signing up: allow notices on this device, or skip. */
export function NotificationsPrompt() {
  const router = useRouter();
  const n = useNotifications();
  const [pending, setPending] = useState(false);
  const finish = () => router.replace("/");

  async function allow() {
    setPending(true);
    const result = await n.enable();
    if (result === "granted") toast.success("Avisos ativados");
    else toast.info("Tudo bem. Dá para ativar depois em Sua conta.");
    finish();
  }

  if (n.support === "checking") return null;

  const canAsk = n.support === "supported" && n.permission !== "denied";
  return (
    <>
      <div className="flex flex-col gap-4 px-4 py-6">
        {n.support === "install-first" && <InstallSteps />}
        {n.support === "unsupported" && (
          <p className="text-graphite">
            Este navegador não mostra avisos. Dá para usar o Ted Split
            normalmente.
          </p>
        )}
        {n.support === "supported" && n.permission === "denied" && (
          <p className="text-graphite">
            Os avisos estão bloqueados neste navegador. Para receber, libere nas
            configurações do navegador e ative em Sua conta.
          </p>
        )}
      </div>
      <ActionBar>
        {canAsk ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={finish}
              disabled={pending}
            >
              Agora não
            </Button>
            <Button
              type="button"
              size="lg"
              className="flex-1"
              onClick={allow}
              disabled={pending}
            >
              Ativar avisos
            </Button>
          </>
        ) : (
          <Button type="button" size="lg" className="w-full" onClick={finish}>
            Continuar
          </Button>
        )}
      </ActionBar>
    </>
  );
}

/** Turns notices on or off on this device, from the account screen. */
export function NotificationsSwitch() {
  const n = useNotifications();
  const blocked = n.support === "supported" && n.permission === "denied";
  const hint =
    n.support === "install-first"
      ? "No iPhone, funcionam com o Ted Split na tela de início. Adicione pelo botão Compartilhar do Safari e ative por lá."
      : n.support === "unsupported"
        ? "Este navegador não mostra avisos."
        : blocked
          ? "Bloqueados nas configurações do navegador. Libere por lá para ativar."
          : "Pagamentos registrados para você e lembretes de dívida.";

  async function toggle(next: boolean) {
    if (!next) {
      n.disable();
      toast.success("Avisos desativados");
      return;
    }
    const result = await n.enable();
    if (result === "granted") toast.success("Avisos ativados");
    else if (result === "denied") toast.info("O navegador bloqueou os avisos.");
  }

  return (
    <div className="flex items-start gap-4">
      <div className="flex-1">
        <label htmlFor="notifications" className="font-bold text-graphite">
          Avisos neste aparelho
        </label>
        <p id="notifications-hint" className="text-sm text-pencil">
          {n.support === "checking" ? " " : hint}
        </p>
      </div>
      <Switch
        id="notifications"
        aria-describedby="notifications-hint"
        checked={n.on}
        disabled={n.support !== "supported" || blocked}
        onCheckedChange={toggle}
        className="mt-1 scale-125"
      />
    </div>
  );
}
