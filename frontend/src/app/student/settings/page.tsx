"use client";

import React, { useState } from "react";
import { Bell, CheckCircle2, Clock, Shield } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function Settings() {
  const [notifPrefs, setNotifPrefs] = useState([
    { id: "email", label: "Email Notifications", desc: "Receive deadline digests and mentor feedback updates.", enabled: true },
    { id: "push", label: "Push Notifications", desc: "Real-time session reminders 15 minutes before start.", enabled: true },
    { id: "ai", label: "AI Mentor Alerts", desc: "Proactive study nudges when attendance or topic mastery dips.", enabled: true },
    { id: "tasks", label: "Task Reminders", desc: "Daily evening check-in for pending assignments.", enabled: false },
  ]);
  const [studyWindow, setStudyWindow] = useState("Afternoon (2:00 PM - 6:00 PM)");
  const [savedBanner, setSavedBanner] = useState(false);

  const togglePref = (id: string) => {
    setNotifPrefs((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  return (
    <PageEntrance className="space-y-6 max-w-4xl mx-auto pb-8">
      <PageHeader
        eyebrow="Preferences"
        title="Student Settings"
        description="Manage notification channels, preferred study blocks, and academic privacy."
        action={
          <Button onClick={() => setSavedBanner(true)}>Save Preferences</Button>
        }
      />

      {savedBanner && (
        <div className="p-3.5 rounded-[14px] bg-[#DDF3F0] border border-[#35B6B0]/40 text-[#168F91] text-sm font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Your preferences have been updated.
          </span>
          <button type="button" onClick={() => setSavedBanner(false)} className="text-xs underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      <Card className="p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-[#EADFE2] pb-3">
          <Bell className="w-4 h-4 text-[#641E35]" />
          <h2 className="text-lg font-bold font-display text-[#30252A]">Notifications</h2>
        </div>
        <div className="space-y-4">
          {notifPrefs.map((opt) => (
            <div key={opt.id} className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#30252A]">{opt.label}</p>
                <p className="text-xs text-[#786A70] mt-0.5">{opt.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={opt.enabled}
                onClick={() => togglePref(opt.id)}
                className={cn(
                  "w-11 h-6 rounded-full flex items-center p-1 transition-colors shrink-0 cursor-pointer",
                  opt.enabled ? "bg-[#168F91]" : "bg-[#EADFE2]"
                )}
              >
                <span
                  className={cn(
                    "w-4 h-4 rounded-full bg-white shadow-xs transition-transform",
                    opt.enabled ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#EADFE2] pb-3">
          <Clock className="w-4 h-4 text-[#168F91]" />
          <h2 className="text-lg font-bold font-display text-[#30252A]">Study Plan Preferences</h2>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#30252A]">Preferred Focus Window</p>
            <p className="text-xs text-[#786A70]">AI Mentor prioritizes scheduling deep-work blocks here.</p>
          </div>
          <select
            value={studyWindow}
            onChange={(e) => setStudyWindow(e.target.value)}
            className="h-10 rounded-[12px] border border-[#EADFE2] bg-white px-3 text-sm text-[#30252A] focus:outline-none focus:ring-2 focus:ring-[#641E35]/20"
          >
            <option>Morning (8:00 AM - 12:00 PM)</option>
            <option>Afternoon (2:00 PM - 6:00 PM)</option>
            <option>Evening (6:00 PM - 10:00 PM)</option>
          </select>
        </div>
      </Card>

      <Card className="p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-[#641E35]" />
            <h2 className="text-lg font-bold font-display text-[#30252A]">Academic Privacy</h2>
          </div>
          <Badge variant="success">Protected</Badge>
        </div>
        <p className="text-sm text-[#786A70]">
          Your progress telemetry and AI study sessions are visible only to you and your assigned faculty mentor.
        </p>
      </Card>
    </PageEntrance>
  );
}
