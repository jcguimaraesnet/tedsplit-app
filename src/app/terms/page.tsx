import Link from "next/link";
import {
  ContactLink,
  LegalList,
  LegalPage,
  LegalSection,
} from "@/components/legal-page";

export const metadata = { title: "Termos de uso" };

export default function Terms() {
  return (
    <LegalPage title="Termos de uso" updated="17 de dezembro de 2026">
      <p>Ao usar o Ted Split, você aceita estes termos.</p>

      <LegalSection title="O que é o Ted Split">
        <p>
          Um app gratuito para dividir as despesas de grupos de família e
          amigos. Ele registra quem pagou o quê e calcula quem deve a quem. O
          app não movimenta dinheiro: os pagamentos acontecem fora dele, pelo
          Pix do seu banco.
        </p>
      </LegalSection>

      <LegalSection title="Sua conta">
        <LegalList>
          <li>Use o seu nome e uma chave Pix que seja sua.</li>
          <li>
            Cuide da sua senha e do seu token de acesso para agentes: o que for
            feito com a sua conta, inclusive por um agente, é responsabilidade
            sua.
          </li>
          <li>Adicione a um grupo só quem concorda em participar dele.</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Uso">
        <p>
          Não use o app para enganar ninguém, cobrar dívidas que não existem ou
          incomodar pessoas com lembretes. Contas usadas assim podem ser
          suspensas.
        </p>
      </LegalSection>

      <LegalSection title="As contas do app">
        <p>
          Os saldos são calculados a partir do que o grupo lança. Confira os
          valores antes de pagar: o app não garante que os lançamentos estão
          certos e não responde pelos acertos entre os membros.
        </p>
      </LegalSection>

      <LegalSection title="Disponibilidade">
        <p>
          O app é oferecido como está, sem garantia de que fique sempre no ar.
          Ele pode mudar ou deixar de existir. Se deixar, você recebe um aviso
          por e-mail com antecedência.
        </p>
      </LegalSection>

      <LegalSection title="Privacidade e lei">
        <p>
          O que o app faz com os seus dados está na página de{" "}
          <Link
            href="/privacy"
            className="font-bold text-ink underline underline-offset-4"
          >
            privacidade
          </Link>
          . Estes termos seguem as leis do Brasil.
        </p>
      </LegalSection>

      <LegalSection title="Contato">
        <p>
          Dúvidas sobre estes termos: <ContactLink />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
