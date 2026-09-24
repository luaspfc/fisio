import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { cn } from "@/lib/utils";
import { HeartPulse } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "wouter";

/** Logo em HTML/SVG: não depende de arquivo de imagem e é leve. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2 font-bold text-gray-900", className)}
      aria-label="ConectaFisio, página inicial"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white">
        <HeartPulse className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-xl tracking-tight">
        Conecta<span className="text-blue-700">Fisio</span>
      </span>
    </Link>
  );
}

function goToLogin() {
  try {
    window.location.href = getLoginUrl();
  } catch (error) {
    console.error("[Login] URL de login não configurada", error);
  }
}

const NAV_LINKS = [
  { href: "/buscar", label: "Encontrar fisioterapeuta" },
  { href: "/cadastro-fisioterapeuta", label: "Sou fisioterapeuta" },
];

export function SiteHeader() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
        <Logo />
        <nav aria-label="Principal" className="order-3 w-full sm:order-2 sm:w-auto">
          <ul className="flex gap-5 text-sm font-medium text-gray-700">
            {NAV_LINKS.map(link => (
              <li key={link.href}>
                <Link href={link.href} className="inline-block py-1.5 hover:text-blue-700">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Button variant="outline" size="sm" className="order-2 sm:order-3" onClick={goToLogin}>
          Entrar
        </Button>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-gray-600 sm:grid-cols-3">
        <div className="space-y-3">
          <Logo />
          <p>
            Plataforma que conecta pacientes a fisioterapeutas com CREFITO validado para
            atendimento domiciliar.
          </p>
        </div>
        <nav aria-label="Para pacientes">
          <p className="mb-3 font-semibold text-gray-900">Para pacientes</p>
          <ul className="space-y-1">
            <li>
              <Link href="/buscar" className="inline-block py-1.5 hover:text-blue-700">
                Encontrar fisioterapeuta domiciliar
              </Link>
            </li>
            <li>
              <a href="/#como-funciona" className="inline-block py-1.5 hover:text-blue-700">
                Como funciona
              </a>
            </li>
            <li>
              <a href="/#perguntas-frequentes" className="inline-block py-1.5 hover:text-blue-700">
                Perguntas frequentes
              </a>
            </li>
          </ul>
        </nav>
        <nav aria-label="Para fisioterapeutas">
          <p className="mb-3 font-semibold text-gray-900">Para fisioterapeutas</p>
          <ul className="space-y-1">
            <li>
              <Link href="/cadastro-fisioterapeuta" className="inline-block py-1.5 hover:text-blue-700">
                Cadastrar meu perfil
              </Link>
            </li>
            <li>
              <a href="/#para-fisioterapeutas" className="inline-block py-1.5 hover:text-blue-700">
                Recursos para profissionais
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} ConectaFisio. Dados protegidos conforme a LGPD.
      </div>
    </footer>
  );
}

/** Estrutura padrão das páginas públicas: cabeçalho, conteúdo e rodapé. */
export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <SiteHeader />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
