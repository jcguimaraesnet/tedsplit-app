import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Paulo is a member of "Réveillon em Búzios" and of no archived group with
// this name; no other test touches his agent token.
test("gera o token, usa o MCP e revoga", async ({ page, request }) => {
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

  // Writes, with the app's rules.
  type Member = { id: string; name: string; isYou: boolean; role: string };
  const members: Member[] = group.members;
  const me = members.find((m) => m.isYou);
  const other = members.find((m) => !m.isYou && m.role === "participa");
  const viewer = members.find((m) => m.role === "só acompanha");
  if (!me || !other || !viewer) throw new Error("Seed sem os membros certos");
  const result = async (response: Awaited<ReturnType<typeof call>>) => {
    const body = (await response.json()).result;
    return {
      isError: Boolean(body.isError),
      data: JSON.parse(body.content[0].text),
    };
  };

  const description = `Pão MCP ${Date.now()}`;
  const added = await result(
    await call("add_expense", {
      group_id: newYear.id,
      description,
      amount_cents: 1234,
      paid_by: me.id,
    }),
  );
  expect(added.isError).toBe(false);
  expect(added.data.message).toContain("R$ 12,34");
  const after = JSON.parse(
    (await (await call("get_group", { group_id: newYear.id })).json()).result
      .content[0].text,
  );
  // Other tests add expenses to this group at the same time, so this one is
  // among the recent ones, not always the first.
  expect(
    after.recentExpenses.map((e: { description: string }) => e.description),
  ).toContain(description);

  // Whoever only follows can pay too; someone outside the group can't.
  const byViewer = await result(
    await call("add_expense", {
      group_id: newYear.id,
      description: "Água",
      amount_cents: 100,
      paid_by: viewer.id,
    }),
  );
  expect(byViewer.isError).toBe(false);
  expect(byViewer.data.expense.paidById).toBe(viewer.id);
  const refused = await result(
    await call("add_expense", {
      group_id: newYear.id,
      description: "Não entra",
      amount_cents: 100,
      paid_by: "u-marcos",
    }),
  );
  expect(refused.isError).toBe(true);
  expect(refused.data.error).toBe("Quem pagou precisa ser do grupo.");

  const paid = await result(
    await call("record_payment", {
      group_id: newYear.id,
      from: me.id,
      to: other.id,
      amount_cents: 100,
      notify_payee: false,
    }),
  );
  expect(paid.isError).toBe(false);
  expect(paid.data.notified).toBe(false);
  expect(paid.data.payment).toMatchObject({ fromId: me.id, toId: other.id });

  // After a reload the token is gone from the page, and its use is recorded.
  await page.reload();
  await expect(page.getByText(/^tsk_/)).toBeHidden();
  await expect(page.getByText(/Último uso:/)).toBeVisible();

  await revoke();
  expect((await call("list_groups")).status()).toBe(401);
});
