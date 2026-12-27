import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Its own group, so the seed groups other tests read stay as they are.
test("no rateio, cota zero é só acompanha", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Criar grupo" }).click();
  const name = `Rateio ${Date.now()}`;
  await page.getByLabel("Nome do grupo").fill(name);
  await page.getByRole("button", { name: /Avatar do grupo/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Pizza/ }).click();
  await page.getByText("Carlos Mendes").click();
  await page.getByRole("button", { name: "Criar grupo" }).click();
  await expect(
    page.getByRole("img", { name: "Rateio: Ana Souza, 1 cota" }),
  ).toBeVisible();
  // Nothing spent yet: the summary shows only the shares.
  await expect(page.getByText("1 cota.", { exact: true })).toBeVisible();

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
  // Each segment carries its person's shares in a small circle.
  await expect(
    page
      .getByRole("img", { name: /^Rateio: / })
      .getByText("1", { exact: true }),
  ).toHaveCount(2);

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

  // The name sits in the top bar, editable, and saves with the split.
  await expect(page.getByLabel("Nome do grupo")).toHaveValue(name);
  await page.getByLabel("Nome do grupo").fill(`${name} novo`);

  await page.getByRole("button", { name: "Salvar grupo" }).click();
  await expect(page.getByText("Grupo salvo")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: `${name} novo` }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", {
      name: "Rateio: Ana Souza, 1 cota; Carlos Mendes, 1 cota",
    }),
  ).toBeVisible();
  await expect(page.getByText("2 cotas.", { exact: true })).toBeVisible();

  await page.goto("/activity");
  await expect(
    page.getByText(`Ana renomeou o grupo de “${name}” para “${name} novo”.`),
  ).toBeVisible();
});

// This group's members joined in another order. It only reads the screen.
test("na tela de editar, as pessoas vêm em ordem alfabética", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("link", { name: /Réveillon em Búzios/ }).click();
  await page.getByRole("link", { name: "Editar" }).click();
  await expect(
    page.getByRole("list", { name: "Rateio do grupo" }).getByRole("listitem"),
  ).toContainText([
    "Ana Souza",
    "Bruno Souza",
    "Carlos Mendes",
    "Fernanda Mendes",
    "Paulo Nogueira",
    "Rita Alves",
  ]);
  // The bar follows the same order, whoever has shares at the moment.
  const label = await page
    .getByRole("img", { name: /^Rateio: / })
    .getAttribute("aria-label");
  const names = (label ?? "")
    .replace("Rateio: ", "")
    .split("; ")
    .map((s) => s.split(",")[0]);
  expect(names.length).toBeGreaterThan(1);
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "pt-BR")));
});
