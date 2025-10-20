import { useState, useEffect } from "react";
import { FormBuilderWithDesign } from "@/components/FormBuilderWithDesign";
import { FormPreview } from "@/components/FormPreview";
import { FormConfig, Question, DesignConfig, ScoreTier } from "@/types/form";
import { supabaseQuery } from "@/lib/supabase-helpers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, FileText, BarChart3, Copy, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const defaultDesign: DesignConfig = {
  colors: {
    primary: "hsl(221, 83%, 53%)",
    secondary: "hsl(210, 40%, 96%)",
    background: "hsl(0, 0%, 100%)",
    text: "hsl(222, 47%, 11%)"
  },
  typography: {
    fontFamily: "Inter",
    titleSize: "2xl",
    textSize: "base"
  },
  logo: null,
  spacing: "comfortable"
};

const Admin = () => {
  const [savedFormId, setSavedFormId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [title, setTitle] = useState("Formulário de Qualificação");
  const [description, setDescription] = useState("Responda as perguntas abaixo para verificar se você está qualificado para uma reunião com nosso time.");
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      text: 'Qual é o faturamento anual da sua empresa?',
      type: 'multiple-choice',
      options: [
        { id: '1-1', text: 'Menos de R$ 100.000', points: 0 },
        { id: '1-2', text: 'R$ 100.000 - R$ 500.000', points: 5 },
        { id: '1-3', text: 'R$ 500.000 - R$ 1.000.000', points: 10 },
        { id: '1-4', text: 'Acima de R$ 1.000.000', points: 15 }
      ]
    }
  ]);
  const [passingScore, setPassingScore] = useState(20);
  const [scoreTiers, setScoreTiers] = useState<ScoreTier[]>([]);
  const [designConfig, setDesignConfig] = useState<DesignConfig>(defaultDesign);
  const navigate = useNavigate();

  useEffect(() => {
    loadLatestForm();
  }, []);

  const loadLatestForm = async () => {
    // @ts-ignore
    const { data } = await supabaseQuery.forms()
      .select('id')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    
    if (data) {
      setSavedFormId((data as any).id);
    }
  };

  const handleSaveForm = async () => {
    console.log('🔍 Iniciando salvamento do formulário...');
    setIsSaving(true);
    try {
      const formData: any = {
        title,
        description,
        questions: questions as any,
        passing_score: passingScore,
        design_config: designConfig as any
      };

      // Adicionar score tiers se estiverem configurados
      if (scoreTiers.length > 0) {
        formData.score_tiers = scoreTiers as any;
      }

      console.log('📝 Dados do formulário:', formData);

      // @ts-ignore
      const { data, error } = await supabaseQuery.forms()
        // @ts-ignore
        .insert([formData])
        .select()
        .single();

      console.log('📊 Resultado do salvamento:', { data, error });

      if (error) {
        console.error('❌ Erro ao salvar:', error);
        throw error;
      }

      console.log('✅ Formulário salvo com sucesso! ID:', (data as any)?.id);
      toast.success('Formulário salvo com sucesso!');
      
      console.log('🔄 Redirecionando para /admin/formularios...');
      // Redirecionar para Ver Formulários
      navigate('/admin/formularios');
    } catch (error) {
      console.error('💥 Erro capturado:', error);
      toast.error('Erro ao salvar formulário');
    } finally {
      setIsSaving(false);
      console.log('🏁 Processo de salvamento finalizado');
    }
  };
  
  const handleSaveAsTemplate = async () => {
    console.log('🧩 Salvando também como formulário após criar template...');
    try {
      const formData: any = {
        title,
        description,
        questions: questions as any,
        passing_score: passingScore,
        design_config: designConfig as any,
      };
      if (scoreTiers.length > 0) formData.score_tiers = scoreTiers as any;

      // @ts-ignore
      const { data, error } = await supabaseQuery.forms()
        // @ts-ignore
        .insert([formData])
        .select()
        .single();

      console.log('📄 Form criado a partir do template:', { data, error });
      if (error) throw error;

      toast.success('Template salvo e formulário criado!');
      navigate('/admin/formularios');
    } catch (err) {
      console.error('Erro ao criar formulário após salvar template:', err);
      toast.error('Template salvo, mas houve erro ao criar o formulário');
    }
  };

  const livePreviewConfig: FormConfig = {
    title,
    description,
    questions,
    passingScore,
    scoreTiers,
    designConfig
  };

  const copyFormLink = () => {
    if (savedFormId) {
      const link = `${window.location.origin}/form/${savedFormId}`;
      navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success('Link copiado!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Dashboard Administrativo</span>
          </div>
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
            Gerenciar Formulários
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
            Crie e personalize formulários de qualificação com sistema de pontuação
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              onClick={handleSaveForm}
              disabled={isSaving}
              variant="premium"
              className="gap-2"
            >
              {isSaving ? 'Salvando...' : 'Salvar Formulário'}
            </Button>
            {savedFormId && (
              <>
                <Button
                  onClick={copyFormLink}
                  variant="accent"
                  className="gap-2"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Link Copiado!' : 'Copiar Link'}
                </Button>
              </>
            )}
            <Button
              onClick={() => navigate('/admin/dashboard')}
              variant="outline"
              className="gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Ver Dashboard
            </Button>
          </div>
        </header>

        {savedFormId && (
          <Card className="p-6 mb-6 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20 max-w-5xl mx-auto">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/20 rounded-lg">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-1">Formulário Ativo</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Compartilhe o link abaixo com seus clientes
                </p>
                <div className="flex gap-2 items-center">
                  <code className="flex-1 px-4 py-2 bg-background/50 rounded text-sm border border-border">
                    {window.location.origin}/form/{savedFormId}
                  </code>
                </div>
              </div>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <FormBuilderWithDesign
              title={title}
              description={description}
              questions={questions}
              passingScore={passingScore}
              scoreTiers={scoreTiers}
              designConfig={designConfig}
              onTitleChange={setTitle}
              onDescriptionChange={setDescription}
              onQuestionsChange={setQuestions}
              onPassingScoreChange={setPassingScore}
              onScoreTiersChange={setScoreTiers}
              onDesignChange={setDesignConfig}
              onSaveAsTemplate={handleSaveAsTemplate}
            />
          </div>
          
          <div className="lg:sticky lg:top-8 lg:self-start">
            <div className="mb-4">
              <h2 className="text-xl font-semibold text-foreground">Preview ao Vivo</h2>
              <p className="text-sm text-muted-foreground">Veja como seu formulário está ficando</p>
            </div>
            <div className="border-2 border-primary/20 rounded-lg p-4 bg-background/50 max-h-[calc(100vh-12rem)] overflow-y-auto">
              <FormPreview config={livePreviewConfig} onBack={() => {}} isLivePreview />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
