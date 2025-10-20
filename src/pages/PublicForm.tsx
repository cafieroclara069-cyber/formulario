import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FormConfig, FormAnswer, FormSubmission, ScoreTier } from "@/types/form";
import { supabaseQuery } from "@/lib/supabase-helpers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Send, CheckCircle2, XCircle, Loader2, Award } from "lucide-react";
import { toast } from "sonner";

const PublicForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [config, setConfig] = useState<FormConfig | null>(null);
  const [answers, setAnswers] = useState<Record<string, FormAnswer>>({});
  const [result, setResult] = useState<FormSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Campos de contato
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  useEffect(() => {
    loadForm();
  }, [id]);

  const loadForm = async () => {
    if (!id) return;
    
    try {
      // @ts-ignore
      const { data, error } = await supabaseQuery.forms()
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        const formData = data as any;
        setConfig({
          title: formData.title,
          description: formData.description || '',
          questions: formData.questions as any,
          passingScore: formData.passing_score,
          scoreTiers: formData.score_tiers as ScoreTier[] || [],
          designConfig: formData.design_config as any
        });
      } else {
        toast.error('Formulário não encontrado');
      }
    } catch (error) {
      console.error('Erro ao carregar formulário:', error);
      toast.error('Erro ao carregar formulário');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId: string, answer: string, points: number) => {
    setAnswers({
      ...answers,
      [questionId]: { questionId, answer, points }
    });
  };

  const handleSubmit = async () => {
    if (!config || !id) return;
    
    if (!contactName || !contactEmail) {
      toast.error('Por favor, preencha seu nome e email');
      return;
    }

    setSubmitting(true);

    try {
      const answerArray = Object.values(answers);
      const totalScore = answerArray.reduce((sum, ans) => sum + ans.points, 0);
      
      let passed = totalScore >= config.passingScore;
      
      // Se tiver tiers configurados, usar eles ao invés do passing score simples
      if (config.scoreTiers && config.scoreTiers.length > 0) {
        const tier = config.scoreTiers.find(
          t => totalScore >= t.minScore && totalScore <= t.maxScore
        );
        passed = tier?.qualifies || false;
      }

      // @ts-ignore
      const { error } = await supabaseQuery.formSubmissions()
        // @ts-ignore
        .insert([{
          form_id: id,
          answers: answerArray as any,
          total_score: totalScore,
          passed,
          contact_name: contactName,
          contact_email: contactEmail,
          contact_phone: contactPhone || null
        }]);

      if (error) throw error;

      setResult({
        answers: answerArray,
        totalScore,
        passed
      });

      toast.success('Formulário enviado com sucesso!');
    } catch (error) {
      console.error('Erro ao enviar:', error);
      toast.error('Erro ao enviar formulário');
    } finally {
      setSubmitting(false);
    }
  };

  const getCurrentTier = (score: number): ScoreTier | undefined => {
    return config?.scoreTiers?.find(
      tier => score >= tier.minScore && score <= tier.maxScore
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Formulário não encontrado</h2>
          <p className="text-muted-foreground">Este formulário não existe ou foi removido.</p>
        </Card>
      </div>
    );
  }

  if (result) {
    const currentTier = getCurrentTier(result.totalScore);
    const useTiers = config.scoreTiers && config.scoreTiers.length > 0;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <Card className="p-8 bg-gradient-to-br from-card to-card/80 border-border shadow-[var(--shadow-luxury)]">
              <div className="text-center space-y-6">
                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${
                  result.passed 
                    ? 'bg-green-500/20 text-green-500' 
                    : 'bg-destructive/20 text-destructive'
                }`}>
                  {result.passed ? (
                    <CheckCircle2 className="h-10 w-10" />
                  ) : (
                    <XCircle className="h-10 w-10" />
                  )}
                </div>

                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    {result.passed ? 'Parabéns!' : 'Não foi desta vez'}
                  </h2>
                  <p className="text-muted-foreground text-lg">
                    {result.passed 
                      ? 'Você está qualificado para uma reunião com nosso time!' 
                      : 'Infelizmente você não atingiu a pontuação necessária.'}
                  </p>
                </div>

                {useTiers && currentTier ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-3 p-4 bg-primary/10 border border-primary/20 rounded-lg">
                      <Award className="h-6 w-6 text-primary" />
                      <div className="text-left">
                        <div className="font-bold text-lg text-primary">
                          {currentTier.label}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {currentTier.description}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-8 py-6 border-y border-border">
                      <div className="text-center">
                        <div className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                          {result.totalScore}
                        </div>
                        <div className="text-sm text-muted-foreground">Sua Pontuação</div>
                      </div>
                      <div className="text-2xl text-muted-foreground">/</div>
                      <div className="text-center">
                        <div className="text-4xl font-bold text-foreground">
                          {currentTier.maxScore}
                        </div>
                        <div className="text-sm text-muted-foreground">Máximo desta faixa</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-8 py-6 border-y border-border">
                    <div className="text-center">
                      <div className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                        {result.totalScore}
                      </div>
                      <div className="text-sm text-muted-foreground">Sua Pontuação</div>
                    </div>
                    <div className="text-2xl text-muted-foreground">/</div>
                    <div className="text-center">
                      <div className="text-4xl font-bold text-foreground">
                        {config.passingScore}
                      </div>
                      <div className="text-sm text-muted-foreground">Necessário</div>
                    </div>
                  </div>
                )}

                {result.passed && (
                  <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
                    <p className="text-sm text-foreground">
                      Em breve, nossa equipe entrará em contato através do email <strong>{contactEmail}</strong> para agendar sua reunião.
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const design = config.designConfig || {
    colors: {
      primary: "hsl(221, 83%, 53%)",
      secondary: "hsl(210, 40%, 96%)",
      background: "hsl(0, 0%, 100%)",
      text: "hsl(222, 47%, 11%)"
    },
    typography: {
      fontFamily: "Inter",
      titleSize: "3xl",
      textSize: "base"
    },
    spacing: "comfortable"
  };

  const titleSizeClasses = {
    xs: "text-xs", sm: "text-sm", base: "text-base", lg: "text-lg",
    xl: "text-xl", "2xl": "text-2xl", "3xl": "text-3xl", "4xl": "text-4xl"
  };

  const textSizeClasses = {
    xs: "text-xs", sm: "text-sm", base: "text-base", lg: "text-lg",
    xl: "text-xl", "2xl": "text-2xl", "3xl": "text-3xl", "4xl": "text-4xl"
  };

  const spacingClasses = {
    compact: "space-y-4",
    comfortable: "space-y-6",
    spacious: "space-y-8"
  };

  return (
    <div 
      className="min-h-screen py-12"
      style={{ 
        backgroundColor: design.colors.background,
        fontFamily: design.typography.fontFamily 
      }}
    >
      <div className="container mx-auto px-4">
        <div className={`max-w-2xl mx-auto ${spacingClasses[design.spacing]}`}>
          <Card 
            className="p-8 shadow-[var(--shadow-luxury)]"
            style={{
              backgroundColor: design.colors.background,
              borderColor: design.colors.primary
            }}
          >
            {design.logo && (
              <div className="mb-8">
                <img src={design.logo} alt="Logo" className="h-16 object-contain" />
              </div>
            )}
            
            <div className="space-y-2 mb-8">
              <h1 
                className={`${titleSizeClasses[design.typography.titleSize as keyof typeof titleSizeClasses]} font-bold`}
                style={{ color: design.colors.primary }}
              >
                {config.title}
              </h1>
              <p 
                className={textSizeClasses[design.typography.textSize as keyof typeof textSizeClasses]}
                style={{ color: design.colors.text, opacity: 0.8 }}
              >
                {config.description}
              </p>
            </div>

            <div className="space-y-6 mb-8">
              <div 
                className="p-4 rounded-lg space-y-4"
                style={{
                  backgroundColor: design.colors.secondary,
                  borderColor: design.colors.primary + '40',
                  borderWidth: '1px'
                }}
              >
                <h3 className="font-semibold" style={{ color: design.colors.text }}>Informações de Contato</h3>
                <Input
                  placeholder="Seu nome completo"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  style={{
                    backgroundColor: design.colors.background,
                    borderColor: design.colors.primary + '30',
                    color: design.colors.text
                  }}
                  required
                />
                <Input
                  type="email"
                  placeholder="Seu email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  style={{
                    backgroundColor: design.colors.background,
                    borderColor: design.colors.primary + '30',
                    color: design.colors.text
                  }}
                  required
                />
                <Input
                  type="tel"
                  placeholder="Seu telefone (opcional)"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  style={{
                    backgroundColor: design.colors.background,
                    borderColor: design.colors.primary + '30',
                    color: design.colors.text
                  }}
                />
              </div>
            </div>

            <div className={`${spacingClasses[design.spacing]} mb-8`}>
              {config.questions.map((question, index) => (
                <div key={question.id} className="space-y-4">
                  <div className="flex items-start gap-3">
                    <span 
                      className="font-semibold px-3 py-1 rounded-full text-sm shrink-0"
                      style={{
                        backgroundColor: design.colors.primary + '20',
                        color: design.colors.primary
                      }}
                    >
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <h3 
                        className={`font-medium ${textSizeClasses[design.typography.textSize as keyof typeof textSizeClasses]} mb-4`}
                        style={{ color: design.colors.text }}
                      >
                        {question.text}
                      </h3>

                      {question.type === 'multiple-choice' && question.options && (
                        <RadioGroup
                          onValueChange={(value) => {
                            const option = question.options?.find(o => o.id === value);
                            if (option) {
                              handleAnswer(question.id, option.text, option.points);
                            }
                          }}
                          className="space-y-3"
                        >
                          {question.options.map((option) => (
                            <div
                              key={option.id}
                              className="flex items-center space-x-3 p-4 rounded-lg border transition-colors cursor-pointer"
                              style={{
                                backgroundColor: design.colors.secondary,
                                borderColor: design.colors.primary + '30'
                              }}
                            >
                              <RadioGroupItem value={option.id} id={option.id} />
                              <Label 
                                htmlFor={option.id} 
                                className="flex-1 cursor-pointer font-normal"
                                style={{ color: design.colors.text }}
                              >
                                {option.text}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      )}

                      {question.type === 'text' && (
                        <Textarea
                          onChange={(e) => handleAnswer(question.id, e.target.value, question.points || 0)}
                          placeholder="Digite sua resposta..."
                          className="resize-none"
                          style={{
                            backgroundColor: design.colors.secondary,
                            borderColor: design.colors.primary + '30',
                            color: design.colors.text
                          }}
                          rows={4}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button
              onClick={handleSubmit}
              className="w-full gap-2 py-6 text-base"
              style={{
                backgroundColor: design.colors.primary,
                color: design.colors.background
              }}
              disabled={Object.keys(answers).length !== config.questions.length || submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  Enviar Respostas
                </>
              )}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PublicForm;
