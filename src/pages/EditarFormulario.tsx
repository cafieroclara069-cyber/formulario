import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FormBuilderWithDesign } from "@/components/FormBuilderWithDesign";
import { FormPreview } from "@/components/FormPreview";
import { FormConfig, Question, DesignConfig, ScoreTier } from "@/types/form";
import { supabaseQuery } from "@/lib/supabase-helpers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, FileText, BarChart3, ArrowLeft, Loader2 } from "lucide-react";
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

const EditarFormulario = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [passingScore, setPassingScore] = useState(20);
  const [scoreTiers, setScoreTiers] = useState<ScoreTier[]>([]);
  const [designConfig, setDesignConfig] = useState<DesignConfig>(defaultDesign);

  useEffect(() => {
    loadForm();
  }, [id]);

  const loadForm = async () => {
    if (!id) return;
    
    try {
      // @ts-ignore
      const { data, error } = await supabaseQuery.forms()
        // @ts-ignore
        .select('*')
        // @ts-ignore
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        const formData = data as any;
        setTitle(formData.title);
        setDescription(formData.description || '');
        setQuestions(formData.questions as Question[]);
        setPassingScore(formData.passing_score);
        setScoreTiers(formData.score_tiers || []);
        setDesignConfig(formData.design_config as DesignConfig);
      } else {
        toast.error('Formulário não encontrado');
        navigate('/admin/formularios');
      }
    } catch (error) {
      console.error('Erro ao carregar formulário:', error);
      toast.error('Erro ao carregar formulário');
      navigate('/admin/formularios');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateForm = async () => {
    if (!id) return;
    
    setIsSaving(true);
    try {
      const formData: any = {
        title,
        description,
        questions: questions as any,
        passing_score: passingScore,
        design_config: designConfig as any
      };

      if (scoreTiers.length > 0) {
        formData.score_tiers = scoreTiers as any;
      } else {
        formData.score_tiers = null;
      }

      // @ts-ignore
      const { error } = await supabaseQuery.forms()
        // @ts-ignore
        .update(formData)
        // @ts-ignore
        .eq('id', id);

      if (error) throw error;

      toast.success('Formulário atualizado com sucesso!');
      navigate('/admin/formularios');
    } catch (error) {
      console.error('Erro ao atualizar:', error);
      toast.error('Erro ao atualizar formulário');
    } finally {
      setIsSaving(false);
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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button onClick={() => navigate('/admin/formularios')} variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
          </div>
          
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Editar Formulário</span>
          </div>
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
            Editar Formulário
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
            Faça as alterações necessárias no seu formulário
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              onClick={handleUpdateForm}
              disabled={isSaving}
              variant="premium"
              className="gap-2"
            >
              {isSaving ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </div>
        </header>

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

export default EditarFormulario;
