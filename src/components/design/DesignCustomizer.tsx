import { DesignConfig } from "@/types/form";
import { ColorPicker } from "./ColorPicker";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface DesignCustomizerProps {
  design: DesignConfig;
  onChange: (design: DesignConfig) => void;
}

const fontFamilies = [
  "Inter",
  "Poppins",
  "Roboto",
  "Playfair Display",
  "Montserrat",
  "Open Sans",
  "Lato",
  "Raleway"
];

const textSizes = [
  { value: "xs", label: "Extra Pequeno" },
  { value: "sm", label: "Pequeno" },
  { value: "base", label: "Normal" },
  { value: "lg", label: "Grande" },
  { value: "xl", label: "Extra Grande" },
  { value: "2xl", label: "2XL" },
  { value: "3xl", label: "3XL" },
  { value: "4xl", label: "4XL" }
];

const spacingOptions = [
  { value: "compact", label: "Compacto" },
  { value: "comfortable", label: "Confortável" },
  { value: "spacious", label: "Espaçoso" }
];

export const DesignCustomizer = ({ design, onChange }: DesignCustomizerProps) => {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Erro",
        description: "Por favor, selecione uma imagem válida",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('form-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('form-images')
        .getPublicUrl(filePath);

      onChange({ ...design, logo: publicUrl });
      
      toast({
        title: "Sucesso!",
        description: "Logo enviada com sucesso"
      });
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast({
        title: "Erro",
        description: "Erro ao fazer upload da logo",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const removeLogo = () => {
    onChange({ ...design, logo: null });
  };

  return (
    <Card className="p-6 space-y-6 bg-card border-border">
      <div>
        <h3 className="text-lg font-semibold mb-4">Personalização Visual</h3>
        
        {/* Logo Upload */}
        <div className="space-y-2 mb-6">
          <Label>Logo</Label>
          {design.logo ? (
            <div className="flex items-center gap-3">
              <img src={design.logo} alt="Logo" className="h-16 object-contain" />
              <Button
                variant="ghost"
                size="icon"
                onClick={removeLogo}
                className="text-destructive hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div>
              <input
                type="file"
                id="logo-upload"
                className="hidden"
                accept="image/*"
                onChange={handleLogoUpload}
                disabled={uploading}
              />
              <Button
                variant="outline"
                onClick={() => document.getElementById('logo-upload')?.click()}
                disabled={uploading}
                className="gap-2"
              >
                <Upload className="h-4 w-4" />
                {uploading ? "Enviando..." : "Fazer Upload da Logo"}
              </Button>
            </div>
          )}
        </div>

        {/* Colors */}
        <div className="space-y-4 mb-6">
          <h4 className="font-medium">Cores</h4>
          <div className="grid grid-cols-2 gap-4">
            <ColorPicker
              label="Cor Primária"
              color={design.colors.primary}
              onChange={(color) => onChange({
                ...design,
                colors: { ...design.colors, primary: color }
              })}
            />
            <ColorPicker
              label="Cor Secundária"
              color={design.colors.secondary}
              onChange={(color) => onChange({
                ...design,
                colors: { ...design.colors, secondary: color }
              })}
            />
            <ColorPicker
              label="Cor de Fundo"
              color={design.colors.background}
              onChange={(color) => onChange({
                ...design,
                colors: { ...design.colors, background: color }
              })}
            />
            <ColorPicker
              label="Cor do Texto"
              color={design.colors.text}
              onChange={(color) => onChange({
                ...design,
                colors: { ...design.colors, text: color }
              })}
            />
          </div>
        </div>

        {/* Typography */}
        <div className="space-y-4 mb-6">
          <h4 className="font-medium">Tipografia</h4>
          <div className="space-y-3">
            <div>
              <Label>Fonte</Label>
              <Select
                value={design.typography.fontFamily}
                onValueChange={(value) => onChange({
                  ...design,
                  typography: { ...design.typography, fontFamily: value }
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fontFamilies.map(font => (
                    <SelectItem key={font} value={font}>
                      <span style={{ fontFamily: font }}>{font}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Tamanho do Título</Label>
              <Select
                value={design.typography.titleSize}
                onValueChange={(value) => onChange({
                  ...design,
                  typography: { ...design.typography, titleSize: value }
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {textSizes.map(size => (
                    <SelectItem key={size.value} value={size.value}>
                      {size.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Tamanho do Texto</Label>
              <Select
                value={design.typography.textSize}
                onValueChange={(value) => onChange({
                  ...design,
                  typography: { ...design.typography, textSize: value }
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {textSizes.map(size => (
                    <SelectItem key={size.value} value={size.value}>
                      {size.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Spacing */}
        <div className="space-y-2">
          <Label>Espaçamento</Label>
          <Select
            value={design.spacing}
            onValueChange={(value: any) => onChange({ ...design, spacing: value })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {spacingOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  );
};
