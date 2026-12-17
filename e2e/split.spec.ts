import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Its own group, so the seed groups other tests read stay as they are.
test("no rateio, cota zero é só acompanha", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Criar grupo" }).click();
  await page.getByLabel("Nome do grupo").fill(`Rateio ${Date.now()}`);
  await page.getByRole("button", { name: /Avatar do grupo/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Pizza/ }).click();
  await page.getByText("Carlos Mendes").click();
  await page.getByRole("button", { name: "Criar grupo" }).click();
  await expect(
    page.getByRole("img", { name: "Rateio: Ana Souza, 1 cota" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Editar" }).click();
  const carlos = page
    .getByRole("listitem")
    .filter({ hasText: "Carlos Mendes" });
  await expect(carlos.getByText("Só acompanha")).toBeVisible();

  // From zero, one more share puts Carlos in the split.
  await page
    .getByRole("button", { name: "Dar mais uma cota a Carlos Mendes" })
    .click();
  await expect(carlos.getByText("Só acompanha")).toBeHidden();
  await expect(page.getByText("2 cotas no total.")).toBeVisible();

  // And taking his only share makes him a viewer again; back up for saving.
  await page
    .getByRole("button", {
      name: "Tirar a cota de Carlos Mendes: passa a só acompanhar",
    })
    .click();
  await expect(carlos.getByText("Só acompanha")).toBeVisible();
  await page
    .getByRole("button", { name: "Dar mais uma cota a Carlos Mendes" })
    .click();

  await page.getByRole("button", { name: "Salvar rateio" }).click();
  await expect(page.getByText("Rateio salvo")).toBeVisible();
  await expect(
    page.getByRole("img", {
      name: "Rateio: Ana Souza, 1 cota; Carlos Mendes, 1 cota",
    }),
  ).toBeVisible();
});
