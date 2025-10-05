
"use client";

import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import {
  collection,
  Timestamp,
  writeBatch,
  doc,
  query,
  orderBy
} from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PlusCircle, Trash2 } from "lucide-react";
import type { Member, Report } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { generatePdf } from "@/lib/pdf";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { Skeleton } from "../ui/skeleton";

const rappelSchema = z.object({
  rappelNome: z.string().min(1, "O nome do lembrete é obrigatório."),
  rappelDescricao: z.string().min(1, "A descrição é obrigatória."),
});

const reportFormSchema = z.object({
  qtdPessoas: z.coerce.number().min(0, "A quantidade deve ser positiva."),
  qtdVisitantes: z.coerce.number().min(0, "A quantidade deve ser positiva."),
  nomesVisitantes: z.string().optional(),
  santeResponsavel: z.string().min(1, "Selecione um responsável."),
  histoireResponsavel: z.string().min(1, "Selecione um responsável."),
  ecoleDuSabbatResponsavel: z.string().min(1, "Selecione um responsável."),
  predicationResponsavel: z.string().min(1, "Selecione um responsável."),
  chanson: z.string().min(1, "O nome da canção é obrigatório."),
  etudeTheme: z.string().min(1, "O tema do estudo é obrigatório."),
  etudeDescricao: z.string().optional(),
  notaGeral: z.string().optional(),
  ausentes: z.array(z.string()).optional(),
  rappels: z.array(rappelSchema).optional(),
});

type ReportFormValues = z.infer<typeof reportFormSchema>;

export function ReportForm() {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  const membersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "membros"), orderBy("nome", "asc"));
  }, [firestore]);
  
  const { data: members, isLoading: isLoadingMembers } = useCollection<Member>(membersQuery);

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      qtdPessoas: 0,
      qtdVisitantes: 0,
      nomesVisitantes: "",
      santeResponsavel: "",
      histoireResponsavel: "",
      ecoleDuSabbatResponsavel: "",
      predicationResponsavel: "",
      chanson: "",
      etudeTheme: "",
      etudeDescricao: "",
      notaGeral: "",
      ausentes: [],
      rappels: [{ rappelNome: "", rappelDescricao: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "rappels",
  });

  const onSubmit = async (data: ReportFormValues) => {
    if (!members || !firestore) return;
    try {
      const now = Timestamp.now();
      const newReportData: Omit<Report, "id"> = {
        ...data,
        data: now,
        createdAt: now,
      };

      const batch = writeBatch(firestore);
      const reportRef = doc(collection(firestore, "relatorios_sabado"));
      batch.set(reportRef, newReportData);

      if (data.ausentes && data.ausentes.length > 0) {
        data.ausentes.forEach((memberId) => {
          const memberRef = doc(firestore, "membros", memberId);
          batch.update(memberRef, { statusPresenca: false });
        });
      }
      
      const presentMembers = members.filter(m => !data.ausentes?.includes(m.id) && !m.statusPresenca);
      presentMembers.forEach(member => {
        const memberRef = doc(firestore, 'membros', member.id);
        batch.update(memberRef, { statusPresenca: true });
      });

      await batch.commit();

      const finalReport = { id: reportRef.id, ...newReportData };

      toast({
        title: "Relatório salvo!",
        description: "Gerando PDF do seu relatório.",
      });

      generatePdf(finalReport, members);
      router.push("/dashboard/reports");
    } catch (error: any) {
      toast({
        title: "Erro ao salvar",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const programs = [
    { name: "santeResponsavel", label: "Santé" },
    { name: "histoireResponsavel", label: "Histoire" },
    { name: "ecoleDuSabbatResponsavel", label: "École du Sabbat" },
    { name: "predicationResponsavel", label: "Prédication" },
  ] as const;

  if (isLoadingMembers) {
    return (
        <div className="space-y-8">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-64 w-full" />
        </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Participantes</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <FormField
              control={form.control}
              name="qtdPessoas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantidade de Pessoas</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="qtdVisitantes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantidade de Visitantes</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nomesVisitantes"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Nomes dos Visitantes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Separe os nomes por vírgula"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Programas e Responsáveis</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            {programs.map((program) => (
              <FormField
                key={program.name}
                control={form.control}
                name={program.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{program.label}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um membro" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {members?.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Ausências</CardTitle>
                <CardDescription>Marque os membros que não estiveram presentes.</CardDescription>
            </CardHeader>
            <CardContent>
                <FormField
                control={form.control}
                name="ausentes"
                render={() => (
                    <FormItem className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {members?.map((member) => (
                        <FormField
                        key={member.id}
                        control={form.control}
                        name="ausentes"
                        render={({ field }) => {
                            return (
                            <FormItem
                                key={member.id}
                                className="flex flex-row items-start space-x-3 space-y-0"
                            >
                                <FormControl>
                                <Checkbox
                                    checked={field.value?.includes(member.id)}
                                    onCheckedChange={(checked) => {
                                    return checked
                                        ? field.onChange([...(field.value || []), member.id])
                                        : field.onChange(
                                            field.value?.filter(
                                            (value) => value !== member.id
                                            )
                                        );
                                    }}
                                />
                                </FormControl>
                                <FormLabel className="font-normal">
                                {member.nome}
                                </FormLabel>
                            </FormItem>
                            );
                        }}
                        />
                    ))}
                    <FormMessage />
                    </FormItem>
                )}
                />
            </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Sessão da Tarde</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="chanson"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Canção</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome da canção da tarde" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
                <h3 className="text-sm font-medium">Estudo</h3>
                <div className="grid gap-6 md:grid-cols-2">
                    <FormField
                    control={form.control}
                    name="etudeTheme"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Tema</FormLabel>
                        <FormControl>
                            <Input placeholder="Tema do estudo" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                     <FormField
                    control={form.control}
                    name="etudeDescricao"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Descrição do Estudo</FormLabel>
                        <FormControl>
                            <Textarea placeholder="Breve descrição sobre o estudo" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Lembretes (Rappels)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {fields.map((field, index) => (
                <div key={field.id} className="relative space-y-4 rounded-md border p-4">
                     <div className="grid gap-4 md:grid-cols-2">
                        <FormField
                            control={form.control}
                            name={`rappels.${index}.rappelNome`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Lembrete</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Aniversário de..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`rappels.${index}.rappelDescricao`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descrição</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Detalhes do lembrete" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                 </FormItem>
                            )}
                        />
                    </div>
                    {fields.length > 1 && (
                        <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute -top-3 -right-3 h-7 w-7"
                            onClick={() => remove(index)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                </div>
                ))}
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => append({ rappelNome: "", rappelDescricao: "" })}
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Adicionar Lembrete
                </Button>
            </CardContent>
        </Card>


        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Nota Geral</CardTitle>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="notaGeral"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="Adicione qualquer observação ou nota importante aqui."
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Separator />

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Salvando e Gerando..." : "Fazer Relatório"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
