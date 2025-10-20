import { useState, useEffect } from "react";
import { supabaseQuery } from "@/lib/supabase-helpers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle2, XCircle, User, Mail, Phone, Calendar, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Submission {
  id: string;
  form_id: string;
  total_score: number;
  passed: boolean;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  created_at: string | null;
  answers: any[];
}

const Submissions = () => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      const { data, error } = await supabaseQuery.formSubmissions()
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubmissions((data || []) as any);
    } catch (error) {
      console.error('Erro ao carregar submissões:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (passed: boolean) => {
    return passed 
      ? 'bg-green-500/20 text-green-500 border-green-500/30' 
      : 'bg-destructive/20 text-destructive border-destructive/30';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <Button 
              onClick={() => navigate('/admin')} 
              variant="ghost" 
              className="gap-2 mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar ao Dashboard
            </Button>

            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                  Informações Recebidas
                </h1>
                <p className="text-muted-foreground">
                  {submissions.length} {submissions.length === 1 ? 'resposta recebida' : 'respostas recebidas'}
                </p>
              </div>
              
              <div className="flex gap-4">
                <Card className="p-4 bg-green-500/10 border-green-500/20">
                  <div className="text-2xl font-bold text-green-500">
                    {submissions.filter(s => s.passed).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Aprovados</div>
                </Card>
                <Card className="p-4 bg-destructive/10 border-destructive/20">
                  <div className="text-2xl font-bold text-destructive">
                    {submissions.filter(s => !s.passed).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Reprovados</div>
                </Card>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Carregando...</p>
            </div>
          ) : submissions.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-xl text-muted-foreground">
                Nenhuma submissão ainda. Compartilhe o formulário para começar a receber respostas!
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {submissions.map((submission) => (
                <Card 
                  key={submission.id}
                  className="p-6 bg-card border-border hover:shadow-[var(--shadow-luxury)] transition-all duration-300"
                >
                  <div className="flex items-start gap-6">
                    <div className={`p-4 rounded-full ${getStatusColor(submission.passed)} border`}>
                      {submission.passed ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : (
                        <XCircle className="h-6 w-6" />
                      )}
                    </div>

                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold">{submission.contact_name || 'Anônimo'}</h3>
                            <Badge className={getStatusColor(submission.passed)}>
                              {submission.passed ? 'Aprovado' : 'Reprovado'}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4" />
                              {submission.contact_email || 'Não informado'}
                            </div>
                            {submission.contact_phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4" />
                                {submission.contact_phone}
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              {submission.created_at ? format(new Date(submission.created_at), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR }) : 'Data não disponível'}
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-1">
                            <Award className="h-5 w-5 text-primary" />
                            <span className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                              {submission.total_score}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">pontos</p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-border">
                        <details className="cursor-pointer group">
                          <summary className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                            Ver respostas detalhadas
                          </summary>
                          <div className="mt-4 space-y-3 pl-4">
                            {submission.answers.map((answer: any, idx: number) => (
                              <div key={idx} className="p-3 bg-muted/50 rounded-lg">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-sm font-medium text-foreground flex-1">
                                    {answer.answer}
                                  </p>
                                  <Badge variant="outline" className="text-xs shrink-0">
                                    {answer.points} pts
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </details>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Submissions;
