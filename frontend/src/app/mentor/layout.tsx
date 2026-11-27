"use client";

import React, { useEffect } from "react";
import {
  Home,
  Users,
  Bell,
  Activity,
  MessageSquare,
  Calendar,
  BarChart2,
  User,
  Settings,
} from "lucide-react";
import { PortalGuard } from "@/components/auth/PortalGuard";
import { DashboardShell, type NavItem } from "@/components/layout/DashboardShell";
import { useDemoStore } from "@/store/demo-state";

function MentorHydrator({ children }: { children: React.ReactNode }) {
  const hydrateMentorData = useDemoStore((state) => state.hydrateMentorData);
  useEffect(() => {
    void hydrateMentorData();
  }, [hydrateMentorData]);
  return <>{children}</>;
}

export default function MentorLayout({ children }: { children: React.ReactNode }) {
  const mentor = useDemoStore((state) => state.mentor);
  const mentoringPriorities = useDemoStore((state) => state.mentoringPriorities);
  const pendingAlerts = mentoringPriorities.filter((p) => p.status === "Pending").length;

  const navItems: NavItem[] = [
    { name: "Dashboard", href: "/mentor/dashboard", icon: Home },
    { name: "Students", href: "/mentor/students", icon: Users },
    { name: "Alerts", href: "/mentor/alerts", icon: Bell, badge: pendingAlerts },
    { name: "Interventions", href: "/mentor/interventions", icon: Activity },
    { name: "Messages", href: "/mentor/messages", icon: MessageSquare },
    { name: "Meetings", href: "/mentor/meetings", icon: Calendar },
    { name: "Analytics", href: "/mentor/analytics", icon: BarChart2 },
  ];

  const footerLinks: NavItem[] = [
    { name: "Profile", href: "/mentor/profile", icon: User },
    { name: "Settings", href: "/mentor/settings", icon: Settings },
  ];

  const initials = mentor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <PortalGuard requiredRole="MENTOR">
      <MentorHydrator>
        <DashboardShell
          portalLabel="Mentor"
          portalHomeHref="/mentor/dashboard"
          navItems={navItems}
          footerLinks={footerLinks}
          notificationsHref="/mentor/alerts"
          notificationCount={pendingAlerts}
          user={{
            name: mentor.name,
            email: "sanskar1@university.edu",
            initials: initials || "SV",
            roleLabel: mentor.department,
          }}
          profileLinks={[
            { name: "Profile", href: "/mentor/profile", icon: User },
            { name: "Settings", href: "/mentor/settings", icon: Settings },
          ]}
        >
          {children}
        </DashboardShell>
      </MentorHydrator>
    </PortalGuard>
  );
}
