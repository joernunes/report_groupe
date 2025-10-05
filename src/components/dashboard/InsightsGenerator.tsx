"use client";

import { useState } from "react";
import { Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { generateInsightsAction } from "@/actions/insights";

export function InsightsGenerator() {
  const [insights, setInsights] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateInsights = async () => {
    setLoading(true);
    setError(null);
    setInsights(null);
    try {
      const result = await generateInsightsAction();
      if (result.success && result.data) {
        setInsights(result.data.insights);
      } else {
        setError(result.error || "Ocorreu um erro desconhecido.");
      }
    } catch (e) {
      setError("Falha ao se comunicar com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
            <Wand2 className="h-6 w-6 text-primary" />
            <CardTitle className="font-headline text-2xl">Sugestões e Observações com IA</CardTitle>
        </div>
        <CardDescription>
          Use a inteligência artificial para analisar os dados dos relatórios e obter sugestões para melhorar o engajamento.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleGenerateInsights} disabled={loading}>
          {loading ? "Analisando dados..." : "Gerar Sugestões"}
        </Button>
        {loading && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {insights && (
          <div className="prose prose-sm max-w-none rounded-md border bg-muted/50 p-4 text-foreground">
            <p>{insights}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
