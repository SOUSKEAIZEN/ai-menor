"use client";

import React, { useEffect } from "react";
import {
  Home,
  MessageSquare,
  LineChart,
  BookOpen,
  Calendar,
  CheckSquare,
  Target,
  Clock,
  Library,
  GraduationCap,
  Bell,
  User,
  Settings,
} from "lucide-react";
import { PortalGuard } from "@/components/auth/PortalGuard";
import { DashboardShell, type NavItem } from "@/components/layout/DashboardShell";
import { useDemoStore } from "@/store/demo-state";

function StudentHydrator({ children }: { children: React.ReactNode }) {
  const hydrateStudentData = useDemoStore((state) => state.hydrateStudentData);
  useEffect(() => {
    void hydrateStudentData();
  }, [hydrateStudentData]);
  return <>{children}</>;
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = useDemoStore((state) => state.user);
  const notifications = useDemoStore((state) => state.notifications);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: NavItem[] = [
    { name: "Dashboard", href: "/student/dashboard", icon: Home },
    { name: "AI Mentor", href: "/student/ai-mentor", icon: MessageSquare },
    { name: "My Progress", href: "/student/progress", icon: LineChart },
    { name: "Subjects", href: "/student/subjects", icon: BookOpen },
    { name: "Attendance", href: "/student/attendance", icon: Calendar },
    { name: "Tasks", href: "/student/tasks", icon: CheckSquare },
    { name: "Goals", href: "/student/goals", icon: Target },
    { name: "Study Plan", href: "/student/study-plan", icon: Clock },
    { name: "Resources", href: "/student/resources", icon: Library },
    { name: "Mentor", href: "/student/mentor", icon: GraduationCap },
    { name: "Notifications", href: "/student/notifications", icon: Bell, badge: unreadCount },
    { name: "Profile", href: "/student/profile", icon: User },
    { name: "Settings", href: "/student/settings", icon: Settings },
  ];

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <PortalGuard requiredRole="STUDENT">
      <StudentHydrator>
        <DashboardShell
          portalLabel="Student"
          portalHomeHref="/student/dashboard"
          navItems={navItems}
          notificationsHref="/student/notifications"
          notificationCount={unreadCount}
          user={{
            name: user.name,
            email: user.email || "student@university.edu",
            initials: initials || "ST",
            roleLabel: `CGPA ${user.gpa}`,
          }}
          profileLinks={[
            { name: "Profile", href: "/student/profile", icon: User },
            { name: "Settings", href: "/student/settings", icon: Settings },
          ]}
        >
          {children}
        </DashboardShell>
      </StudentHydrator>
    </PortalGuard>
  );
}
