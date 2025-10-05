"use client";

import { useState } from "react";
import { PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/members/data-table";
import { columns } from "@/components/members/columns";
import { MemberDialog } from "@/components/members/MemberDialog";
import type { Member } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface MembersClientProps {
  initialData: Member[];
}

export function MembersClient({ initialData }: MembersClientProps) {
  const [members, setMembers] = useState<Member[]>(initialData);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const { toast } = useToast();

  const refreshMembers = (updatedMember: Member, action: 'add' | 'update' | 'delete') => {
    if (action === 'add') {
      setMembers(prev => [...prev, updatedMember].sort((a,b) => a.nome.localeCompare(b.nome)));
    } else if (action === 'update') {
      setMembers(prev => prev.map(m => m.id === updatedMember.id ? updatedMember : m).sort((a,b) => a.nome.localeCompare(b.nome)));
    } else if (action === 'delete') {
      setMembers(prev => prev.filter(m => m.id !== updatedMember.id));
    }
  };
  
  const handleAdd = () => {
    setSelectedMember(null);
    setIsDialogOpen(true);
  };
  
  const handleEdit = (member: Member) => {
    setSelectedMember(member);
    setIsDialogOpen(true);
  };

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Membro
        </Button>
      </div>
      <DataTable 
        columns={columns({ onEdit: handleEdit, onUpdate: (m) => refreshMembers(m, 'update') })} 
        data={members} 
      />
      <MemberDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        member={selectedMember}
        onSuccess={(member, action) => {
            refreshMembers(member, action);
            toast({
                title: `Membro ${action === 'add' ? 'adicionado' : 'atualizado'} com sucesso!`,
            });
        }}
      />
    </>
  );
}
