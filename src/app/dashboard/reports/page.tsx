import { ReportsClient } from "@/components/reports/ReportsClient";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { initializeFirebase } from "@/firebase";
import type { Report, Member } from "@/types";

async function getReports(): Promise<Report[]> {
  const { firestore } = initializeFirebase();
  const reportsCol = collection(firestore, "reports");
  const q = query(reportsCol, orderBy("data", "desc"));
  const reportSnapshot = await getDocs(q);
  return reportSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Report));
}

async function getMembers(): Promise<Member[]> {
    const { firestore } = initializeFirebase();
    const membersCol = collection(firestore, "membros");
    const q = query(membersCol, orderBy("nome", "asc"));
    const memberSnapshot = await getDocs(q);
    return memberSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Member));
}

export default async function ReportsPage() {
  const initialReports = await getReports();
  const members = await getMembers();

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
      <ReportsClient initialData={initialReports} members={members} />
    </div>
  );
}

export const revalidate = 0;
