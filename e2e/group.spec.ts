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
