import { supabase as defaultSupabase } from "@/integrations/supabase/client";
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;
let cachedConfig: string | null = null;

// Função para obter o cliente Supabase correto
const getSupabaseClient = () => {
  // Tentar obter configuração do localStorage
  const storedConfig = localStorage.getItem('supabase_user_config');
  
  // Se a configuração mudou, invalida o cache
  if (storedConfig !== cachedConfig) {
    cachedClient = null;
    cachedConfig = storedConfig;
  }
  
  // Se já tem um cliente em cache, retorna
  if (cachedClient) {
    return cachedClient;
  }
  
  if (storedConfig) {
    try {
      const config = JSON.parse(storedConfig);
      if (config.url && config.anonKey) {
        console.log('🔧 Usando Supabase configurado pelo usuário:', config.url);
        cachedClient = createClient(config.url, config.anonKey, {
          auth: {
            storage: localStorage,
            persistSession: true,
            autoRefreshToken: true,
          }
        });
        return cachedClient;
      }
    } catch (e) {
      console.error('Erro ao carregar configuração do Supabase:', e);
    }
  }
  
  console.log('🔧 Usando Supabase padrão do Lovable Cloud');
  cachedClient = defaultSupabase;
  return cachedClient;
};

// Função para testar a conexão
export const testSupabaseConnection = async (url: string, anonKey: string) => {
  try {
    const testClient = createClient(url, anonKey);
    // Tenta fazer uma query simples para testar a conexão
    const { error } = await testClient.from('forms').select('id').limit(1);
    
    if (error) {
      // Se a tabela não existir, não é necessariamente um erro de conexão
      if (error.message.includes('relation') || error.message.includes('does not exist')) {
        return { success: true, message: 'Conexão estabelecida! (Tabelas ainda não criadas)' };
      }
      throw error;
    }
    
    return { success: true, message: 'Conexão estabelecida com sucesso!' };
  } catch (error: any) {
    return { success: false, message: error.message || 'Erro ao conectar' };
  }
};

// Helper para contornar os problemas de tipagem do Supabase quando types.ts está vazio
export const supabaseQuery = {
  // @ts-ignore
  forms: () => getSupabaseClient().from('forms' as any),
  // @ts-ignore
  formTemplates: () => getSupabaseClient().from('form_templates' as any),
  // @ts-ignore
  formSubmissions: () => getSupabaseClient().from('form_submissions' as any),
};
