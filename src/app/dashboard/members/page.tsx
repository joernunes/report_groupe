import { MembersClient } from "@/components/members/MembersClient";

export default async function MembersPage() {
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
      <MembersClient />
    </div>
  );
}

export const revalidate = 0;
