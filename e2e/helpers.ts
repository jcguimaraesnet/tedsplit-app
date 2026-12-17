import { expect, type Page } from "@playwright/test";

// The seed's test password (scripts/seed.ts). Development and tests only.
export const SEED_PASSWORD = "senha-de-teste";

export async function signIn(page: Page, email = "ana@exemplo.com") {
  await page.goto("/sign-in");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill(SEED_PASSWORD);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Seus grupos" }),
  ).toBeVisible();
}
