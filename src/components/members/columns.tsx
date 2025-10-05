"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, ArrowUpDown, Trash, Edit } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import type { Member } from "@/types";
import { useToast } from "@/hooks/use-toast";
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
} from "@/components/ui/alert-dialog"
import { useFirestore } from "@/firebase";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";

interface ColumnsProps {
    onEdit: (member: Member) => void;
    onUpdate: (member: Member, action: 'update' | 'delete') => void;
}

export const columns = ({ onEdit, onUpdate }: ColumnsProps): ColumnDef<Member>[] => {
  const { toast } = useToast();
  const firestore = useFirestore();

  const handleStatusChange = async (member: Member, checked: boolean) => {
    const updatedMember = { ...member, statusPresenca: checked };
    try {
      const memberRef = doc(firestore, "membros", member.id);
      await updateDoc(memberRef, { statusPresenca: checked });
      onUpdate(updatedMember, 'update');
      toast({
        title: "Status atualizado!",
        description: `${member.nome} está agora ${checked ? 'presente' : 'ausente'}.`
      })
    } catch (e) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status.",
        variant: "destructive"
      })
    }
  };
  
  const handleDelete = async (member: Member) => {
    try {
        const memberRef = doc(firestore, "membros", member.id);
        await deleteDoc(memberRef);
        onUpdate(member, 'delete');
        toast({
            title: "Membro removido",
            description: `${member.nome} foi removido com sucesso.`
        })
    } catch(e) {
        toast({
            title: "Erro",
            description: "Não foi possível remover o membro.",
            variant: "destructive"
        })
    }
  };

  return [
    {
      accessorKey: "nome",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Nome
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      accessorKey: "funcao",
      header: "Função",
    },
    {
      accessorKey: "statusPresenca",
      header: "Presente",
      cell: ({ row }) => {
        const member = row.original;
        return (
          <div className="flex items-center space-x-2">
            <Switch
              id={`status-${member.id}`}
              checked={member.statusPresenca}
              onCheckedChange={(checked) => handleStatusChange(member, checked)}
              aria-label="Status de presença"
            />
            <Badge variant={member.statusPresenca ? "default" : "secondary"}>
              {member.statusPresenca ? "Sim" : "Não"}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const member = row.original;

        return (
        <AlertDialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Ações</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onEdit(member)}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <AlertDialogTrigger asChild>
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                    <Trash className="mr-2 h-4 w-4" />
                    Remover
                </DropdownMenuItem>
              </AlertDialogTrigger>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                <AlertDialogDescription>
                  Essa ação não pode ser desfeita. Isso removerá permanentemente o membro
                  e seus dados dos nossos servidores.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleDelete(member)}>Continuar</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        );
      },
    },
  ];
};
