import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("o feed filtra por grupo ativo e por amigo", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Feed" }).click();
  const feed = page.getByRole("list", {
    name: "O que aconteceu nos seus grupos",
  });

  await page
    .getByLabel("Filtrar por grupo")
    .selectOption({ label: "Réveillon em Búzios" });
  await expect(page).toHaveURL(/group=g-new-year/);
  // Only active groups are offered: the archived trip is not there.
  await expect(
    page.getByLabel("Filtrar por grupo").locator("option", {
      hasText: "Viagem a Gramado",
    }),
  ).toHaveCount(0);

  await page
    .getByLabel("Filtrar por amigo")
    .selectOption({ label: "Carlos Mendes" });
  await expect(page).toHaveURL(/person=u-carlos/);
  const items = feed.getByRole("listitem");
  await expect(items.first()).toBeVisible();
  for (const text of await items.allInnerTexts()) {
    expect(text).toContain("Réveillon em Búzios");
    expect(text).toContain("Carlos");
  }

  // A friend with nothing in the group: the empty state clears the filters.
  await page
    .getByLabel("Filtrar por amigo")
    .selectOption({ label: "Marcos Teixeira" });
  await expect(
    page.getByText("Nada aconteceu com esses filtros."),
  ).toBeVisible();
  await page.getByRole("link", { name: "Limpar filtros" }).click();
  await expect(page).toHaveURL(/\/activity$/);
});
