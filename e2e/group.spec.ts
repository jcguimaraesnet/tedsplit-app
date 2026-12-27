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
// and does the same as everyone else, but is not offered as who paid or received.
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

  // Records a payment between two people with shares: neither list has her.
  await page.goto(
    `${new URL(page.url()).pathname.replace("/balances", "")}/payments/new`,
  );
  await expect(page.getByRole("radio", { name: "Ana" })).toHaveCount(2);
  await expect(page.getByRole("radio", { name: "Fernanda" })).toHaveCount(0);
  await page
    .getByRole("group", { name: "Pago por" })
    .getByText("Paulo")
    .click();
  await page
    .getByRole("group", { name: "Recebido por" })
    .getByText("Ana")
    .click();
  await page.getByRole("checkbox", { name: /Avisar Ana/ }).uncheck();
  // An amount of its own, to tell it from the seed's payment from Paulo to Ana.
  await page.getByLabel("Valor").fill("1,23");
  await page.getByRole("button", { name: "Registrar pagamento" }).click();
  await expect(page.getByText("Pagamento registrado")).toBeVisible();

  // And deletes both, which also leaves the seed group as it was.
  await page
    .getByRole("link", { name: /Paulo pagou para Ana.*1,23/ })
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
test("despesa e pagamento oferecem só quem tem cota, em ordem alfabética", async ({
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
  const options = (legend: string) =>
    page.getByRole("group", { name: legend }).getByRole("radio");
  const expectOptions = async (legend: string, names: string[]) => {
    await expect(options(legend)).toHaveCount(names.length);
    for (const [i, name] of names.entries())
      await expect(options(legend).nth(i)).toHaveAccessibleName(name);
  };
  const option = (legend: string, name: string) =>
    page.getByRole("group", { name: legend }).getByRole("radio", { name });

  // Paulo and Carlos get shares; Bruno goes on without any.
  await page.getByRole("link", { name: "Editar" }).click();
  for (const friend of ["Paulo Nogueira", "Carlos Mendes"])
    await page
      .getByRole("button", { name: `Dar mais uma cota a ${friend}` })
      .click();
  await page.getByRole("button", { name: "Salvar grupo" }).click();
  await expect(page.getByText("3 cotas.", { exact: true })).toBeVisible();

  await page.goto(`${groupPath}/expenses/new`);
  await expectOptions("Pago por", ["Ana", "Carlos", "Paulo"]);
  await expect(option("Pago por", "Ana")).toBeChecked();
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
  await expectOptions("Pago por", ["Carlos", "Paulo"]);
  await page.getByLabel("Descrição").fill("Refrigerante");
  await page.getByLabel("Valor").fill("10,00");
  await page.getByRole("button", { name: "Lançar despesa" }).click();
  await expect(page.getByText("Escolha quem pagou.")).toBeVisible();

  // The expense she had already paid still shows her when edited.
  await page.goto(groupPath);
  await page.getByRole("link", { name: /Pizza de calabresa/ }).click();
  await expectOptions("Pago por", ["Ana", "Carlos", "Paulo"]);
  await expect(option("Pago por", "Ana")).toBeChecked();

  // The same for payments, on both sides.
  await page.goto(`${groupPath}/payments/new`);
  await expectOptions("Pago por", ["Carlos", "Paulo"]);
  await expectOptions("Recebido por", ["Carlos", "Paulo"]);

  // Ana still has money to receive: the transfer the balances suggest keeps
  // her as who receives, so the debt can be settled.
  await page.goto(`${groupPath}/balances`);
  await page
    .getByRole("listitem")
    .filter({ hasText: "Carlos deve a você" })
    .getByRole("link", { name: "Registrar pagamento" })
    .click();
  await expectOptions("Pago por", ["Carlos", "Paulo"]);
  await expect(option("Pago por", "Carlos")).toBeChecked();
  await expectOptions("Recebido por", ["Ana", "Carlos", "Paulo"]);
  await expect(option("Recebido por", "Ana")).toBeChecked();
});
