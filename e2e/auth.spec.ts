import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("sem sessão, o app abre na tela de abertura", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/start$/);
  await expect(page.getByRole("heading", { name: "Ted Split" })).toBeVisible();
  await page.getByRole("link", { name: "Entrar com e-mail" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("o logo de Entrar volta para a abertura", async ({ page }) => {
  await page.goto("/sign-in");
  await page
    .getByRole("link", { name: "Ted Split, voltar para a abertura" })
    .click();
  await expect(page).toHaveURL(/\/start$/);
});

test("privacidade e termos abrem sem sessão", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("link", { name: "política de privacidade" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(
    page.getByRole("heading", { name: "Quem cuida dos seus dados" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "termos de uso" }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await expect(
    page.getByRole("heading", { name: "O que é o Ted Split" }),
  ).toBeVisible();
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
