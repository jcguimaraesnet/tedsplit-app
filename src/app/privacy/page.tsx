import Link from "next/link";
import {
  ContactLink,
  LegalList,
  LegalPage,
  LegalSection,
} from "@/components/legal-page";

export const metadata = { title: "Privacidade" };

// Keep this page true to what the app stores (src/lib/db/schema.ts) and to
// who processes it (docs/infraestrutura.md). Change the date when it changes.
export default function Privacy() {
  return (
    <LegalPage title="Privacidade" updated="17 de dezembro de 2026">
      <p>
        O Ted Split é um app para dividir despesas entre família e amigos. Esta
        página explica quais dados o app guarda, para quê e quem vê cada um.
      </p>

      <LegalSection title="Quem cuida dos seus dados">
        <p>
          Júlio Guimarães, que mantém o Ted Split. Para qualquer pedido sobre os
          seus dados, escreva para <ContactLink />.
        </p>
      </LegalSection>

      <LegalSection title="O que o app guarda">
        <LegalList>
          <li>
            <strong className="text-ink">Conta:</strong> nome, e-mail, chave Pix
            e avatar. Da senha, o app guarda só uma versão embaralhada, que não
            permite descobrir a senha.
          </li>
          <li>
            <strong className="text-ink">Login com Google:</strong> o nome, o
            e-mail e a foto de perfil que o Google envia, e as credenciais de
            acesso do login. O app não lê mais nada da sua conta Google.
          </li>
          <li>
            <strong className="text-ink">Grupos:</strong> nome e avatar do
            grupo, membros e cotas do rateio, despesas (descrição, valor, data e
            quem pagou), pagamentos e o histórico do feed.
          </li>
          <li>
            <strong className="text-ink">Amigos:</strong> quem é amigo de quem e
            o seu link de amizade.
          </li>
          <li>
            <strong className="text-ink">Avisos no celular:</strong> se você
            ativar, o endereço que o navegador do aparelho cria para receber os
            avisos, e a data dos lembretes de dívida enviados.
          </li>
          <li>
            <strong className="text-ink">Acesso para agentes:</strong> se você
            gerar um token, o app guarda só uma versão embaralhada dele e as
            datas de criação e do último uso.
          </li>
          <li>
            <strong className="text-ink">Sessões:</strong> o endereço IP e o
            navegador de cada login, para manter você conectado e barrar
            tentativas repetidas de senha.
          </li>
        </LegalList>
        <p>
          O app não movimenta dinheiro e não acessa a sua conta no banco: o Pix
          acontece no app do seu banco.
        </p>
      </LegalSection>

      <LegalSection title="Quem vê o quê">
        <LegalList>
          <li>
            Os membros dos seus grupos veem o seu nome, o seu avatar, a sua
            chave Pix (para poderem te pagar) e tudo o que é lançado no grupo.
          </li>
          <li>
            Os seus amigos veem o seu nome e o seu avatar, para poderem te
            adicionar a um grupo.
          </li>
          <li>Quem recebe o seu link de amizade vê o seu nome.</li>
          <li>
            Um agente com o seu token de acesso vê o mesmo que você nos seus
            grupos ativos, inclusive as chaves Pix, e pode lançar despesas e
            registrar pagamentos em seu nome. Ele não edita nem exclui nada.
          </li>
          <li>O seu e-mail não aparece para ninguém.</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Com quem os dados são compartilhados">
        <p>
          O Ted Split não vende dados e não mostra anúncios. Alguns serviços
          tratam dados para o app funcionar:
        </p>
        <LegalList>
          <li>Microsoft Azure: o servidor e o banco de dados, no Brasil.</li>
          <li>
            Resend: envia os e-mails de confirmação de endereço e de troca de
            senha.
          </li>
          <li>Google: só se você entrar com o Google.</li>
          <li>
            Os serviços de aviso do navegador (Google, Apple, Mozilla ou
            Microsoft, conforme o aparelho): entregam os avisos que você ativou.
          </li>
          <li>
            Cloudflare: o endereço do site e o encaminhamento das mensagens
            enviadas para o e-mail de contato.
          </li>
        </LegalList>
        <p>
          Se você ligar um agente de IA aos seus grupos, o que ele lê passa
          também pelos serviços que você escolheu para ele.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          O app usa só os cookies necessários para o login. Não há cookies de
          propaganda nem de estatísticas.
        </p>
      </LegalSection>

      <LegalSection title="Por quanto tempo">
        <p>
          Os dados ficam enquanto a sua conta existir. As cópias de segurança do
          banco duram 14 dias e depois são apagadas.
        </p>
      </LegalSection>

      <LegalSection title="Seus direitos">
        <p>
          Você pode pedir para ver, corrigir ou apagar os seus dados, ou saber
          com quem eles foram compartilhados. Nome, avatar e chave Pix você
          mesmo muda em Sua conta, e os avisos você desliga ali também. Para o
          resto, escreva para <ContactLink />. A resposta vem em até 15 dias.
        </p>
        <p>
          Quando uma conta é apagada, as despesas e os pagamentos dela continuam
          nos grupos, para não mudar a conta dos outros membros, mas sem o nome
          da pessoa.
        </p>
        <p>
          Se não ficar satisfeito com a resposta, você pode procurar a ANPD, a
          Autoridade Nacional de Proteção de Dados.
        </p>
      </LegalSection>

      <LegalSection title="Mudanças">
        <p>
          Quando esta página mudar, a data no topo muda junto. As regras de uso
          do app estão nos{" "}
          <Link
            href="/terms"
            className="font-bold text-ink underline underline-offset-4"
          >
            termos de uso
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
