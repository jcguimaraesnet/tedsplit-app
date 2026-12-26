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

test("o login dura 90 dias e recomeça a cada abertura", async ({
  page,
  context,
}) => {
  await signIn(page);
  const sessionCookie = async () => {
    const cookie = (await context.cookies()).find((c) =>
      c.name.endsWith("better-auth.session_token"),
    );
    if (!cookie) throw new Error("Sem o cookie da sessão");
    return cookie;
  };
  const daysLeft = async () =>
    ((await sessionCookie()).expires - Date.now() / 1000) / 86400;
  expect(await daysLeft()).toBeGreaterThan(89);

  // As if the person had signed in long ago: opening the app starts it again.
  await context.addCookies([
    { ...(await sessionCookie()), expires: Date.now() / 1000 + 86400 },
  ]);
  expect(await daysLeft()).toBeLessThan(2);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Seus grupos" }),
  ).toBeVisible();
  expect(await daysLeft()).toBeGreaterThan(89);

  // Signing out still ends it.
  await page.goto("/account");
  await page.getByRole("button", { name: /Sair/ }).click();
  await expect(page).toHaveURL(/\/start$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/start$/);
});

test("o link de amizade sem sessão leva ao cadastro com o convite", async ({
  page,
}) => {
  await page.goto("/friend/MARCOS26");
  await expect(page).toHaveURL(/\/sign-up\?friend=MARCOS26$/);
  await expect(page.getByText("Marcos Teixeira")).toBeVisible();
});
