import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import * as repo from "@/lib/data/repository";
import { createTedSplitMcp } from "@/lib/mcp/server";

// MCP over Streamable HTTP, stateless: each POST is answered on its own, in
// JSON. The person's agent token (created in "Acesso para agentes") goes in
// `Authorization: Bearer <token>`.

const TOKEN = /^tsk_[A-Za-z0-9_-]{43}$/;

function unauthorized() {
  return Response.json(
    { error: "invalid_token", error_description: "Token ausente ou inválido." },
    {
      status: 401,
      headers: { "WWW-Authenticate": 'Bearer realm="Ted Split"' },
    },
  );
}

export async function POST(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.match(/^Bearer\s+(\S+)$/i)?.[1] ?? "";
  if (!TOKEN.test(token)) return unauthorized();
  const userId = await repo.userIdByAgentToken(token);
  if (!userId) return unauthorized();

  const server = createTedSplitMcp(userId);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}

// Stateless: no event stream to open and no session to end.
function methodNotAllowed() {
  return Response.json(
    { error: "Use POST." },
    { status: 405, headers: { Allow: "POST" } },
  );
}

export const GET = methodNotAllowed;
export const DELETE = methodNotAllowed;
