"use server";

import { isAPIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth, googleEnabled } from "@/lib/auth";
import { AVATAR_IDS, GROUP_AVATAR_IDS } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { formatBRL, parseBRL } from "@/lib/domain/money";
import { computeBalances, groupTransfers } from "@/lib/domain/split";
import type { Group } from "@/lib/domain/types";
import { firstName, todayInBrasilia } from "@/lib/format";
import { isPushEndpoint, notifyUser } from "@/lib/notify";

// Validation messages are user-facing, so they are in pt-BR.

export type FormState = {
  ok?: boolean;
  errors?: Record<string, string>;
  message?: string;
};

function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  }
  return errors;
}

async function requireMembership(
  groupId: string,
): Promise<{ group: Group; userId: string }> {
  const me = await repo.currentUser();
  const group = await repo.findGroup(groupId);
  if (!group || !group.members.some((m) => m.userId === me.id)) {
    throw new Error("Not a member of this group");
  }
  return { group, userId: me.id };
}

const ARCHIVED_MESSAGE =
  "Este grupo está arquivado. Desarquive o grupo para mudar alguma coisa.";

/** Membership plus "not archived": archived groups are read-only. */
async function requireActiveGroup(
  groupId: string,
): Promise<{ group: Group; userId: string } | { archived: true }> {
  const membership = await requireMembership(groupId);
  if (membership.group.archivedAt) return { archived: true };
  return membership;
}

function isParticipant(group: Group, userId: string) {
  return group.members.some(
    (m) => m.userId === userId && m.role === "participant",
  );
}

const amountField = z.string().transform((text, ctx) => {
  const cents = parseBRL(text);
  if (cents === null || cents <= 0) {
    ctx.addIssue({
      code: "custom",
      message: "Digite um valor maior que zero, como 120,50.",
    });
    return z.NEVER;
  }
  return cents;
});

// ---------- Account ----------

/** Optional avatar: an avatar id, or an empty string for the initials. */
const avatarField = z
  .union([z.enum(AVATAR_IDS), z.literal("")])
  .optional()
  .transform((v) => v || null);

/** Better Auth's error code, when the error came from it. */
function authErrorCode(error: unknown): string | undefined {
  return isAPIError(error)
    ? (error.body?.code ?? error.status.toString())
    : undefined;
}

const TOO_MANY_TRIES =
  "Muitas tentativas seguidas. Espere um pouco e tente de novo.";

/**
 * Google sign-in, for new and returning people alike. Someone new still needs
 * a Pix key, so Google sends them to /welcome first, carrying the friend link
 * they came from, if any.
 */
export async function signInWithGoogle(form: FormData) {
  if (!googleEnabled) redirect("/sign-in");
  const friend = String(form.get("friend") ?? "");
  const welcome = friend
    ? `/welcome?friend=${encodeURIComponent(friend)}`
    : "/welcome";
  const result = await auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: "/",
      newUserCallbackURL: welcome,
      errorCallbackURL: "/sign-in?erro=google",
    },
    headers: await headers(),
  });
  if (!result.url) redirect("/sign-in?erro=google");
  redirect(result.url);
}

/**
 * Whoever signs up from a friend link becomes a friend of the link's owner. A
 * link that no longer works is ignored: the account is still created.
 */
async function befriendFromLink(userId: string, code: string | undefined) {
  if (!code) return;
  const owner = await repo.findUserByFriendCode(code);
  if (owner && owner.id !== userId) await repo.befriend(owner.id, userId);
}

const signInSchema = z.object({
  email: z.email("Digite um e-mail válido."),
  password: z.string().min(1, "Digite a sua senha."),
});

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const r = signInSchema.safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  try {
    await auth.api.signInEmail({
      body: { email: r.data.email, password: r.data.password },
      headers: await headers(),
    });
  } catch (error) {
    const code = authErrorCode(error);
    if (code === "429") return { message: TOO_MANY_TRIES };
    if (code) return { message: "E-mail ou senha não conferem." };
    throw error;
  }
  redirect("/");
}

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Digite o seu nome."),
  email: z.email("Digite um e-mail válido."),
  password: z
    .string()
    .min(8, "A senha precisa de pelo menos 8 caracteres.")
    .max(128, "Use até 128 caracteres."),
  pixKey: z
    .string()
    .trim()
    .min(3, "A chave Pix é obrigatória: é para ela que o grupo vai te pagar."),
  avatar: avatarField,
  friend: z.string().optional(),
});

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const r = signUpSchema.safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  const { name, email, password, pixKey, avatar, friend } = r.data;
  let userId: string;
  try {
    const result = await auth.api.signUpEmail({
      body: { name, email, password, pixKey, avatar: avatar ?? undefined },
      headers: await headers(),
    });
    userId = result.user.id;
  } catch (error) {
    const code = authErrorCode(error);
    if (code === "429") return { message: TOO_MANY_TRIES };
    if (code?.startsWith("USER_ALREADY_EXISTS")) {
      return {
        errors: {
          email: "Já existe uma conta com este e-mail. Entre com ela.",
        },
      };
    }
    if (code) return { message: "Não deu para criar a conta. Tente de novo." };
    throw error;
  }
  await befriendFromLink(userId, friend);
  redirect("/enable-notifications");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/sign-in");
}

const forgotSchema = z.object({ email: z.email("Digite um e-mail válido.") });

/** Sends the "trocar a senha" e-mail. Says the same whether the account exists. */
export async function requestPasswordReset(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const r = forgotSchema.safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  try {
    await auth.api.requestPasswordReset({
      body: { email: r.data.email, redirectTo: "/reset-password" },
      headers: await headers(),
    });
  } catch (error) {
    if (authErrorCode(error) === "429") return { message: TOO_MANY_TRIES };
    if (!isAPIError(error)) throw error;
  }
  return {
    ok: true,
    message:
      "Se existir uma conta com esse e-mail, mandamos um link para trocar a senha.",
  };
}

const resetSchema = z.object({
  token: z.string().min(1),
  password: z
    .string()
    .min(8, "A senha precisa de pelo menos 8 caracteres.")
    .max(128, "Use até 128 caracteres."),
});

export async function resetPassword(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const r = resetSchema.safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  try {
    await auth.api.resetPassword({
      body: { token: r.data.token, newPassword: r.data.password },
      headers: await headers(),
    });
  } catch (error) {
    if (!isAPIError(error)) throw error;
    return {
      message:
        "Este link expirou ou já foi usado. Peça outro em “Esqueci a senha”.",
    };
  }
  return { ok: true };
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Digite o seu nome."),
  pixKey: z.string().trim().min(3, "A chave Pix é obrigatória."),
  avatar: avatarField,
});

const welcomeSchema = z.object({
  pixKey: z
    .string()
    .trim()
    .min(3, "A chave Pix é obrigatória: é para ela que o grupo vai te pagar."),
  avatar: avatarField,
  friend: z.string().optional(),
});

/** Last step of signing up with Google: Pix key and avatar. */
export async function completeSignUp(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const r = welcomeSchema.safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  const { friend, ...profile } = r.data;
  const me = await repo.currentUser({ allowIncomplete: true });
  await repo.updateProfile(me.id, profile);
  await befriendFromLink(me.id, friend);
  revalidatePath("/", "layout");
  redirect("/enable-notifications");
}

export async function saveProfile(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const r = profileSchema.safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  const me = await repo.currentUser();
  await repo.updateProfile(me.id, r.data);
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------- Groups ----------

const newGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Dê um nome ao grupo.")
    .max(60, "Use até 60 caracteres."),
  avatar: z.enum(GROUP_AVATAR_IDS, "Escolha um avatar para o grupo."),
});

// The creator always starts as a participant with 1 share; the friends they
// tick join as viewers. Roles and shares change only on the split screen.
export async function createGroup(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const r = newGroupSchema.safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  const me = await repo.currentUser();
  const userIds = [...new Set(form.getAll("userId").map(String))];
  const friends = new Set((await repo.friendsOf(me.id)).map((u) => u.id));
  if (userIds.some((id) => !friends.has(id))) {
    return { message: "Só dá para adicionar amigos seus." };
  }
  const group = await repo.createGroup({ ...r.data, createdBy: me.id });
  if (userIds.length > 0) await repo.addMembers(group.id, me.id, userIds);
  revalidatePath("/");
  redirect(`/groups/${group.id}`);
}

// ---------- Friends ----------

export async function acceptFriendship(
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const code = String(form.get("code") ?? "");
  const [owner, me] = await Promise.all([
    repo.findUserByFriendCode(code),
    repo.currentUser(),
  ]);
  if (!owner)
    return {
      message:
        "Este link de amizade não vale mais. Peça um link novo a quem te convidou.",
    };
  if (owner.id === me.id) return { message: "Este é o seu próprio link." };
  // No revalidation: it would redraw this screen as "already friends" before
  // the form shows its notice and moves on to the friends list, which is
  // read fresh anyway.
  await repo.befriend(owner.id, me.id);
  return {
    ok: true,
    message: `Agora você e ${firstName(owner.name)} são amigos.`,
  };
}

/** A new friend link: the old one stops working. Returns the new code. */
export async function renewFriendLink(): Promise<FormState & { code: string }> {
  const me = await repo.currentUser();
  const code = await repo.regenerateFriendCode(me.id);
  revalidatePath("/friends");
  return { ok: true, code };
}

// Friends join as viewers, so adding people never changes a balance. Roles and
// shares change only on the group's split screen.
export async function addFriendsToGroup(
  groupId: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const userIds = [...new Set(form.getAll("userId").map(String))];
  if (userIds.length === 0) return { message: "Escolha pelo menos um amigo." };
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { group, userId } = active;
  const friends = new Set((await repo.friendsOf(userId)).map((u) => u.id));
  if (
    userIds.some(
      (id) => !friends.has(id) || group.members.some((m) => m.userId === id),
    )
  ) {
    return {
      message: "Só dá para adicionar amigos seus que ainda não estão no grupo.",
    };
  }
  // No revalidation, as in acceptFriendship: the form moves on to the split
  // screen, which is read fresh.
  await repo.addMembers(groupId, userId, userIds);
  const users = await repo.usersById(userIds);
  return {
    ok: true,
    message:
      userIds.length === 1
        ? `${firstName(users[userIds[0]]?.name ?? "")} entrou no grupo.`
        : `${userIds.length} pessoas entraram no grupo.`,
  };
}

// A "use server" file may only export async functions, so this stays private.
const splitSchema = z.object({
  simplifyDebts: z.boolean(),
  members: z
    .array(
      z.object({
        userId: z.string(),
        role: z.enum(["participant", "viewer"]),
        shares: z
          .number()
          .int("Use um número inteiro de cotas.")
          .min(1, "Cada participante tem pelo menos 1 cota.")
          .max(99, "Use até 99 cotas."),
      }),
    )
    .refine(
      (ms) => ms.some((m) => m.role === "participant"),
      "Pelo menos uma pessoa precisa participar do rateio.",
    ),
});

export async function saveSplit(
  groupId: string,
  input: z.input<typeof splitSchema>,
): Promise<FormState> {
  const r = splitSchema.safeParse(input);
  if (!r.success)
    return { message: r.error.issues[0]?.message ?? "Confira o rateio." };
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { userId } = active;
  await repo.saveSplit(groupId, userId, r.data.members, r.data.simplifyDebts);
  revalidatePath(`/groups/${groupId}`, "layout");
  return { ok: true };
}

// ---------- Expenses ----------

function participantField(
  group: Group,
  emptyMessage: string,
  notParticipantMessage: string,
) {
  return z
    .string(emptyMessage)
    .min(1, emptyMessage)
    .refine((id) => isParticipant(group, id), notParticipantMessage);
}

function expenseSchema(group: Group) {
  return z.object({
    description: z
      .string()
      .trim()
      .min(2, "Descreva a despesa, como “Mercado da ceia”.")
      .max(80, "Use até 80 caracteres."),
    amount: amountField,
    date: z.iso.date("Escolha a data da despesa."),
    paidBy: participantField(
      group,
      "Escolha quem pagou.",
      "Quem pagou precisa participar do rateio.",
    ),
  });
}

export async function addExpense(
  groupId: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { group, userId } = active;
  const r = expenseSchema(group).safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  const { amount, ...rest } = r.data;
  await repo.addExpense(groupId, userId, { ...rest, amountCents: amount });
  revalidatePath(`/groups/${groupId}`, "layout");
  return { ok: true };
}

export async function editExpense(
  groupId: string,
  expenseId: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { group, userId } = active;
  const r = expenseSchema(group).safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  const { amount, ...rest } = r.data;
  try {
    await repo.editExpense(groupId, expenseId, userId, {
      ...rest,
      amountCents: amount,
    });
  } catch {
    return { message: "Esta despesa não existe mais neste grupo." };
  }
  revalidatePath(`/groups/${groupId}`, "layout");
  return { ok: true };
}

export async function deleteExpense(
  groupId: string,
  expenseId: string,
): Promise<FormState> {
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { userId } = active;
  try {
    await repo.deleteExpense(groupId, expenseId, userId);
  } catch {
    return { message: "Esta despesa não existe mais neste grupo." };
  }
  revalidatePath(`/groups/${groupId}`, "layout");
  return { ok: true };
}

// ---------- Payments ----------

function paymentSchema(group: Group) {
  return z
    .object({
      paidBy: participantField(
        group,
        "Escolha quem pagou.",
        "Quem pagou precisa participar do rateio.",
      ),
      paidTo: participantField(
        group,
        "Escolha quem recebeu.",
        "Quem recebeu precisa participar do rateio.",
      ),
      amount: amountField,
    })
    .refine((d) => d.paidBy !== d.paidTo, {
      path: ["paidTo"],
      message: "Quem paga e quem recebe precisam ser pessoas diferentes.",
    });
}

export async function recordPayment(
  groupId: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { group, userId } = active;
  const r = paymentSchema(group).safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  const { paidBy, paidTo, amount } = r.data;
  await repo.recordPayment(groupId, userId, {
    paidBy,
    paidTo,
    amountCents: amount,
  });
  // The form offers to notify who received, checked by default.
  if (form.get("notifyPayee") === "on" && paidTo !== userId) {
    const users = await repo.usersById([userId, paidBy]);
    const name = (id: string) => firstName(users[id]?.name ?? "");
    notifyUser(paidTo, {
      title: "Pagamento registrado",
      body:
        paidBy === userId
          ? `${name(userId)} registrou que te pagou ${formatBRL(amount)} em “${group.name}”.`
          : `${name(userId)} registrou que ${name(paidBy)} te pagou ${formatBRL(amount)} em “${group.name}”.`,
      url: `/groups/${groupId}/payments`,
    });
  }
  revalidatePath(`/groups/${groupId}`, "layout");
  return { ok: true };
}

export async function editPayment(
  groupId: string,
  paymentId: string,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { group, userId } = active;
  const r = paymentSchema(group).safeParse(Object.fromEntries(form));
  if (!r.success) return { errors: fieldErrors(r.error) };
  try {
    await repo.editPayment(groupId, paymentId, userId, {
      paidBy: r.data.paidBy,
      paidTo: r.data.paidTo,
      amountCents: r.data.amount,
    });
  } catch {
    return { message: "Este pagamento não existe mais neste grupo." };
  }
  revalidatePath(`/groups/${groupId}`, "layout");
  return { ok: true };
}

function alreadyRemindedMessage(debtor: string) {
  return `Você já lembrou ${debtor} hoje. Dá para lembrar de novo amanhã.`;
}

/**
 * Reminds someone who owes the current person, by a notice on their devices.
 * Only for a transfer that the balances suggest right now.
 */
export async function remindDebt(
  groupId: string,
  debtorId: string,
): Promise<FormState> {
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { group, userId } = active;
  const [expenses, payments, users] = await Promise.all([
    repo.groupExpenses(groupId),
    repo.groupPayments(groupId),
    repo.usersById([userId, debtorId]),
  ]);
  const debt = groupTransfers(group, expenses, payments).find(
    (t) => t.from === debtorId && t.to === userId,
  );
  const debtor = firstName(users[debtorId]?.name ?? "");
  if (!debt) return { message: `${debtor} não te deve nada neste grupo.` };
  // One reminder per day per person, so the bell never turns into nagging.
  // The insert itself decides, so two taps at once still send one reminder.
  const recorded = await repo.recordReminder({
    groupId,
    fromId: userId,
    toId: debtorId,
    date: todayInBrasilia(),
  });
  if (!recorded) return { message: alreadyRemindedMessage(debtor) };
  notifyUser(debtorId, {
    title: "Lembrete de dívida",
    body: `Lembrete de ${firstName(users[userId]?.name ?? "")}: você deve ${formatBRL(debt.amountCents)} em “${group.name}”.`,
    url: `/groups/${groupId}/balances`,
  });
  revalidatePath(`/groups/${groupId}/balances`);
  return { ok: true, message: `Lembrete enviado para ${debtor}.` };
}

export async function deletePayment(
  groupId: string,
  paymentId: string,
): Promise<FormState> {
  const active = await requireActiveGroup(groupId);
  if ("archived" in active) return { message: ARCHIVED_MESSAGE };
  const { userId } = active;
  try {
    await repo.deletePayment(groupId, paymentId, userId);
  } catch {
    return { message: "Este pagamento não existe mais neste grupo." };
  }
  revalidatePath(`/groups/${groupId}`, "layout");
  return { ok: true };
}

// ---------- Deleting a group ----------

/**
 * Any member may delete the group, but only once every expense has been
 * deleted and every payment deleted.
 */
export async function deleteGroup(groupId: string): Promise<FormState> {
  const { userId } = await requireMembership(groupId);
  const [expenses, payments] = await Promise.all([
    repo.groupExpenses(groupId),
    repo.groupPayments(groupId),
  ]);
  if (expenses.length > 0 || payments.length > 0) {
    return {
      message:
        "Para excluir o grupo, exclua antes todas as despesas e desfaça todos os pagamentos.",
    };
  }
  await repo.deleteGroup(groupId, userId);
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------- Archiving a group ----------

/**
 * Any member may archive the group once every balance is settled. An archived
 * group leaves the home list and becomes read-only until someone unarchives it.
 */
export async function archiveGroup(groupId: string): Promise<FormState> {
  const { group, userId } = await requireMembership(groupId);
  const [expenses, payments] = await Promise.all([
    repo.groupExpenses(groupId),
    repo.groupPayments(groupId),
  ]);
  const { rows } = computeBalances(group, expenses, payments);
  if (rows.some((r) => r.balanceCents !== 0)) {
    return {
      message: "Só dá para arquivar quando todos os saldos estiverem quitados.",
    };
  }
  await repo.setArchived(groupId, userId, true);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function unarchiveGroup(groupId: string): Promise<FormState> {
  const { userId } = await requireMembership(groupId);
  await repo.setArchived(groupId, userId, false);
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------- Notices on this device ----------

const pushSchema = z.object({
  endpoint: z.string().max(2000).refine(isPushEndpoint),
  keys: z.object({
    p256dh: z.string().min(1).max(200),
    auth: z.string().min(1).max(100),
  }),
});

/** Saves this device's Web Push subscription for the signed-in person. */
export async function savePushSubscription(input: unknown): Promise<FormState> {
  const r = pushSchema.safeParse(input);
  if (!r.success) return { message: "Este navegador não aceitou os avisos." };
  const me = await repo.currentUser();
  await repo.savePushSubscription(me.id, {
    endpoint: r.data.endpoint,
    p256dh: r.data.keys.p256dh,
    auth: r.data.keys.auth,
  });
  return { ok: true };
}

export async function deletePushSubscription(
  endpoint: string,
): Promise<FormState> {
  const me = await repo.currentUser();
  await repo.deletePushSubscription(me.id, String(endpoint));
  return { ok: true };
}

// ---------- Agent access (MCP, read only) ----------

/** Creates the person's agent token (replacing the old one) and returns it, the one time it can be shown. */
export async function generateAgentToken(): Promise<{
  ok: true;
  token: string;
}> {
  const me = await repo.currentUser();
  const token = await repo.createAgentToken(me.id);
  return { ok: true, token };
}

export async function revokeAgentToken(): Promise<FormState> {
  const me = await repo.currentUser();
  await repo.revokeAgentToken(me.id);
  return { ok: true };
}
