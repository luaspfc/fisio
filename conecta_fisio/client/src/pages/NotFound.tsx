import { PublicLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home, Search } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="flex w-full items-center justify-center py-20">
        <Card className="mx-4 w-full max-w-lg border-0 bg-white shadow-lg">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="mb-6 flex justify-center">
              <AlertCircle className="h-16 w-16 text-red-500" aria-hidden="true" />
            </div>

            <h1 className="mb-2 text-4xl font-bold text-slate-900">Página não encontrada</h1>

            <p className="mb-8 leading-relaxed text-slate-600">
              O endereço que você acessou não existe ou foi removido.
              <br />
              Confira o link ou continue pelos caminhos abaixo.
            </p>

            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/">
                  <Home className="mr-2 h-4 w-4" aria-hidden="true" />
                  Ir para a página inicial
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/buscar">
                  <Search className="mr-2 h-4 w-4" aria-hidden="true" />
                  Encontrar fisioterapeuta
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
