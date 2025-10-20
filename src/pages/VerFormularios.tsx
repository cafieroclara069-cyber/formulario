import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useEffect, useState } from "react";
import { supabaseQuery } from "@/lib/supabase-helpers";
import { ExternalLink, Copy, Check, FileText, Calendar, BarChart, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Form {
  id: string;
  title: string;
  description: string;
  created_at: string;
  questions: any[];
  passing_score: number;
  score_tiers?: any[];
}

export default function VerFormularios() {
  const navigate = useNavigate();
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [formToDelete, setFormToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    try {
      const { data, error } = await supabaseQuery.forms()
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setForms((data || []) as any);
    } catch (error) {
      console.error('Erro ao carregar formulários:', error);
      toast.error('Erro ao carregar formulários');
    } finally {
      setLoading(false);
    }
  };

  const copyFormLink = (formId: string) => {
    const link = `${window.location.origin}/form/${formId}`;
    navigator.clipboard.writeText(link);
    setCopiedId(formId);
    toast.success('Link copiado!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openForm = (formId: string) => {
    window.open(`/form/${formId}`, '_blank');
  };

  const handleDeleteClick = (formId: string) => {
    setFormToDelete(formId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!formToDelete) return;

    try {
      const { error } = await supabaseQuery.forms()
        .delete()
        .eq('id', formToDelete);

      if (error) throw error;

      toast.success('Formulário excluído com sucesso!');
      loadForms(); // Recarregar lista
    } catch (error) {
      console.error('Erro ao excluir formulário:', error);
      toast.error('Erro ao excluir formulário');
    } finally {
      setDeleteDialogOpen(false);
      setFormToDelete(null);
    }
  };

  const handleEdit = (formId: string) => {
    navigate(`/admin/editar/${formId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                Formulários Criados
              </h1>
              <p className="text-muted-foreground">
                Gerencie e compartilhe seus formulários de qualificação
              </p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => navigate('/admin')} variant="default" className="gap-2">
                <FileText className="h-4 w-4" />
                Criar Novo
              </Button>
              <Button onClick={() => navigate('/admin/dashboard')} variant="outline" className="gap-2">
                <BarChart className="h-4 w-4" />
                Ver Dashboard
              </Button>
            </div>
          </div>

          {loading ? (
            <Card>
              <CardContent className="p-12 text-center">
                <p className="text-muted-foreground">Carregando formulários...</p>
              </CardContent>
            </Card>
          ) : forms.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-12 text-center space-y-4">
                <FileText className="h-16 w-16 mx-auto text-muted-foreground opacity-50" />
                <div>
                  <h3 className="text-xl font-semibold mb-2">Nenhum formulário criado</h3>
                  <p className="text-muted-foreground mb-4">
                    Crie seu primeiro formulário de qualificação para começar!
                  </p>
                  <Button onClick={() => navigate('/admin')}>
                    Criar Primeiro Formulário
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {forms.map((form) => (
                <Card 
                  key={form.id}
                  className="hover:shadow-[var(--shadow-luxury)] transition-all duration-300 border-border"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle className="text-2xl mb-2">{form.title}</CardTitle>
                        <CardDescription className="text-base">{form.description}</CardDescription>
                      </div>
                      <Badge variant="outline" className="shrink-0">
                        <Calendar className="h-3 w-3 mr-1" />
                        {format(new Date(form.created_at), "dd/MM/yyyy", { locale: ptBR })}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-sm text-muted-foreground mb-1">Perguntas</div>
                        <div className="text-2xl font-bold text-primary">
                          {form.questions?.length || 0}
                        </div>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-sm text-muted-foreground mb-1">
                          {form.score_tiers && form.score_tiers.length > 0 ? 'Níveis' : 'Pontuação Min.'}
                        </div>
                        <div className="text-2xl font-bold text-primary">
                          {form.score_tiers && form.score_tiers.length > 0 
                            ? form.score_tiers.length 
                            : form.passing_score}
                        </div>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="text-sm text-muted-foreground mb-1">Sistema</div>
                        <div className="text-sm font-medium text-foreground">
                          {form.score_tiers && form.score_tiers.length > 0 
                            ? 'Qualificação Multi-Nível' 
                            : 'Pontuação Simples'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg border border-border">
                      <code className="flex-1 text-xs px-2 py-1 bg-background rounded overflow-x-auto">
                        {window.location.origin}/form/{form.id}
                      </code>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <Button
                        onClick={() => copyFormLink(form.id)}
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        {copiedId === form.id ? (
                          <>
                            <Check className="h-4 w-4" />
                            Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            Copiar
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => openForm(form.id)}
                        variant="default"
                        size="sm"
                        className="gap-2"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Abrir
                      </Button>
                      <Button
                        onClick={() => handleEdit(form.id)}
                        variant="outline"
                        size="sm"
                        className="gap-2"
                      >
                        <Edit className="h-4 w-4" />
                        Editar
                      </Button>
                      <Button
                        onClick={() => handleDeleteClick(form.id)}
                        variant="outline"
                        size="sm"
                        className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                        Excluir
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O formulário e todas as suas submissões serão excluídos permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
