"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import {
  ApiError,
  authApi,
  getDashboardPathForRole,
  type AuthSessionUser,
  type UserRole,
} from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

interface PortalGuardProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

export function PortalGuard({ requiredRole, children }: PortalGuardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "authorized" | "network-error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [, setUser] = useState<AuthSessionUser | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const verifySession = () => {
    setStatus("loading");
    setErrorMessage("");
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then(({ user: sessionUser }) => {
        if (!active) return;
        if (sessionUser.role !== requiredRole) {
          router.replace(getDashboardPathForRole(sessionUser.role));
          return;
        }
        setUser(sessionUser);
        setErrorMessage("");
        setStatus("authorized");
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          router.replace("/login");
          return;
        }
        setErrorMessage(
          err instanceof Error ? err.message : "Unable to verify session."
        );
        setStatus("network-error");
      });
    return () => {
      active = false;
    };
  }, [requiredRole, refreshTick, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#FBF8F7] p-6 flex items-center justify-center">
        <div className="w-full max-w-4xl space-y-4">
          <Skeleton className="h-16 w-full rounded-[20px]" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-32 w-full rounded-[20px]" />
            <Skeleton className="h-32 w-full rounded-[20px]" />
            <Skeleton className="h-32 w-full rounded-[20px]" />
          </div>
          <Skeleton className="h-64 w-full rounded-[20px]" />
        </div>
      </div>
    );
  }

  if (status === "network-error") {
    return (
      <div className="min-h-screen bg-[#FBF8F7] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-[22px] bg-white border border-[#EADFE2] p-6 text-center space-y-4 shadow-sm">
          <h2 className="text-xl font-bold font-display text-[#481629]">
            Connection Unavailable
          </h2>
          <p className="text-sm text-[#786A70]">{errorMessage}</p>
          <div className="flex justify-center gap-3">
            <Button onClick={() => verifySession()}>
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
            <Button variant="outline" onClick={() => router.replace("/login")}>
              Go to Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
