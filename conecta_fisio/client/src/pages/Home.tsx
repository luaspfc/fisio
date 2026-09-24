import { PublicLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import {
  BadgeCheck,
  CalendarClock,
  ClipboardList,
  HeartPulse,
  Home as HomeIcon,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import { Link } from "wouter";

const PASSOS = [
  {
    icon: Search,
    titulo: "1. Busque um fisioterapeuta",
    texto:
      "Filtre por especialidade e cidade e veja profissionais que atendem na sua região, com valores e horários disponíveis.",
  },
  {
    icon: CalendarClock,
    titulo: "2. Agende o atendimento em casa",
    texto:
      "Escolha data e horário. A agenda considera o tempo de deslocamento do profissional para evitar atrasos e encaixes impossíveis.",
  },
  {
    icon: ClipboardList,
    titulo: "3. Acompanhe sua evolução",
    texto:
      "Cada sessão fica registrada no prontuário eletrônico. Você acessa seu histórico e avalia o atendimento de forma anônima.",
  },
];

const ESPECIALIDADES = [
  {
    nome: "Reabilitação pós-cirúrgica",
    texto: "Recuperação de movimento, força e autonomia após cirurgias ortopédicas e outras intervenções.",
  },
  {
    nome: "Reabilitação neurológica",
    texto: "Acompanhamento de pessoas após AVC, lesões neurológicas ou com doenças como Parkinson.",
  },
  {
    nome: "Fisioterapia respiratória",
    texto: "Exercícios e técnicas para melhorar a função pulmonar, com o conforto de ser atendido em casa.",
  },
  {
    nome: "Fisioterapia desportiva",
    texto: "Tratamento de lesões esportivas e prevenção de novas lesões, com retorno gradual à atividade.",
  },
  {
    nome: "Osteopatia",
    texto: "Abordagem manual para dores musculares e articulares, feita por fisioterapeutas habilitados.",
  },
];

const SEGURANCA = [
  {
    icon: BadgeCheck,
    titulo: "CREFITO validado",
    texto: "Cada cadastro de fisioterapeuta passa por análise da nossa equipe antes de o perfil ser ativado.",
  },
  {
    icon: Lock,
    titulo: "Prontuário criptografado",
    texto: "Informações clínicas ficam protegidas por criptografia e só são acessadas por quem tem permissão.",
  },
  {
    icon: ShieldCheck,
    titulo: "Conformidade com a LGPD",
    texto: "Todo acesso a dados de saúde é registrado, e você pode consultar quem acessou suas informações.",
  },
  {
    icon: Star,
    titulo: "Avaliações anônimas",
    texto: "Pacientes avaliam cada atendimento de forma anônima, sem ranking público entre profissionais.",
  },
];

const RECURSOS_FISIO = [
  "Agenda que calcula o deslocamento entre um paciente e outro",
  "Prontuário eletrônico com histórico de evolução de cada paciente",
  "Lembretes automáticos de sessão para reduzir faltas",
  "Suporte à decisão clínica com base em artigos científicos",
  "Selos de qualidade a partir das avaliações dos pacientes",
];

const PERGUNTAS = [
  {
    pergunta: "O que é fisioterapia domiciliar?",
    resposta:
      "É o atendimento de fisioterapia feito na casa do paciente. É indicado para quem tem dificuldade de locomoção, está em recuperação de cirurgia, é idoso ou prefere a comodidade de ser atendido em casa.",
  },
  {
    pergunta: "Como sei que o fisioterapeuta é habilitado?",
    resposta:
      "Antes de o perfil ficar ativo, a equipe da ConectaFisio confere o registro do profissional no CREFITO (Conselho Regional de Fisioterapia e Terapia Ocupacional).",
  },
  {
    pergunta: "Quanto custa uma sessão de fisioterapia em casa?",
    resposta:
      "Cada fisioterapeuta define o próprio valor por sessão, que pode incluir um adicional pela distância até a sua casa. O valor aparece antes de você confirmar o agendamento.",
  },
  {
    pergunta: "Meus dados de saúde ficam seguros?",
    resposta:
      "Sim. O prontuário é armazenado com criptografia, o acesso é restrito ao seu fisioterapeuta e cada consulta aos dados fica registrada, conforme a LGPD.",
  },
  {
    pergunta: "Sou fisioterapeuta. Como faço para atender pela plataforma?",
    resposta:
      "Preencha o cadastro com seus dados profissionais e o número do CREFITO. A validação leva de 2 a 5 dias úteis e você recebe um e-mail quando o perfil estiver ativo.",
  },
];

export default function Home() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-50 to-gray-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
              <HomeIcon className="h-4 w-4" aria-hidden="true" />
              Atendimento na sua casa
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">
              Fisioterapia domiciliar com profissionais de CREFITO validado
            </h1>
            <p className="mt-5 text-lg text-gray-700">
              A ConectaFisio conecta você a fisioterapeutas que atendem em casa. Encontre um
              profissional perto de você, agende a sessão e acompanhe sua recuperação com
              segurança.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/buscar">Encontrar fisioterapeuta</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/cadastro-fisioterapeuta">Sou fisioterapeuta</Link>
              </Button>
            </div>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2" aria-label="Diferenciais">
            {[
              { icon: BadgeCheck, texto: "Registro no CREFITO conferido" },
              { icon: MapPin, texto: "Profissionais que atendem na sua região" },
              { icon: CalendarClock, texto: "Agendamento on-line" },
              { icon: Lock, texto: "Prontuário protegido pela LGPD" },
            ].map(item => (
              <li
                key={item.texto}
                className="flex items-center gap-3 rounded-xl border bg-white p-4 text-sm font-medium text-gray-800 shadow-sm"
              >
                <item.icon className="h-6 w-6 shrink-0 text-blue-700" aria-hidden="true" />
                {item.texto}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-16">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">
          Como funciona a fisioterapia em casa pela ConectaFisio
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {PASSOS.map(passo => (
            <div key={passo.titulo} className="rounded-xl border bg-white p-6 shadow-sm">
              <passo.icon className="h-8 w-8 text-blue-700" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold text-gray-900">{passo.titulo}</h3>
              <p className="mt-2 text-gray-600">{passo.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Especialidades */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Especialidades de fisioterapia atendidas em domicílio
          </h2>
          <p className="mt-3 max-w-3xl text-gray-600">
            Encontre o profissional adequado para o seu caso. Na{" "}
            <Link href="/buscar" className="font-medium text-blue-700 underline">
              busca de fisioterapeutas
            </Link>{" "}
            você filtra por especialidade e cidade.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ESPECIALIDADES.map(esp => (
              <li key={esp.nome} className="rounded-xl border p-5">
                <h3 className="font-semibold text-gray-900">{esp.nome}</h3>
                <p className="mt-2 text-sm text-gray-600">{esp.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Segurança */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">
          Segurança para pacientes e profissionais
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SEGURANCA.map(item => (
            <div key={item.titulo}>
              <item.icon className="h-8 w-8 text-blue-700" aria-hidden="true" />
              <h3 className="mt-3 font-semibold text-gray-900">{item.titulo}</h3>
              <p className="mt-2 text-sm text-gray-600">{item.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Para fisioterapeutas */}
      <section id="para-fisioterapeutas" className="scroll-mt-4 bg-blue-700 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Para fisioterapeutas: organize seus atendimentos domiciliares
            </h2>
            <p className="mt-4 text-blue-100">
              Receba pacientes da sua região e tenha em um só lugar a agenda, os deslocamentos e
              os prontuários de quem você atende em casa.
            </p>
            <Button asChild size="lg" variant="secondary" className="mt-8">
              <Link href="/cadastro-fisioterapeuta">Quero me cadastrar</Link>
            </Button>
          </div>
          <ul className="space-y-3">
            {RECURSOS_FISIO.map(recurso => (
              <li key={recurso} className="flex gap-3">
                <HeartPulse className="mt-0.5 h-5 w-5 shrink-0 text-blue-200" aria-hidden="true" />
                <span>{recurso}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Perguntas frequentes */}
      <section id="perguntas-frequentes" className="mx-auto max-w-3xl scroll-mt-4 px-4 py-16">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Perguntas frequentes</h2>
        <div className="mt-8 divide-y rounded-xl border bg-white">
          {PERGUNTAS.map(item => (
            <details key={item.pergunta} className="group p-5">
              <summary className="cursor-pointer list-none font-semibold text-gray-900 marker:hidden">
                <h3 className="inline">{item.pergunta}</h3>
              </summary>
              <p className="mt-3 text-gray-600">{item.resposta}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Comece sua reabilitação sem sair de casa
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-gray-600">
            Encontre um fisioterapeuta domiciliar com registro validado e agende o primeiro
            atendimento.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/buscar">Encontrar fisioterapeuta</Link>
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
}
