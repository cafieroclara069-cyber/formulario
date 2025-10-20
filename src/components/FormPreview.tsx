import { useState, useEffect } from "react";
import { FormConfig, FormAnswer, FormSubmission, ScoreTier } from "@/types/form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Send, CheckCircle2, XCircle, Award } from "lucide-react";

interface FormPreviewProps {
  config: FormConfig;
  onBack: () => void;
  isLivePreview?: boolean;
}

export const FormPreview = ({ config, onBack, isLivePreview = false }: FormPreviewProps) => {
  const [answers, setAnswers] = useState<Record<string, FormAnswer>>({});
  const [result, setResult] = useState<FormSubmission | null>(null);

  const design = config.designConfig || {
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
    spacing: "comfortable"
  };

  const spacingClasses = {
    compact: "space-y-4",
    comfortable: "space-y-6",
    spacious: "space-y-8"
  };

  const titleSizeClasses = {
    xs: "text-xs",
    sm: "text-sm",
    base: "text-base",
    lg: "text-lg",
    xl: "text-xl",
    "2xl": "text-2xl",
    "3xl": "text-3xl",
    "4xl": "text-4xl"
  };

  const textSizeClasses = {
    xs: "text-xs",
    sm: "text-sm",
    base: "text-base",
    lg: "text-lg",
    xl: "text-xl",
    "2xl": "text-2xl",
    "3xl": "text-3xl",
    "4xl": "text-4xl"
  };

  // Load Google Fonts
  useEffect(() => {
    if (design.typography.fontFamily && design.typography.fontFamily !== "Inter") {
      const link = document.createElement('link');
      link.href = `https://fonts.googleapis.com/css2?family=${design.typography.fontFamily.replace(' ', '+')}:wght@400;500;600;700&display=swap`;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
      return () => {
        document.head.removeChild(link);
      };
    }
  }, [design.typography.fontFamily]);

  const handleAnswer = (questionId: string, answer: string, points: number) => {
    setAnswers({
      ...answers,
      [questionId]: { questionId, answer, points }
    });
  };

  const handleSubmit = () => {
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

    setResult({
      answers: answerArray,
      totalScore,
      passed
    });
  };

  const getCurrentTier = (score: number): ScoreTier | undefined => {
    return config.scoreTiers?.find(
      tier => score >= tier.minScore && score <= tier.maxScore
    );
  };

  if (result && !isLivePreview) {
    const currentTier = getCurrentTier(result.totalScore);
    const useTiers = config.scoreTiers && config.scoreTiers.length > 0;
    
    return (
      <div className="max-w-2xl mx-auto" style={{ fontFamily: design.typography.fontFamily }}>
        <Card
          className="p-8 shadow-[var(--shadow-luxury)]" 
          style={{ 
            backgroundColor: design.colors.background,
            color: design.colors.text,
            borderColor: design.colors.primary
          }}
        >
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
                  <Award className="h-6 w-6" style={{ color: design.colors.primary }} />
                  <div className="text-left">
                    <div className="font-bold text-lg" style={{ color: design.colors.primary }}>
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
                  Em breve, nossa equipe entrará em contato para agendar sua reunião.
                </p>
              </div>
            )}

            <Button onClick={onBack} variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Voltar ao Editor
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={isLivePreview ? "" : "max-w-2xl mx-auto space-y-6"} style={{ fontFamily: design.typography.fontFamily }}>
      {!isLivePreview && (
        <Button onClick={onBack} variant="ghost" className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Editor
        </Button>
      )}

      <Card
        className={`p-8 shadow-[var(--shadow-luxury)] ${spacingClasses[design.spacing]}`}
        style={{ 
          backgroundColor: design.colors.background,
          color: design.colors.text,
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

        <div className={spacingClasses[design.spacing]}>
          {config.questions.map((question, index) => (
            <div key={question.id} className="space-y-4">
              <div className="flex items-start gap-3">
                <span 
                  className="font-semibold px-3 py-1 rounded-full text-sm shrink-0"
                  style={{ 
                    backgroundColor: `${design.colors.primary}20`,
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
                            borderColor: design.colors.primary + '30',
                            color: design.colors.text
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

        {!isLivePreview && (
          <div className="mt-8 pt-8 border-t" style={{ borderColor: design.colors.primary + '30' }}>
            <Button
              onClick={handleSubmit}
              className="w-full gap-2 py-6 text-base"
              style={{
                backgroundColor: design.colors.primary,
                color: design.colors.background
              }}
              disabled={Object.keys(answers).length !== config.questions.length}
            >
              <Send className="h-5 w-5" />
              Enviar Respostas
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};
