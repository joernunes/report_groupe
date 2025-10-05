import { Button } from "@/components/ui/button";
import Link from "next/link";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { WelcomeHeader } from "@/components/dashboard/WelcomeHeader";

export default async function DashboardPage() {

  return (
    <div className="flex flex-col gap-8">
      <WelcomeHeader />
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-headline text-2xl font-bold tracking-tight">
            Visão Geral
          </h2>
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
      <DashboardClient />
    </div>
  );
}

export const revalidate = 0;
