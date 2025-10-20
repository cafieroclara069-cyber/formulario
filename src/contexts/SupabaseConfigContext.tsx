import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface SupabaseConfig {
  url: string;
  anonKey: string;
}

interface SupabaseConfigContextType {
  config: SupabaseConfig | null;
  saveConfig: (config: SupabaseConfig) => void;
  clearConfig: () => void;
  isConfigured: boolean;
}

const SupabaseConfigContext = createContext<SupabaseConfigContextType | undefined>(undefined);

const STORAGE_KEY = 'supabase_user_config';

export const SupabaseConfigProvider = ({ children }: { children: ReactNode }) => {
  const [config, setConfig] = useState<SupabaseConfig | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setConfig(JSON.parse(stored));
      } catch (e) {
        console.error('Erro ao carregar configuração:', e);
      }
    }
  }, []);

  const saveConfig = (newConfig: SupabaseConfig) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
    setConfig(newConfig);
  };

  const clearConfig = () => {
    localStorage.removeItem(STORAGE_KEY);
    setConfig(null);
  };

  const isConfigured = !!config?.url && !!config?.anonKey;

  return (
    <SupabaseConfigContext.Provider value={{ config, saveConfig, clearConfig, isConfigured }}>
      {children}
    </SupabaseConfigContext.Provider>
  );
};

export const useSupabaseConfig = () => {
  const context = useContext(SupabaseConfigContext);
  if (context === undefined) {
    throw new Error('useSupabaseConfig deve ser usado dentro de SupabaseConfigProvider');
  }
  return context;
};
