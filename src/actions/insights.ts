
"use server";

import { generateInsights } from "@/ai/flows/generate-insights-from-report-data";
import { initializeFirebase } from "@/firebase";
import type { Report } from "@/types";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

export async function generateInsightsAction(): Promise<{
  success: boolean;
  data?: { insights: string };
  error?: string;
}> {
  try {
    const { firestore } = initializeFirebase();
    const reportsRef = collection(firestore, "relatorios_sabado");
    const q = query(reportsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return { success: false, error: "Nenhum relatório encontrado para análise." };
    }

    const reportsData: Report[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      // Simple serialization, a more robust solution would handle Timestamps better
      const report = JSON.parse(JSON.stringify(data));
      reportsData.push(report as Report);
    });

    const result = await generateInsights({
      reportData: JSON.stringify(reportsData),
    });

    return { success: true, data: { insights: result.insights } };
  } catch (error) {
    console.error("Error generating insights:", error);
    return { success: false, error: "Falha ao gerar as sugestões." };
  }
}
