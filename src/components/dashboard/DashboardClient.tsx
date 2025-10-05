
"use client";

import { useMemo } from "react";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { StatCard } from "@/components/dashboard/StatCard";
import { Users, UserPlus, Presentation, FileText } from "lucide-react";
import { InsightsGenerator } from "@/components/dashboard/InsightsGenerator";
import type { Report } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export function DashboardClient() {
  const firestore = useFirestore();

  const reportsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, "reports"),
      orderBy("createdAt", "desc"),
      limit(1)
    );
  }, [firestore]);

  const { data: latestReports, isLoading } = useCollection<Report>(reportsQuery);

  const stats = useMemo(() => {
    if (isLoading || !latestReports || latestReports.length === 0) {
      return {
        qtdPessoas: 0,
        qtdVisitantes: 0,
        programCount: 4,
        latestReportDate: "Nenhum relatório encontrado",
      };
    }

    const latestReport = latestReports[0];

    return {
      qtdPessoas: latestReport.qtdPessoas,
      qtdVisitantes: latestReport.qtdVisitantes,
      programCount: 4,
      latestReportDate: `Relatório de ${latestReport.data
        .toDate()
        .toLocaleDateString("pt-BR")}`,
    };
  }, [latestReports, isLoading]);
  
  const StatLinkCard = ({ href, ...props }: React.ComponentProps<typeof StatCard> & { href: string }) => (
    <Link href={href}>
      <StatCard {...props} />
    </Link>
  )

  if (isLoading) {
    return (
        <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
            </div>
            <InsightsGenerator />
        </>
    )
  }

  return (
    <>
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
        <StatLinkCard
          href="/dashboard/reports"
          title="Relatórios"
          value="Ver Todos"
          icon={FileText}
          description="Acesse o histórico completo"
        />
      </div>
      <InsightsGenerator />
    </>
  );
}
