import { plans } from "@/config/plans";
import { formatPrice } from "@/lib/plan-pricing";
import type { FAQItem } from "@/types";

const [essencial, profissional, consultoria] = plans;

export const faqContent = {
  eyebrow: "Dúvidas",
  title: "Perguntas frequentes",
  intro: "O básico sobre PNCP, edital, cobertura e preço.",
  contactPrompt: "Ficou com dúvida?",
  contactLabel: "Fale com nosso time",
} as const;

export const faqItems: readonly FAQItem[] = [
  {
    question: "O que é o PNCP?",
    answer:
      "É o Portal Nacional de Contratações Públicas, o site oficial onde órgãos públicos divulgam seus editais. A busca da Qore consulta os editais publicados nele.",
  },
  {
    question: "O que é um edital?",
    answer:
      "É o documento em que o órgão público diz o que vai contratar, as regras da disputa, os documentos de habilitação e os prazos. Pela Lei 14.133/2021 (art. 54), o edital é publicado na íntegra no PNCP.",
  },
  {
    question: "O que é pregão?",
    answer:
      "É a modalidade de licitação obrigatória para comprar bens e serviços comuns, decidida pelo menor preço ou pelo maior desconto (Lei 14.133/2021, art. 6º, XLI). De preferência, a sessão acontece pela internet (art. 17, § 2º).",
  },
  {
    question: "O que são ME e EPP?",
    answer:
      "Microempresa (ME) é a que fatura até R$ 360 mil por ano; empresa de pequeno porte (EPP), acima disso e até R$ 4,8 milhões (Lei Complementar 123/2006, art. 3º). Nas licitações, elas têm tratamento diferenciado, como prazo extra para regularizar certidões fiscais e preferência no desempate (arts. 42 a 49).",
  },
  {
    question: "O que é CNAE?",
    answer:
      "É a Classificação Nacional de Atividades Econômicas, o código que diz o que a empresa faz. Ele aparece no cartão CNPJ da Receita Federal. A Qore usa os CNAEs da sua empresa para montar o radar de editais.",
  },
  {
    question: "Onde a Qore funciona hoje?",
    answer:
      "Começamos pelo estado de São Paulo, com os 645 municípios. Cada região entra quando a cobertura estiver no mesmo nível.",
  },
  {
    question: "Buscar editais é grátis?",
    answer: "Sim. Buscar e abrir editais não exige cadastro.",
  },
  {
    question: "O que acontece depois que eu crio a conta?",
    answer:
      "O edital escolhido entra na sua lista. Você recebe aviso dos prazos e vê os documentos de habilitação exigidos e os riscos para a sua empresa. Depois, completa o perfil da empresa, sem pressa.",
  },
  {
    question: "Como vocês usam meus dados?",
    answer:
      "O e-mail serve para criar sua conta e avisar sobre os editais que você acompanha. Os detalhes estão na Política de Privacidade.",
  },
  {
    question: "Como funciona a licença de teste de 7 dias?",
    answer:
      "Você conta o porte da empresa e quantas licitações disputa por mês. Nosso time libera a licença de teste de 7 dias e acompanha os primeiros passos, em horário comercial.",
  },
  {
    question: "Quanto custa a Qore?",
    answer: `Essencial ${formatPrice(essencial?.listPrice ?? 0)}/mês, Profissional ${formatPrice(profissional?.listPrice ?? 0)}/mês e Consultoria ${formatPrice(consultoria?.listPrice ?? 0)} por CNPJ (mínimo de 5). Contratos fechados até 30/06/2027 têm 20% de desconto por 12 meses.`,
  },
  {
    question: "A Qore garante a habilitação da minha empresa?",
    answer:
      "Não. A Qore mostra os documentos que o edital exige e os riscos que encontra, como uma certidão perto de vencer. Quem decide a habilitação é a comissão de contratação.",
  },
  {
    question: "O resumo do edital é feito por\u00a0IA?",
    answer:
      "Sim. Todo resumo mostra que foi gerado por IA, a fonte (o edital, com a página) e a data de geração. Confira o edital antes de decidir.",
  },
  {
    question: "A Qore cobre outros estados?",
    answer: "Hoje a cobertura é o estado de São Paulo.",
  },
  {
    question: "Existe aplicativo para celular?",
    answer:
      "Sim. O aplicativo da Qore para iOS e Android escaneia documentos para PDF, faz a assinatura eletrônica com certificado em nuvem e avisa prazos e sessões por notificação. O painel também funciona no navegador do celular.",
  },
];
