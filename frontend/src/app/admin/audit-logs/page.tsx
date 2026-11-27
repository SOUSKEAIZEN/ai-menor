"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, Search, ShieldAlert } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";

type LogsResponse = Awaited<ReturnType<typeof adminApi.getActivityLogs>>;

const ACTION_FILTERS = [
  "ALL",
  "LOGIN_SUCCESS",
  "LOGIN_FAILED",
  "LOGOUT",
  "CREATE_TASK",
  "PUBLISH_REVIEW",
  "CREATE_INTERVENTION",
];

export default function AdminAuditLogsPage() {
  const [data, setData] = useState<LogsResponse | null>(null);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const PAGE_LIMIT = 20;

  const reloadLogs = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getActivityLogs({
        search: search.trim().length > 0 ? search.trim() : undefined,
        action: actionFilter !== "ALL" ? actionFilter : undefined,
        page,
        limit: PAGE_LIMIT,
      })
      .then((res) => {
        if (!active) return;
        setError(null);
        setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load audit logs");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, actionFilter, page, refreshTick]);

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Security & Compliance"
        title="Platform Audit Logs"
        description="Immutable PostgreSQL event stream capturing authentications, academic updates, reviews, and interventions."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={() => reloadLogs()}
          >
            <RefreshCw className="w-4 h-4" /> Refresh Logs
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-[#786A70] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by actor, resource, or detail..."
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {ACTION_FILTERS.map((act) => (
            <button
              key={act}
              type="button"
              onClick={() => {
                setActionFilter(act);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-[12px] text-[11px] font-semibold border transition-colors cursor-pointer ${
                actionFilter === act
                  ? "bg-[#641E35] text-white border-[#641E35]"
                  : "bg-white/85 text-[#30252A] border-[#EADFE2] hover:bg-[#FAEDF0]"
              }`}
            >
              {act}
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
            <Button size="sm" onClick={() => reloadLogs()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {!data || data.logs.length === 0 ? (
              <Card className="p-6 text-center text-sm text-[#786A70]">
                No matching audit log events found.
              </Card>
            ) : (
              data.logs.map((log) => (
                <Card key={log.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <code className="px-2 py-0.5 rounded bg-[#FAEDF0] text-[#641E35] text-xs font-semibold">
                      {log.actor_login_id}
                    </code>
                    <Badge variant={log.status === "SUCCESS" ? "success" : "danger"}>
                      {log.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant="secondary">{log.action}</Badge>
                    <span className="text-[#30252A] font-medium">
                      {log.resource_type}
                      {log.resource_id ? ` #${log.resource_id}` : ""}
                    </span>
                  </div>
                  <p className="text-xs text-[#786A70] break-words">{log.details ?? "—"}</p>
                  <p className="text-[11px] text-[#786A70]/85">
                    {new Date(log.created_at).toLocaleString()}
                  </p>
                </Card>
              ))
            )}
          </div>

          <Card className="hidden md:block">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EADFE2] bg-[#FAEDF0]/50 text-[11px] font-bold uppercase tracking-wider text-[#641E35]">
                    <th className="py-3.5 px-5">Timestamp</th>
                    <th className="py-3.5 px-4">Actor</th>
                    <th className="py-3.5 px-4">Action</th>
                    <th className="py-3.5 px-4">Resource</th>
                    <th className="py-3.5 px-4">Details</th>
                    <th className="py-3.5 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADFE2]/70 text-sm">
                  {!data || data.logs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-[#786A70]">
                        <div className="flex flex-col items-center gap-2">
                          <ShieldAlert className="w-5 h-5 text-[#641E35]" />
                          <span>No matching audit log events found.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    data.logs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#FAEDF0]/35 transition-colors">
                        <td className="py-3.5 px-5 text-xs text-[#786A70] whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <code className="px-2 py-0.5 rounded bg-[#FAEDF0] text-[#641E35] text-xs font-semibold">
                            {log.actor_login_id}
                          </code>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="secondary">{log.action}</Badge>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#30252A]">
                          {log.resource_type}
                          {log.resource_id ? ` #${log.resource_id}` : ""}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#786A70] max-w-md truncate">
                          {log.details ?? "—"}
                        </td>
                        <td className="py-3.5 px-5">
                          <Badge variant={log.status === "SUCCESS" ? "success" : "danger"}>
                            {log.status}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {data && data.total > PAGE_LIMIT && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-[#786A70]">
              <span>
                Page {page} of {Math.max(1, Math.ceil(data.total / PAGE_LIMIT))} ({data.total} total)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page * PAGE_LIMIT >= data.total}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </PageEntrance>
  );
}
