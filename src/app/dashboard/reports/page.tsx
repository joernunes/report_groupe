import { ReportsClient } from "@/components/reports/ReportsClient";

export default async function ReportsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Histórico de Relatórios
        </h1>
        <p className="text-muted-foreground">
          Visualize e baixe os relatórios passados.
        </p>
      </div>
      <ReportsClient />
    </div>
  );
}

export const revalidate = 0;
