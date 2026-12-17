import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Paulo is a member of "Réveillon em Búzios" and of no archived group with
// this name; no other test touches his agent token.
test("gera o token, consulta o MCP e revoga", async ({ page, request }) => {
  await signIn(page, "paulo@exemplo.com");
  await page.goto("/account");
  await page.getByRole("link", { name: /Acesso para agentes/ }).click();
  await expect(
    page.getByRole("heading", { name: "Endereço do MCP" }),
  ).toBeVisible();

  const revoke = async () => {
    await page.getByRole("button", { name: "Revogar token" }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Revogar token" })
      .click();
    await expect(page.getByText("Você ainda não tem token.")).toBeVisible();
  };
  // A token left by an earlier run would hide "Gerar token".
  if (await page.getByRole("button", { name: "Revogar token" }).isVisible()) {
    await revoke();
  }

  await page.getByRole("button", { name: "Gerar token" }).click();
  const token = (await page.getByText(/^tsk_/).textContent())?.trim() ?? "";
  expect(token).toMatch(/^tsk_[A-Za-z0-9_-]{43}$/);

  const call = (name: string, args: Record<string, unknown> = {}) =>
    request.post("/api/mcp", {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json, text/event-stream",
      },
      data: {
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name, arguments: args },
      },
    });

  const listed = await call("list_groups");
  expect(listed.status()).toBe(200);
  const { groups } = JSON.parse((await listed.json()).result.content[0].text);
  const newYear = groups.find(
    (g: { name: string }) => g.name === "Réveillon em Búzios",
  );
  expect(newYear).toBeTruthy();

  const detail = await call("get_group", { group_id: newYear.id });
  const group = JSON.parse((await detail.json()).result.content[0].text);
  expect(group.members.length).toBeGreaterThan(1);
  expect(JSON.stringify(group)).not.toContain('"email"');

  // After a reload the token is gone from the page, and its use is recorded.
  await page.reload();
  await expect(page.getByText(/^tsk_/)).toBeHidden();
  await expect(page.getByText(/Último uso:/)).toBeVisible();

  await revoke();
  expect((await call("list_groups")).status()).toBe(401);
});
