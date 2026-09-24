import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import SeoManager from "./components/SeoManager";
import { lazy, Suspense, useEffect } from "react";

// A página inicial vai no pacote principal (é a mais acessada). As demais são
// carregadas só quando abertas, o que reduz o JavaScript da primeira visita.
const GerenciarAssinatura = lazy(() => import("./pages/GerenciarAssinatura"));
const SugestoesClinicas = lazy(() => import("./pages/SugestoesClinicas"));
const AvaliarAtendimento = lazy(() => import("./pages/AvaliarAtendimento"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const BuscaFisioterapeutas = lazy(() => import("./pages/BuscaFisioterapeutas"));
const CadastroFisioterapeuta = lazy(
  () => import("./pages/CadastroFisioterapeuta")
);
const PerfilFisioterapeuta = lazy(() => import("./pages/PerfilFisioterapeuta"));
const AgendarAtendimento = lazy(() => import("./pages/AgendarAtendimento"));
const VisualizarProntuario = lazy(() => import("./pages/VisualizarProntuario"));
const FisioterapeutaDashboard = lazy(
  () => import("./pages/FisioterapeutaDashboard")
);
const PacienteDashboard = lazy(() => import("./pages/PacienteDashboard"));

/** Ao trocar de página, volta ao topo (exceto em links com âncora, ex.: /#faq). */
function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/gerenciar-assinatura"} component={GerenciarAssinatura} />
        <Route
          path={"/dashboard/fisioterapeuta"}
          component={FisioterapeutaDashboard}
        />
        <Route path={"/dashboard/paciente"} component={PacienteDashboard} />
        <Route path={"/dashboard/admin"} component={AdminDashboard} />
        <Route path={"/buscar"} component={BuscaFisioterapeutas} />
        <Route
          path={"/cadastro-fisioterapeuta"}
          component={CadastroFisioterapeuta}
        />
        <Route path={"/perfil/:id"} component={PerfilFisioterapeuta} />
        <Route path={"/agendar/:id"} component={AgendarAtendimento} />
        <Route path={"/prontuario/:id"} component={VisualizarProntuario} />
        <Route path={"/avaliar/:id"} component={AvaliarAtendimento} />
        <Route path={"/sugestoes-clinicas/:id"} component={SugestoesClinicas} />
        <Route path={"/404"} component={NotFound} />
        {/* Final fallback route */}
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <SeoManager />
          <ScrollToTop />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
