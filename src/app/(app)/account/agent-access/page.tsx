import { AgentAccess } from "@/components/agent-access";
import { TopBar } from "@/components/layout-parts";
import * as repo from "@/lib/data/repository";

export const metadata = { title: "Acesso para agentes" };

export default async function AgentAccessPage() {
  const me = await repo.currentUser();
  const info = await repo.agentTokenOf(me.id);
  const endpoint = new URL("/api/mcp", process.env.BETTER_AUTH_URL).toString();
  return (
    <>
      <TopBar title="Acesso para agentes" backHref="/account" />
      <AgentAccess endpoint={endpoint} info={info} />
    </>
  );
}
