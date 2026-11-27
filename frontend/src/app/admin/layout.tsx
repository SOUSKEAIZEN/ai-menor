"use client";

import React from "react";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  FileText,
  Settings,
  Server,
  GraduationCap,
  Shield,
  Bot,
  BarChart3,
  Library,
} from "lucide-react";
import { PortalGuard } from "@/components/auth/PortalGuard";
import { DashboardShell, type NavItem } from "@/components/layout/DashboardShell";

const navItems: NavItem[] = [
  { href: "/admin/dashboard", name: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", name: "Users", icon: Users },
  { href: "/admin/students", name: "Students", icon: GraduationCap },
  { href: "/admin/mentors", name: "Mentors", icon: BookOpen },
  { href: "/admin/academic", name: "Academic Structure", icon: FileText },
  { href: "/admin/documents", name: "Knowledge Base", icon: Library },
  { href: "/admin/analytics", name: "Analytics", icon: BarChart3 },
  { href: "/admin/ai", name: "AI Management", icon: Bot },
  { href: "/admin/system", name: "System Health", icon: Server },
  { href: "/admin/audit-logs", name: "Audit Logs", icon: Shield },
  { href: "/admin/settings", name: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalGuard requiredRole="ADMIN">
      <DashboardShell
        portalLabel="Admin"
        portalHomeHref="/admin/dashboard"
        navItems={navItems}
        notificationsHref="/admin/audit-logs"
        notificationCount={2}
        user={{
          name: "Nitish Sharma",
          email: "nitish1@university.edu",
          initials: "NS",
          roleLabel: "Administrator",
        }}
        profileLinks={[
          { name: "System Health", href: "/admin/system", icon: Server },
          { name: "Settings", href: "/admin/settings", icon: Settings },
        ]}
      >
        {children}
      </DashboardShell>
    </PortalGuard>
  );
}
