"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const [officeLocation, setOfficeLocation] = useState("Mentoring Office 3B");
  const [digestEnabled, setDigestEnabled] = useState(true);
  const [urgentSms, setUrgentSms] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <PageEntrance className="space-y-6 max-w-4xl mx-auto pb-8">
      <PageHeader
        eyebrow="Workspace Preferences"
        title="Mentor Settings"
        description="Configure advising defaults, risk alert delivery, and privacy controls."
        action={<Button onClick={() => setSaved(true)}>Save Settings</Button>}
      />

      {saved && (
        <div className="p-3.5 rounded-[14px] bg-[#DDF3F0] border border-[#35B6B0]/40 text-[#168F91] text-sm font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Mentor preferences updated.
          </span>
          <button type="button" onClick={() => setSaved(false)} className="text-xs underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      <Tabs
        tabs={[
          {
            id: "general",
            label: "General",
            content: (
              <Card className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#30252A] mb-1.5">
                    Default Campus Office Location
                  </label>
                  <Input
                    value={officeLocation}
                    onChange={(e) => setOfficeLocation(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30252A] mb-1.5">
                    Default 1:1 Meeting Duration
                  </label>
                  <select className="w-full h-11 rounded-[13px] border border-[#EADFE2] bg-white px-3 text-sm text-[#30252A]">
                    <option>30 minutes</option>
                    <option>45 minutes</option>
                    <option>60 minutes</option>
                  </select>
                </div>
              </Card>
            ),
          },
          {
            id: "notifications",
            label: "Notifications",
            content: (
              <Card className="p-6 space-y-4">
                {[
                  {
                    label: "Daily Risk Digest",
                    desc: "Morning summary of AI-flagged mentee priorities.",
                    enabled: digestEnabled,
                    toggle: () => setDigestEnabled((v) => !v),
                  },
                  {
                    label: "Immediate Critical Attendance Alerts",
                    desc: "Notify immediately when a student drops below 70%.",
                    enabled: urgentSms,
                    toggle: () => setUrgentSms((v) => !v),
                  },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#30252A]">{item.label}</p>
                      <p className="text-xs text-[#786A70]">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.enabled}
                      onClick={item.toggle}
                      className={cn(
                        "w-11 h-6 rounded-full flex items-center p-1 transition-colors shrink-0 cursor-pointer",
                        item.enabled ? "bg-[#168F91]" : "bg-[#EADFE2]"
                      )}
                    >
                      <span
                        className={cn(
                          "w-4 h-4 rounded-full bg-white transition-transform",
                          item.enabled ? "translate-x-5" : "translate-x-0"
                        )}
                      />
                    </button>
                  </div>
                ))}
              </Card>
            ),
          },
          {
            id: "privacy",
            label: "Privacy",
            content: (
              <Card className="p-6 space-y-2">
                <h3 className="font-bold text-base text-[#30252A]">Intervention Confidentiality</h3>
                <p className="text-sm text-[#786A70] leading-relaxed">
                  Private advising notes remain restricted to assigned mentors and institutional administrators with audit-logged access.
                </p>
              </Card>
            ),
          },
        ]}
      />
    </PageEntrance>
  );
}
