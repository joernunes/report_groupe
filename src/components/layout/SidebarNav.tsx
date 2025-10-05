"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { LayoutDashboard, Users, FilePlus2, Files } from "lucide-react";
import { useUser } from "@/firebase";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/report/new", icon: FilePlus2, label: "Novo Relatório" },
  { href: "/dashboard/reports", icon: Files, label: "Relatórios" },
  { href: "/dashboard/members", icon: Users, label: "Membros" },
];

export function SidebarNav() {
  const pathname = usePathname();
  const { user } = useUser();

  if (!user) return null;

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <Link href={item.href} passHref legacyBehavior>
            <SidebarMenuButton
              isActive={pathname === item.href}
              tooltip={item.label}
            >
              <item.icon />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </Link>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
