import { LoginForm } from "@/components/auth/LoginForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Church } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-lg">
          <CardHeader className="items-center text-center">
            <div className="mb-4 flex items-center gap-3">
              <Church className="h-10 w-10 text-primary" />
              <h1 className="font-headline text-3xl font-bold">
                Igreja Sábado Report
              </h1>
            </div>
            <CardTitle className="text-2xl font-bold">Login de Admin</CardTitle>
            <CardDescription>
              Acesse o painel para gerenciar os relatórios.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
