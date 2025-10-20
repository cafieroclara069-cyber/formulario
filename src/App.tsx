import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { SupabaseConfigProvider } from "./contexts/SupabaseConfigContext";
import Index from "./pages/Index";
import Admin from "./pages/Admin";
import PublicForm from "./pages/PublicForm";
import Dashboard from "./pages/Dashboard";
import VerFormularios from "./pages/VerFormularios";
import EditarFormulario from "./pages/EditarFormulario";
import Configuracoes from "./pages/Configuracoes";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SupabaseConfigProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppLayout>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/configuracoes" element={<Configuracoes />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/formularios" element={<VerFormularios />} />
              <Route path="/admin/editar/:id" element={<EditarFormulario />} />
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/form/:id" element={<PublicForm />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AppLayout>
        </BrowserRouter>
      </TooltipProvider>
    </SupabaseConfigProvider>
  </QueryClientProvider>
);

export default App;
