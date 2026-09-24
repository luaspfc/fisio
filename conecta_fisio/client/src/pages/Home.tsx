import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLoginUrl } from "@/const";
import {
  Activity,
  Award,
  Calendar,
  CheckCircle,
  ChevronRight,
  ClipboardList,
  Heart,
  Lock,
  MapPin,
  MessageSquare,
  Shield,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const loginUrl = getLoginUrl();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-blue-700" />
            <span className="font-bold text-xl text-blue-700">ConectaFisio</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="#como-funciona" className="hover:text-blue-700 transition-colors">Como funciona</a>
            <a href="#beneficios" className="hover:text-blue-700 transition-colors">Benefícios</a>
            <a href="#planos" className="hover:text-blue-700 transition-colors">Planos</a>
            <a href="#avaliacoes" className="hover:text-blue-700 transition-colors">Avaliações</a>
          </nav>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button onClick={() => navigate("/buscar")} className="bg-blue-700 hover:bg-blue-800">
                Acessar Plataforma
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <a href={loginUrl}>Entrar</a>
                </Button>
                <Button className="bg-blue-700 hover:bg-blue-800" asChild>
                  <a href={loginUrl}>Cadastrar grátis</a>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-blue-500 text-white py-24 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Badge className="bg-blue-800/50 text-blue-100 border-blue-400 hover:bg-blue-800/50">
              🏆 Plataforma #1 em Fisioterapia Domiciliar
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Fisioterapia de qualidade,{" "}
              <span className="text-yellow-300">onde você estiver</span>
            </h1>
            <p className="text-blue-100 text-lg leading-relaxed">
              Conectamos pacientes a fisioterapeutas validados pelo CREFITO para atendimento domiciliar.
              Agenda inteligente, prontuário digital e acompanhamento clínico com IA.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                className="bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-bold text-base"
                asChild
              >
                <a href={loginUrl}>
                  Encontrar Fisioterapeuta <ChevronRight className="ml-1 h-4 w-4" />
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10 font-semibold text-base bg-transparent"
                asChild
              >
                <a href={loginUrl}>Sou Fisioterapeuta</a>
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-blue-100">
              <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-yellow-300" /> CREFITO validado</span>
              <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-yellow-300" /> LGPD compliant</span>
              <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-yellow-300" /> Sem taxa extra</span>
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-4">
            {[
              { icon: Users, label: "Fisioterapeutas", value: "500+", color: "bg-blue-800/50" },
              { icon: Star, label: "Avaliação média", value: "4.9★", color: "bg-yellow-400/20" },
              { icon: Calendar, label: "Agendamentos", value: "12.000+", color: "bg-blue-800/50" },
              { icon: Shield, label: "Dados protegidos", value: "100%", color: "bg-green-500/20" },
            ].map((stat) => (
              <Card key={stat.label} className={`${stat.color} border-white/10`}>
                <CardContent className="p-5">
                  <stat.icon className="h-6 w-6 text-white/80 mb-2" />
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-blue-200 text-sm">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="py-20 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Como funciona</h2>
            <p className="text-slate-500 max-w-xl mx-auto">Em poucos passos você já tem um fisioterapeuta agendado em casa</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: "01", icon: Users, title: "Cadastre-se", desc: "Crie sua conta em menos de 2 minutos, gratuitamente." },
              { step: "02", icon: MapPin, title: "Encontre", desc: "Busque fisioterapeutas por especialidade e localização." },
              { step: "03", icon: Calendar, title: "Agende", desc: "Escolha horário disponível e confirme o atendimento." },
              { step: "04", icon: Heart, title: "Recupere-se", desc: "Receba atendimento em casa com acompanhamento digital." },
            ].map((item) => (
              <div key={item.step} className="relative flex flex-col items-center text-center p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
                <div className="absolute -top-3 left-4 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                  {item.step}
                </div>
                <div className="bg-blue-50 rounded-full p-4 mb-4">
                  <item.icon className="h-7 w-7 text-blue-700" />
                </div>
                <h3 className="font-bold text-slate-800 mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefícios */}
      <section id="beneficios" className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Por que escolher o ConectaFisio?</h2>
            <p className="text-slate-500 max-w-xl mx-auto">Tecnologia e cuidado reunidos para a melhor experiência em saúde</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Award,
                title: "Profissionais Validados",
                desc: "Todos os fisioterapeutas têm registro CREFITO verificado e passam por avaliação de qualidade contínua.",
                color: "text-yellow-500",
                bg: "bg-yellow-50",
              },
              {
                icon: Lock,
                title: "Privacidade LGPD",
                desc: "Prontuários criptografados com AES-256-GCM. Seus dados clínicos são 100% seus, protegidos por lei.",
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                icon: Zap,
                title: "Agenda Inteligente",
                desc: "Sistema considera tempo de deslocamento real (Google Maps) para evitar conflitos e otimizar sua agenda.",
                color: "text-purple-600",
                bg: "bg-purple-50",
              },
              {
                icon: ClipboardList,
                title: "Prontuário Digital",
                desc: "Histórico clínico organizado, evoluções registradas e compartilhamento seguro com outros profissionais.",
                color: "text-green-600",
                bg: "bg-green-50",
              },
              {
                icon: Activity,
                title: "Sugestões com IA",
                desc: "Motor de busca clínica com RAG que sugere protocolos baseados em evidências científicas atualizadas.",
                color: "text-red-500",
                bg: "bg-red-50",
              },
              {
                icon: MessageSquare,
                title: "Avaliações Éticas",
                desc: "Sistema de avaliações anônimas e validadas, sem rankings prejudiciais. Foco na qualidade real do cuidado.",
                color: "text-teal-600",
                bg: "bg-teal-50",
              },
            ].map((item) => (
              <Card key={item.title} className="border border-slate-100 hover:shadow-md transition-shadow">
                <CardContent className="p-6 space-y-3">
                  <div className={`${item.bg} rounded-xl p-3 w-fit`}>
                    <item.icon className={`h-6 w-6 ${item.color}`} />
                  </div>
                  <h3 className="font-bold text-slate-800">{item.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Avaliações */}
      <section id="avaliacoes" className="py-20 px-4 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">O que dizem nossos usuários</h2>
            <p className="text-slate-500">Histórias reais de pacientes e profissionais</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                nome: "Maria S.",
                tipo: "Paciente",
                nota: 5,
                texto: "Encontrei uma fisioterapeuta especializada em neurologia em menos de 10 minutos. O atendimento domiciliar foi perfeito para minha mãe que tem dificuldade de locomoção.",
              },
              {
                nome: "Dr. Carlos O.",
                tipo: "Fisioterapeuta",
                nota: 5,
                texto: "A plataforma organizou toda minha agenda e ainda me ajuda com sugestões clínicas baseadas em evidências. Economizo horas por semana com a gestão digital.",
              },
              {
                nome: "Ana P.",
                tipo: "Paciente",
                nota: 5,
                texto: "O prontuário digital me deu segurança de que minhas informações estão protegidas. Consigo acompanhar minha evolução e compartilhar com meu médico.",
              },
            ].map((av) => (
              <Card key={av.nome} className="bg-white border border-slate-100 shadow-sm">
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-1">
                    {Array.from({ length: av.nota }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed italic">"{av.texto}"</p>
                  <div>
                    <div className="font-semibold text-slate-800">{av.nome}</div>
                    <div className="text-xs text-slate-400">{av.tipo}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Planos */}
      <section id="planos" className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Plano para Fisioterapeutas</h2>
            <p className="text-slate-500">Tudo que você precisa para gerenciar sua prática clínica</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <Card className="border-2 border-blue-700 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-blue-400" />
              <CardContent className="p-8 space-y-6">
                <div>
                  <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 mb-3">Mais popular</Badge>
                  <h3 className="text-2xl font-bold text-slate-800">Pro Mensal</h3>
                  <div className="flex items-end gap-1 mt-2">
                    <span className="text-4xl font-extrabold text-blue-700">R$ 99</span>
                    <span className="text-slate-400 mb-1">,99/mês</span>
                  </div>
                </div>
                <ul className="space-y-3">
                  {[
                    "Perfil profissional verificado",
                    "Agenda inteligente com Google Maps",
                    "Prontuário eletrônico criptografado",
                    "Sugestões clínicas com IA",
                    "Notificações automáticas (Email/WhatsApp)",
                    "Relatórios e estatísticas",
                    "Suporte prioritário",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2 text-slate-700 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 text-base" asChild>
                  <a href={loginUrl}>Começar agora</a>
                </Button>
              </CardContent>
            </Card>
            <div className="space-y-6 text-slate-600">
              <div className="flex items-start gap-3">
                <Shield className="h-6 w-6 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-slate-800 mb-1">Cancele quando quiser</h4>
                  <p className="text-sm">Sem multa ou fidelidade. Você tem total controle sobre sua assinatura a qualquer momento.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Award className="h-6 w-6 text-yellow-500 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-slate-800 mb-1">7 dias grátis</h4>
                  <p className="text-sm">Experimente a plataforma completa sem custo. Só começa a cobrar depois do período de teste.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Heart className="h-6 w-6 text-red-500 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-semibold text-slate-800 mb-1">Para pacientes: gratuito</h4>
                  <p className="text-sm">Pacientes acessam a plataforma, buscam profissionais e gerenciam atendimentos sem nenhum custo.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="bg-gradient-to-r from-blue-700 to-blue-600 py-20 px-4 text-white text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Comece a usar hoje mesmo</h2>
          <p className="text-blue-100 text-lg">
            Junte-se a centenas de fisioterapeutas e pacientes que já transformaram
            a forma de cuidar da saúde em casa.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-bold text-base"
              asChild
            >
              <a href={loginUrl}>Criar conta gratuita <ChevronRight className="ml-1 h-4 w-4" /></a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white/10 font-semibold text-base bg-transparent"
              onClick={() => navigate("/buscar")}
            >
              Ver fisioterapeutas
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Activity className="h-5 w-5 text-blue-400" />
              <span className="text-white font-bold">ConectaFisio</span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              Plataforma de gestão de fisioterapia domiciliar com tecnologia, ética e cuidado.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Plataforma</h4>
            <ul className="space-y-2">
              <li><a href="#como-funciona" className="hover:text-white transition-colors">Como funciona</a></li>
              <li><a href="#beneficios" className="hover:text-white transition-colors">Benefícios</a></li>
              <li><a href="#planos" className="hover:text-white transition-colors">Planos</a></li>
              <li><button onClick={() => navigate("/buscar")} className="hover:text-white transition-colors">Buscar fisioterapeutas</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Para profissionais</h4>
            <ul className="space-y-2">
              <li><button onClick={() => navigate("/cadastro-fisioterapeuta")} className="hover:text-white transition-colors">Cadastrar-se</button></li>
              <li><a href={loginUrl} className="hover:text-white transition-colors">Acessar dashboard</a></li>
              <li><a href="#planos" className="hover:text-white transition-colors">Assinar plano Pro</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Legal</h4>
            <ul className="space-y-2">
              <li><span>Política de Privacidade</span></li>
              <li><span>Termos de Uso</span></li>
              <li><span>LGPD</span></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto border-t border-slate-800 mt-8 pt-6 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} ConectaFisio. Todos os direitos reservados. Plataforma em conformidade com a LGPD.
        </div>
      </footer>
    </div>
  );
}
