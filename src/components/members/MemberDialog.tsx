"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { Member } from "@/types";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";

const formSchema = z.object({
  nome: z.string().min(2, { message: "O nome é obrigatório." }),
  funcao: z.string().min(2, { message: "A função é obrigatória." }),
});

interface MemberDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  member: Member | null;
  onSuccess: (member: Member, action: 'add' | 'update') => void;
}

export function MemberDialog({ isOpen, setIsOpen, member, onSuccess }: MemberDialogProps) {
  const [loading, setLoading] = useState(false);
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: "",
      funcao: "",
    },
  });

  useEffect(() => {
    if (isOpen && member) {
      form.reset({
        nome: member.nome,
        funcao: member.funcao,
      });
    } else if (isOpen && !member) {
      form.reset({
        nome: "",
        funcao: "",
      });
    }
  }, [member, form, isOpen]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!firestore) return;
    setLoading(true);
    try {
      if (member) {
        // Update
        const memberRef = doc(firestore, "membros", member.id);
        await updateDoc(memberRef, values);
        onSuccess({ ...member, ...values }, 'update');
      } else {
        // Add
        const newMemberData = { ...values, statusPresenca: true };
        const docRef = await addDoc(collection(firestore, "membros"), newMemberData);
        onSuccess({ id: docRef.id, ...newMemberData }, 'add');
      }
      setIsOpen(false);
    } catch (error) {
      console.error("Failed to save member:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{member ? "Editar Membro" : "Adicionar Membro"}</DialogTitle>
          <DialogDescription>
            {member ? "Atualize os detalhes do membro." : "Preencha os detalhes do novo membro."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="nome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome completo" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="funcao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Função</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Ancião, Diácono" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Salvando..." : "Salvar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
