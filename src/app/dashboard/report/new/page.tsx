import { ReportForm } from "@/components/report/ReportForm";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { initializeFirebase } from "@/firebase";
import type { Member } from "@/types";

async function getMembers(): Promise<Member[]> {
  const { firestore } = initializeFirebase();
  const membersCol = collection(firestore, "membros");
  const q = query(membersCol, orderBy("nome", "asc"));
  const memberSnapshot = await getDocs(q);
  return memberSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Member));
}

export default async function NewReportPage() {
    const members = await getMembers();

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
            <ReportForm members={members} />
        </div>
    )
}
