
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
import { Card } from "@/components/ui/card";

export function DashboardClient() {
  const firestore = useFirestore();

  const reportsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, "relatorios_sabado"),
      orderBy("createdAt", "desc"),
      limit(1)
    );
  }, [firestore]);

  const { data: latestReports, isLoading } = useCollection<Report>(reportsQuery);

  const stats = useMemo(() => {
    if (!latestReports || latestReports.length === 0) {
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
  }, [latestReports]);
  
  const StatLinkCard = ({ href, ...props }: React.ComponentProps<typeof StatCard> & { href: string }) => (
    <Link href={href}>
      <Card className="hover:border-primary/50 hover:shadow-md transition-all">
        <StatCard {...props} />
      </Card>
    </Link>
  );

  const renderSkeletons = () => (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </>
  )

  if (isLoading) {
    return renderSkeletons();
  }

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:border-primary/50 hover:shadow-md transition-all">
          <StatCard
            title="Total de Presentes"
            value={stats.qtdPessoas}
            icon={Users}
            description={stats.latestReportDate}
          />
        </Card>
        <Card className="hover:border-primary/50 hover:shadow-md transition-all">
          <StatCard
            title="Visitantes"
            value={stats.qtdVisitantes}
            icon={UserPlus}
            description="Novos rostos na congregação"
          />
        </Card>
        <Card className="hover:border-primary/50 hover:shadow-md transition-all">
          <StatCard
            title="Programas Realizados"
            value={stats.programCount}
            icon={Presentation}
            description="No último sábado"
          />
        </Card>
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
