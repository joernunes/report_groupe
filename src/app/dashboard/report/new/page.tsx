import { ReportForm } from "@/components/report/ReportForm";

export default async function NewReportPage() {
    return (
        <div className="flex flex-col gap-8">
            <div>
                <h1 className="font-headline text-3xl font-bold tracking-tight">
                    Criar Novo Relatório
                </h1>
                <p className="text-muted-foreground">
                    Preencha os detalhes do culto de sábado.
                </p>
            </div>
            <ReportForm />
        </div>
    )
}
