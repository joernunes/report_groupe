import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/StatCard";
import { Users, UserPlus, Presentation, FileText } from "lucide-react";
import Link from "next/link";
import { InsightsGenerator } from "@/components/dashboard/InsightsGenerator";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { initializeFirebase } from "@/firebase";
import type { Report } from "@/types";

async function getLatestReportStats() {
    try {
        const { firestore } = initializeFirebase();
        const reportsRef = collection(firestore, "reports");
        const q = query(reportsRef, orderBy("createdAt", "desc"), limit(1));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            return {
                qtdPessoas: 0,
                qtdVisitantes: 0,
                programCount: 4,
                latestReportDate: "Nenhum relatório encontrado",
            };
        }

        const latestReport = querySnapshot.docs[0].data() as Report;
        
        return {
            qtdPessoas: latestReport.qtdPessoas,
            qtdVisitantes: latestReport.qtdVisitantes,
            programCount: 4, 
            latestReportDate: `Relatório de ${latestReport.data.toDate().toLocaleDateString('pt-BR')}`
        };
    } catch (error) {
        console.error("Error fetching latest report stats: ", error);
        return {
            qtdPessoas: 'Erro',
            qtdVisitantes: 'Erro',
            programCount: 'Erro',
            latestReportDate: "Não foi possível carregar"
        };
    }
}

export default async function DashboardPage() {
  const stats = await getLatestReportStats();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            Visão geral dos relatórios da sua igreja.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild>
            <Link href="/dashboard/report/new">Criar Novo Relatório</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total de Presentes"
          value={stats.qtdPessoas}
          icon={Users}
          description={stats.latestReportDate}
        />
        <StatCard
          title="Visitantes"
          value={stats.qtdVisitantes}
          icon={UserPlus}
          description="Novos rostos na congregação"
        />
        <StatCard
          title="Programas Realizados"
          value={stats.programCount}
          icon={Presentation}
          description="No último sábado"
        />
         <StatCard
          title="Relatórios"
          value="Ver Todos"
          icon={FileText}
          description="Acesse o histórico completo"
        />
      </div>

      <InsightsGenerator />
    </div>
  );
}

export const revalidate = 60; // Revalidate every 60 seconds
