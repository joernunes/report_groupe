
'use client';
import { useUser } from "@/firebase";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

export function WelcomeHeader() {
    const { user } = useUser();
    const
        userName = user?.displayName || user?.email?.split('@')[0] || "Admin";

    return (
        <Card className="overflow-hidden">
            <CardContent className="p-0">
                <div className="relative h-48 w-full md:h-56">
                    <Image
                        src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=2070&auto=format&fit=crop"
                        alt="Church management software"
                        fill
                        className="object-cover"
                        data-ai-hint="church management"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
                    <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                        <h1 className="font-headline text-3xl font-bold tracking-tight text-white md:text-4xl">
                            Bem-vindo(a) de volta, {userName}!
                        </h1>
                        <p className="max-w-xl text-lg text-primary-foreground/80">
                            Pronto para gerenciar os relatórios e insights da sua igreja?
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
