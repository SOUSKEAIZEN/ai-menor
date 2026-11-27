"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, Shield, UserPlus } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";

interface UnifiedUserRow {
  key: string;
  name: string;
  loginId: string;
  code: string;
  role: "Student" | "Mentor" | "Admin";
  scope: string;
  status: string;
}

export default function AdminUsersPage() {
  const [rows, setRows] = useState<UnifiedUserRow[]>([]);
  const [roleFilter, setRoleFilter] = useState<"All" | "Student" | "Mentor" | "Admin">("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadUsers = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    Promise.all([adminApi.getStudents(), adminApi.getMentors()])
      .then(([studentsRes, mentorsRes]) => {
        if (!active) return;
        setError(null);
        const studentRows: UnifiedUserRow[] = studentsRes.students.map((s) => ({
          key: `stu-${s.id}`,
          name: s.name,
          loginId: s.loginId,
          code: s.studentCode,
          role: "Student",
          scope: `${s.program} • Sem ${s.currentSemester}`,
          status: s.status,
        }));

        const mentorRows: UnifiedUserRow[] = mentorsRes.mentors.map((m) => ({
          key: `men-${m.id}`,
          name: m.name,
          loginId: m.loginId,
          code: m.employeeCode,
          role: "Mentor",
          scope: m.department,
          status: m.status,
        }));

        const adminRow: UnifiedUserRow = {
          key: "adm-1",
          name: "Nitish Sharma",
          loginId: "nitish1",
          code: "ADM-2025-01",
          role: "Admin",
          scope: "Institutional Operations",
          status: "Active",
        };

        setRows([adminRow, ...mentorRows, ...studentRows]);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load platform accounts");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesRole = roleFilter === "All" || r.role === roleFilter;
      const matchesSearch =
        q.length === 0 ||
        r.name.toLowerCase().includes(q) ||
        r.loginId.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [rows, roleFilter, search]);

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Access Control & Accounts"
        title="Platform Users"
        description="Verified role-based accounts provisioned in PostgreSQL. Public signup and extra user creation remain locked."
        action={
          <Button
            variant="secondary"
            size="sm"
            disabled
            title="Creating additional accounts is disabled in demo mode"
          >
            <UserPlus className="w-4 h-4" />
            Add User (Coming Soon)
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-[#786A70] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, login ID, or code..."
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["All", "Student", "Mentor", "Admin"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setRoleFilter(tab)}
              className={`px-3.5 py-1.5 rounded-[12px] text-xs font-semibold border transition-colors cursor-pointer ${
                roleFilter === tab
                  ? "bg-[#641E35] text-white border-[#641E35]"
                  : "bg-white/85 text-[#30252A] border-[#EADFE2] hover:bg-[#FAEDF0]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-80" />
      ) : error ? (
        <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#481629]">{error}</p>
            <Button size="sm" onClick={() => void loadUsers()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((user) => (
              <Card key={user.key} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#30252A] truncate">{user.name}</p>
                    <p className="text-xs text-[#786A70]">
                      <code className="px-1.5 py-0.5 rounded bg-[#FAEDF0] text-[#641E35] font-semibold">
                        {user.loginId}
                      </code>{" "}
                      &bull; {user.code}
                    </p>
                  </div>
                  <Badge
                    variant={
                      user.role === "Admin"
                        ? "default"
                        : user.role === "Mentor"
                        ? "ai"
                        : "secondary"
                    }
                  >
                    <Shield className="w-3 h-3" /> {user.role}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#786A70]">
                  <span className="truncate">{user.scope}</span>
                  <Badge variant="success">{user.status}</Badge>
                </div>
              </Card>
            ))}
          </div>

          <Card className="hidden md:block">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EADFE2] bg-[#FAEDF0]/50 text-[11px] font-bold uppercase tracking-wider text-[#641E35]">
                    <th className="py-3.5 px-5">User</th>
                    <th className="py-3.5 px-4">Login ID</th>
                    <th className="py-3.5 px-4">Code</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Department / Cohort</th>
                    <th className="py-3.5 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADFE2]/70 text-sm">
                  {filtered.map((user) => (
                    <tr key={user.key} className="hover:bg-[#FAEDF0]/35 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-[#30252A]">{user.name}</td>
                      <td className="py-3.5 px-4">
                        <code className="px-2 py-0.5 rounded bg-[#FAEDF0] text-[#641E35] text-xs font-semibold">
                          {user.loginId}
                        </code>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#786A70]">{user.code}</td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            user.role === "Admin"
                              ? "default"
                              : user.role === "Mentor"
                              ? "ai"
                              : "secondary"
                          }
                        >
                          <Shield className="w-3 h-3" /> {user.role}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#30252A]">{user.scope}</td>
                      <td className="py-3.5 px-5">
                        <Badge variant="success">{user.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </PageEntrance>
  );
}
