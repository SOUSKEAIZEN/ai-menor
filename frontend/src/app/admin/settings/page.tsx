"use client";

import React from "react";
import { Lock, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";

export default function AdminSettingsPage() {
  return (
    <PageEntrance className="space-y-6 max-w-4xl mx-auto pb-8">
      <PageHeader
        eyebrow="Platform Governance"
        title="Admin Settings"
        description="Institutional security policies, administrator account metadata, and demo environment controls."
      />

      <Card variant="blush" className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-[18px] bg-gradient-to-br from-[#641E35] to-[#481629] text-white flex items-center justify-center font-extrabold font-display text-xl">
            NS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold font-display text-[#481629]">Nitish Sharma</h2>
              <Badge variant="default">Platform Administrator</Badge>
            </div>
            <p className="text-xs text-[#786A70] mt-1">
              Login ID: <code className="text-[#641E35] font-semibold">nitish1</code> &bull;
              ADM-2025-01
            </p>
          </div>
        </div>
        <Badge variant="success">Active Session</Badge>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-6 space-y-4">
          <h3 className="text-base font-bold font-display text-[#30252A]">Account Metadata</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <Mail className="w-4 h-4 text-[#641E35]" />
              <span>nitish1@university.edu</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <UserCheck className="w-4 h-4 text-[#168F91]" />
              <span>Full Institutional Read &amp; Audit Scope</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="text-base font-bold font-display text-[#30252A]">Provisioning Guardrails</h3>
          <div className="space-y-3 text-xs text-[#786A70]">
            <div className="p-3 rounded-[12px] bg-[#FAEDF0]/60 border border-[#EAC2CE] flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#641E35] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#481629]">User Provisioning Locked</p>
                <p className="mt-0.5">
                  Demo workspace enforces 12 seeded accounts (10 students, 1 mentor, 1 admin).
                </p>
              </div>
            </div>
            <div className="p-3 rounded-[12px] bg-[#DDF3F0]/60 border border-[#35B6B0]/35 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#168F91] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#30252A]">Cookie &amp; DB Session Enforced</p>
                <p className="mt-0.5">
                  Authentication uses HTTP-only cookies backed by PostgreSQL session validation.
                </p>
              </div>
            </div>
            <Button variant="secondary" size="sm" disabled className="w-full">
              Modify Provisioning Policy (Coming Soon)
            </Button>
          </div>
        </Card>
      </div>
    </PageEntrance>
  );
}
