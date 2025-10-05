import { MembersClient } from "@/components/members/MembersClient";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase-config";
import type { Member } from "@/types";

async function getMembers(): Promise<Member[]> {
  const membersCol = collection(db, "membros");
  const q = query(membersCol, orderBy("nome", "asc"));
  const memberSnapshot = await getDocs(q);
  return memberSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Member));
}

export default async function MembersPage() {
  const initialMembers = await getMembers();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          Gerenciamento de Membros
        </h1>
        <p className="text-muted-foreground">
          Adicione, edite ou remova membros da sua igreja.
        </p>
      </div>
      <MembersClient initialData={initialMembers} />
    </div>
  );
}

export const revalidate = 0;
