import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Sparkles, Settings, FileText, BarChart3, ArrowRight } from "lucide-react";
import { useEffect } from "react";
const Index = () => {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = 'Criar Formulários de Qualificação | Sistema de Leads';
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <header className="text-center mb-16">
            <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Formulário Premium</span>
            </div>
            <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
              Sistema de Qualificação de Leads
            </h1>
            <p className="text-2xl text-muted-foreground max-w-3xl mx-auto mb-12">
              Plataforma completa para criar formulários personalizados, qualificar clientes e gerenciar reuniões de negócios
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => navigate('/configuracoes')}
                variant="outline"
                size="lg"
                className="gap-2 text-lg px-8 py-6"
              >
                <Settings className="h-5 w-5" />
                Configurações
              </Button>
              <Button 
                onClick={() => navigate('/admin')}
                variant="premium"
                size="lg"
                className="gap-2 text-lg px-8 py-6"
              >
                Criar Formulário
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </header>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="p-8 bg-gradient-to-br from-card to-card/80 border-border hover:shadow-[var(--shadow-luxury)] transition-all duration-300 cursor-pointer"
              onClick={() => navigate('/admin')}>
              <div className="p-4 bg-primary/10 rounded-lg w-fit mb-4">
                <Settings className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Criar Formulários</h3>
              <p className="text-muted-foreground">
                Configure perguntas personalizadas com sistema de pontuação inteligente
              </p>
            </Card>

            <Card className="p-8 bg-gradient-to-br from-card to-card/80 border-border hover:shadow-[var(--shadow-luxury)] transition-all duration-300 cursor-pointer">
              <div className="p-4 bg-accent/10 rounded-lg w-fit mb-4">
                <FileText className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-2">Compartilhar Links</h3>
              <p className="text-muted-foreground">
                Envie formulários profissionais para seus potenciais clientes
              </p>
            </Card>

            <Card className="p-8 bg-gradient-to-br from-card to-card/80 border-border hover:shadow-[var(--shadow-luxury)] transition-all duration-300 cursor-pointer"
              onClick={() => navigate('/admin/dashboard')}>
              <div className="p-4 bg-primary-glow/10 rounded-lg w-fit mb-4">
                <BarChart3 className="h-8 w-8 text-primary-glow" />
              </div>
              <h3 className="text-xl font-bold mb-2">Analisar Resultados</h3>
              <p className="text-muted-foreground">
                Visualize respostas e identifique leads qualificados automaticamente
              </p>
            </Card>
          </div>

          <Card className="p-12 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20 text-center">
            <h2 className="text-3xl font-bold mb-4">Como Funciona?</h2>
            <div className="grid md:grid-cols-3 gap-8 mt-8">
              <div>
                <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent mb-3">1</div>
                <h3 className="font-semibold mb-2">Configure</h3>
                <p className="text-sm text-muted-foreground">
                  Crie perguntas e defina pontos para cada resposta
                </p>
              </div>
              <div>
                <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent mb-3">2</div>
                <h3 className="font-semibold mb-2">Compartilhe</h3>
                <p className="text-sm text-muted-foreground">
                  Envie o link do formulário para seus clientes
                </p>
              </div>
              <div>
                <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent mb-3">3</div>
                <h3 className="font-semibold mb-2">Qualifique</h3>
                <p className="text-sm text-muted-foreground">
                  Veja quem passou e agende reuniões automaticamente
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
