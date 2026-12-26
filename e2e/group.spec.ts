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
// and does the same as everyone else, being who paid included.
test("quem só acompanha vê o grupo e faz tudo nele", async ({ page }) => {
  await signIn(page, "fernanda@exemplo.com");
  await page.getByRole("link", { name: /Réveillon em Búzios/ }).click();
  await expect(page.getByRole("link", { name: "Editar" })).toBeVisible();

  // Adds an expense she paid herself: "Pago por" already comes with her.
  await page.getByRole("link", { name: "Lançar despesa" }).click();
  await expect(page.getByRole("radio", { name: "Fernanda" })).toBeChecked();
  const description = `Fogos ${Date.now()}`;
  await page.getByLabel("Descrição").fill(description);
  await page.getByLabel("Valor").fill("90,00");
  await page.getByRole("button", { name: "Lançar despesa" }).click();
  await expect(page.getByText("Despesa lançada")).toBeVisible();

  await page.getByRole("link", { name: "Saldos" }).click();
  await expect(
    page.getByRole("heading", { name: "Seu saldo: você tem a receber:" }),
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
