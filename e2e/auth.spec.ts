import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("sem sessão, o app manda para Entrar", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("senha errada não entra", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("senha-errada");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("E-mail ou senha não conferem.")).toBeVisible();
});

test("entra com e-mail e senha e vê os grupos", async ({ page }) => {
  await signIn(page);
  await expect(page.getByText("Réveillon em Búzios")).toBeVisible();
});

test("o link de amizade sem sessão leva ao cadastro com o convite", async ({
  page,
}) => {
  await page.goto("/friend/MARCOS26");
  await expect(page).toHaveURL(/\/sign-up\?friend=MARCOS26$/);
  await expect(page.getByText("Marcos Teixeira")).toBeVisible();
});
