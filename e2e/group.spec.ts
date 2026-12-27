import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("lança uma despesa e ela entra nos saldos", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: /Réveillon em Búzios/ }).click();
  await page.getByRole("link", { name: "Lançar despesa" }).click();

  const description = `Gelo ${Date.now()}`;
  await page.getByLabel("Descrição").fill(description);
  await page.getByLabel("Valor").fill("80,00");
  await page.getByRole("button", { name: "Lançar despesa" }).click();

  await expect(page.getByText("Despesa lançada")).toBeVisible();
  await expect(page.getByText(description)).toBeVisible();
  await page.getByRole("link", { name: "Saldos" }).click();
  await expect(
    page.getByRole("heading", { name: "Para acertar" }),
  ).toBeVisible();
});

test("cria um grupo já com um amigo", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Criar grupo" }).click();
  await page.getByLabel("Nome do grupo").fill(`Teste ${Date.now()}`);
  await page.getByRole("button", { name: /Avatar do grupo/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Pizza/ }).click();
  await page.getByText("Carlos Mendes").click();
  await page.getByRole("button", { name: "Criar grupo" }).click();
  // Carlos joins only following: the split bar has Ana alone.
  await expect(
    page.getByRole("img", { name: "Rateio: Ana Souza, 1 cota" }),
  ).toBeVisible();
});

// Fernanda has no shares in this group. Shares only set the split: she sees
// and does the same as everyone else, but is not offered as who paid an expense.
test("quem só acompanha vê o grupo e faz tudo nele", async ({ page }) => {
  await signIn(page, "fernanda@exemplo.com");
  await page.getByRole("link", { name: /Réveillon em Búzios/ }).click();
  await expect(page.getByRole("link", { name: "Editar" })).toBeVisible();

  // Adds an expense someone with shares paid: "Pago por" doesn't list her.
  await page.getByRole("link", { name: "Lançar despesa" }).click();
  await expect(page.getByRole("radio", { name: "Fernanda" })).toHaveCount(0);
  await page.getByRole("group", { name: "Pago por" }).getByText("Ana").click();
  const description = `Fogos ${Date.now()}`;
  await page.getByLabel("Descrição").fill(description);
  await page.getByLabel("Valor").fill("90,00");
  await page.getByRole("button", { name: "Lançar despesa" }).click();
  await expect(page.getByText("Despesa lançada")).toBeVisible();

  await page.getByRole("link", { name: "Saldos" }).click();
  await expect(
    page.getByRole("heading", { name: "Para acertar" }),
  ).toBeVisible();

  // Records a payment that she received.
  await page.goto(
    `${new URL(page.url()).pathname.replace("/balances", "")}/payments/new`,
  );
  await page
    .getByRole("group", { name: "Pago por" })
    .getByText("Paulo")
    .click();
  await page
    .getByRole("group", { name: "Recebido por" })
    .getByText("Fernanda")
    .click();
  await page.getByLabel("Valor").fill("1,00");
  await page.getByRole("button", { name: "Registrar pagamento" }).click();
  await expect(page.getByText("Pagamento registrado")).toBeVisible();

  // And deletes both, which also leaves the seed group as it was.
  await page
    .getByRole("link", { name: /Paulo.*Fernanda/ })
    .first()
    .click();
  const confirmDelete = async (label: string) => {
    await page.getByRole("button", { name: label }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: label })
      .click();
  };
  await confirmDelete("Excluir pagamento");
  await expect(page.getByText("Pagamento excluído")).toBeVisible();
  await page.getByRole("link", { name: "Despesas" }).click();
  await page.getByRole("link", { name: new RegExp(description) }).click();
  await confirmDelete("Excluir despesa");
  await expect(page.getByText("Despesa excluída")).toBeVisible();
});

// Its own group, so the shares it changes don't affect other tests.
test("em Pago por aparece só quem tem cota, em ordem alfabética", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("link", { name: "Criar grupo" }).click();
  await page.getByLabel("Nome do grupo").fill(`Pago por ${Date.now()}`);
  await page.getByRole("button", { name: /Avatar do grupo/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Pizza/ }).click();
  for (const friend of ["Paulo Nogueira", "Carlos Mendes", "Bruno Souza"])
    await page.getByText(friend).click();
  await page.getByRole("button", { name: "Criar grupo" }).click();
  await expect(page.getByText("1 cota.", { exact: true })).toBeVisible();
  const groupPath = new URL(page.url()).pathname;
  const payers = page
    .getByRole("group", { name: "Pago por" })
    .getByRole("radio");
  const payer = (name: string) => page.getByRole("radio", { name });

  // Paulo and Carlos get shares; Bruno goes on without any.
  await page.getByRole("link", { name: "Editar" }).click();
  for (const friend of ["Paulo Nogueira", "Carlos Mendes"])
    await page
      .getByRole("button", { name: `Dar mais uma cota a ${friend}` })
      .click();
  await page.getByRole("button", { name: "Salvar grupo" }).click();
  await expect(page.getByText("3 cotas.", { exact: true })).toBeVisible();

  await page.goto(`${groupPath}/expenses/new`);
  await expect(payers).toHaveCount(3);
  for (const [i, name] of ["Ana", "Carlos", "Paulo"].entries())
    await expect(payers.nth(i)).toHaveAccessibleName(name);
  await expect(payer("Ana")).toBeChecked();
  await page.getByLabel("Descrição").fill("Pizza de calabresa");
  await page.getByLabel("Valor").fill("60,00");
  await page.getByRole("button", { name: "Lançar despesa" }).click();
  await expect(page.getByText("Pizza de calabresa")).toBeVisible();

  // Without shares, Ana leaves the list and has to pick who paid.
  await page.getByRole("link", { name: "Editar" }).click();
  await page
    .getByRole("button", {
      name: "Tirar a cota de Ana Souza: passa a só acompanhar",
    })
    .click();
  await page.getByRole("button", { name: "Salvar grupo" }).click();
  await expect(page.getByText(/^2 cotas\./)).toBeVisible();
  await page.goto(`${groupPath}/expenses/new`);
  await expect(payers).toHaveCount(2);
  await expect(payer("Ana")).toHaveCount(0);
  await page.getByLabel("Descrição").fill("Refrigerante");
  await page.getByLabel("Valor").fill("10,00");
  await page.getByRole("button", { name: "Lançar despesa" }).click();
  await expect(page.getByText("Escolha quem pagou.")).toBeVisible();

  // The expense she had already paid still shows her when edited.
  await page.goto(groupPath);
  await page.getByRole("link", { name: /Pizza de calabresa/ }).click();
  await expect(payers).toHaveCount(3);
  await expect(payer("Ana")).toBeChecked();
});
