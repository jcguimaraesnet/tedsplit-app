import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as repo from "@/lib/data/repository";
import type { Group } from "@/lib/domain/types";
import { groupDetail, groupSummary } from "@/lib/mcp/views";

// The Ted Split MCP server, as described in docs/funcionalidades.md
// ("Acesso para agentes"): read only, and only the active (not archived)
// groups the token's owner belongs to. A new one per request (stateless).

const readOnly = { readOnlyHint: true, openWorldHint: false } as const;

function json(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

async function activeGroups(userId: string): Promise<Group[]> {
  const groups = await repo.groupsOfUser(userId);
  return groups.filter((g) => !g.archivedAt);
}

async function loadData(group: Group) {
  const [expenses, payments, users] = await Promise.all([
    repo.groupExpenses(group.id),
    repo.groupPayments(group.id),
    repo.usersById(group.members.map((m) => m.userId)),
  ]);
  return { group, expenses, payments, users };
}

export function createTedSplitMcp(userId: string): McpServer {
  const server = new McpServer(
    { name: "ted-split", version: "1.0.0" },
    {
      instructions:
        "Ted Split divide despesas de grupos de família e amigos, em reais. " +
        "Use list_groups para ver os grupos ativos da pessoa e get_group para os detalhes de um deles. " +
        "Saldo positivo: a pessoa recebe; negativo: a pessoa deve. Tudo é só leitura.",
    },
  );

  server.registerTool(
    "list_groups",
    {
      title: "Grupos ativos",
      description:
        "Lists the person's active (not archived) Ted Split groups, newest first, with the total spent and the person's own balance in each.",
      annotations: readOnly,
    },
    async () => {
      const groups = await activeGroups(userId);
      const summaries = await Promise.all(
        groups.map(async (g) => groupSummary(await loadData(g), userId)),
      );
      return json({ groups: summaries });
    },
  );

  server.registerTool(
    "get_group",
    {
      title: "Detalhes de um grupo",
      description:
        "Shows one active group: members with shares and Pix keys, everyone's balance, who pays whom (with the payee's Pix key), and the latest expenses and payments. Take the group id from list_groups.",
      inputSchema: {
        group_id: z.string().describe("Group id, from list_groups"),
      },
      annotations: readOnly,
    },
    async ({ group_id }) => {
      const group = (await activeGroups(userId)).find((g) => g.id === group_id);
      if (!group) {
        return {
          ...json({
            error:
              "Grupo não encontrado entre os grupos ativos da pessoa. Use list_groups para ver os ids.",
          }),
          isError: true,
        };
      }
      return json(groupDetail(await loadData(group), userId));
    },
  );

  return server;
}
