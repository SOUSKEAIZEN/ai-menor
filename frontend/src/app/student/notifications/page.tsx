"use client";

import React, { useState } from "react";
import { AlertTriangle, Bell, CheckCheck, Clock, MessageSquare } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function Notifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useDemoStore(
    useShallow((s) => ({
      notifications: s.notifications,
      markNotificationRead: s.markNotificationRead,
      markAllNotificationsRead: s.markAllNotificationsRead,
    }))
  );
  const [filter, setFilter] = useState<"All" | "Unread" | "Alert" | "Reminder" | "Message">("All");

  const filtered = notifications.filter((n) => {
    if (filter === "Unread") return !n.read;
    if (filter === "All") return true;
    return n.type === filter;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case "Alert":
        return <AlertTriangle className="w-4 h-4 text-[#641E35]" />;
      case "Reminder":
        return <Clock className="w-4 h-4 text-[#168F91]" />;
      case "Message":
        return <MessageSquare className="w-4 h-4 text-[#168F91]" />;
      default:
        return <Bell className="w-4 h-4 text-[#641E35]" />;
    }
  };

  return (
    <PageEntrance className="space-y-6 max-w-4xl mx-auto pb-8">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Stay informed on upcoming assignment deadlines, mentor updates, and AI recommendations."
        action={
          <Button variant="secondary" size="sm" onClick={markAllNotificationsRead}>
            <CheckCheck className="w-4 h-4" /> Mark all as read
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(["All", "Unread", "Alert", "Reminder", "Message"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              "px-3.5 py-1.5 rounded-[11px] text-xs font-semibold transition-all cursor-pointer",
              filter === tab
                ? "bg-[#641E35] text-white"
                : "bg-white border border-[#EADFE2] text-[#786A70] hover:text-[#641E35]"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((notif) => (
          <Card
            key={notif.id}
            onClick={() => !notif.read && markNotificationRead(notif.id)}
            className={cn(
              "p-4 sm:p-5 flex items-start gap-4 transition-all",
              !notif.read
                ? "bg-[#FAEDF0]/70 border-[#EAC2CE] cursor-pointer hover:border-[#641E35]/50"
                : "bg-white"
            )}
          >
            <div
              className={cn(
                "w-10 h-10 rounded-[12px] flex items-center justify-center border shrink-0",
                notif.type === "Alert"
                  ? "bg-[#FAEDF0] border-[#EAC2CE]"
                  : "bg-[#DDF3F0] border-[#35B6B0]/30"
              )}
            >
              {getIcon(notif.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-[#30252A]">{notif.title}</h3>
                <Badge variant={notif.type === "Alert" ? "warning" : "ai"}>{notif.type}</Badge>
              </div>
              <p className="text-sm text-[#786A70] mt-1">{notif.message}</p>
              <p className="text-xs text-[#786A70] mt-2">{notif.time}</p>
            </div>
            {!notif.read && (
              <span className="w-2.5 h-2.5 rounded-full bg-[#35B6B0] mt-1.5 shrink-0" />
            )}
          </Card>
        ))}

        {filtered.length === 0 && (
          <EmptyState
            icon={<Bell className="w-5 h-5" />}
            title="No notifications found"
            description="You're completely caught up for this filter."
          />
        )}
      </div>
    </PageEntrance>
  );
}
