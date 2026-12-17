import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Luísa, so the avatars the other tests see stay as they are.
test("troca o avatar numa janela e salva", async ({ page }) => {
  await signIn(page, "luisa@exemplo.com");
  await page.goto("/account");
  await page
    .getByRole("button", { name: "Trocar avatar", exact: true })
    .click();
  const dialog = page.getByRole("dialog", { name: "Escolha seu avatar" });
  await dialog.getByRole("button", { name: /Dinossauro/ }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Dinossauro")).toBeVisible();
  await page.getByRole("button", { name: "Salvar dados" }).click();
  await expect(page.getByText("Dados salvos")).toBeVisible();
});
