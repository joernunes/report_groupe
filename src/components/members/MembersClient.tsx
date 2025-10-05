
"use client";

import { useState } from "react";
import { PlusCircle } from "lucide-react";
import { collection, query, orderBy } from "firebase/firestore";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/members/data-table";
import { columns } from "@/components/members/columns";
import { MemberDialog } from "@/components/members/MemberDialog";
import type { Member } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { Skeleton } from "../ui/skeleton";

export function MembersClient() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const membersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "membros"), orderBy("nome", "asc"));
  }, [firestore]);
  
  const { data: members, isLoading, error } = useCollection<Member>(membersQuery);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  
  const handleAdd = () => {
    setSelectedMember(null);
    setIsDialogOpen(true);
  };
  
  const handleEdit = (member: Member) => {
    setSelectedMember(member);
    setIsDialogOpen(true);
  };

  const handleSuccess = (member: Member, action: 'add' | 'update') => {
    toast({
        title: `Membro ${action === 'add' ? 'adicionado' : 'atualizado'} com sucesso!`,
    });
    setIsDialogOpen(false);
  }
  
  const tableColumns = useMemoFirebase(() => {
    if (!firestore) return [];
    return columns({ onEdit: handleEdit, firestore });
  }, [firestore]);


  if(isLoading) {
    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Skeleton className="h-10 w-44" />
            </div>
            <Skeleton className="h-96" />
        </div>
    )
  }

  if (error) {
    return <p className="text-destructive">Erro ao carregar membros. Tente novamente mais tarde.</p>
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Membro
        </Button>
      </div>
      <DataTable 
        columns={tableColumns} 
        data={members || []} 
      />
      <MemberDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        member={selectedMember}
        onSuccess={handleSuccess}
      />
    </>
  );
}
