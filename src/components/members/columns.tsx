
"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, ArrowUpDown, Trash, Edit } from "lucide-react";
import { doc, updateDoc, deleteDoc, Firestore } from "firebase/firestore";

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
} from "@/components/ui/alert-dialog";

interface ColumnsProps {
    onEdit: (member: Member) => void;
    firestore: Firestore;
}

const StatusCell = ({ member, firestore }: { member: Member; firestore: Firestore }) => {
    const { toast } = useToast();
    const handleStatusChange = async (member: Member, checked: boolean) => {
        try {
            const memberRef = doc(firestore, "membros", member.id);
            await updateDoc(memberRef, { statusPresenca: checked });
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
};

const ActionsCell = ({ member, onEdit, firestore }: { member: Member; onEdit: (member: Member) => void; firestore: Firestore }) => {
    const { toast } = useToast();
    const handleDelete = async (member: Member) => {
        try {
            const memberRef = doc(firestore, "membros", member.id);
            await deleteDoc(memberRef);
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
};


export const columns = ({ onEdit, firestore }: ColumnsProps): ColumnDef<Member>[] => {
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
        return <StatusCell member={member} firestore={firestore} />;
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const member = row.original;
        return <ActionsCell member={member} onEdit={onEdit} firestore={firestore} />;
      },
    },
  ];
};
