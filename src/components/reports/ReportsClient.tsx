
"use client";

import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Trash2, Users, UserPlus } from "lucide-react";
import type { Report, Member } from "@/types";
import { generatePdf } from "@/lib/pdf";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { doc, deleteDoc, collection, query, orderBy } from 'firebase/firestore';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';

export function ReportsClient() {
  const { toast } = useToast();
  const firestore = useFirestore();

  const reportsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "relatorios_sabado"), orderBy("data", "desc"));
  }, [firestore]);
  const { data: reports, isLoading: isLoadingReports } = useCollection<Report>(reportsQuery);
  
  const membersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "membros"), orderBy("nome", "asc"));
  }, [firestore]);
  const { data: members, isLoading: isLoadingMembers } = useCollection<Member>(membersQuery);

  const handleDelete = async (reportId: string) => {
    if (!firestore) return;
    try {
        await deleteDoc(doc(firestore, "relatorios_sabado", reportId));
        toast({
            title: "Relatório removido!",
            description: "O relatório foi excluído com sucesso."
        })
    } catch (error) {
        toast({
            title: "Erro",
            description: "Não foi possível remover o relatório.",
            variant: "destructive"
        })
    }
  };
  
  if (isLoadingReports || isLoadingMembers) {
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-56" />
            <Skeleton className="h-56" />
            <Skeleton className="h-56" />
        </div>
    )
  }

  if (!reports || reports.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center rounded-md border-2 border-dashed p-12 text-center">
            <h3 className="text-xl font-semibold">Nenhum relatório encontrado</h3>
            <p className="text-muted-foreground">Comece criando um novo relatório de sábado.</p>
        </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {reports.map((report) => (
        <Card key={report.id} className="flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline">
              Relatório de {report.data.toDate().toLocaleDateString("pt-BR")}
            </CardTitle>
            <CardDescription>
              Gerado em {report.createdAt.toDate().toLocaleString("pt-BR")}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-2">
            <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>{report.qtdPessoas} pessoas presentes</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
                <UserPlus className="h-4 w-4 text-muted-foreground" />
                <span>{report.qtdVisitantes} visitantes</span>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => generatePdf(report, members || [])}>
              <Download className="mr-2 h-4 w-4" />
              Baixar
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. Isso removerá permanentemente o relatório.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleDelete(report.id!)}>
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
