"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ApiError, authApi, getDashboardPathForRole } from "@/lib/api";
import { User, Lock, ArrowRight, Shield, GraduationCap, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const performLogin = async (id: string, pass: string) => {
    setError("");
    setLoading(true);
    try {
      const { user } = await authApi.login(id.trim(), pass);
      router.replace(getDashboardPathForRole(user.role));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to sign in right now. Please try again.");
      }
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginId.trim() || !password) {
      setError("Please enter both your login ID and password.");
      return;
    }
    await performLogin(loginId, password);
  };

  return (
    <div className="space-y-4 flex flex-col justify-center h-full">
      <div className="text-center sm:text-left space-y-1 mb-4">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-[var(--muted)]">Enter your login ID and password to access your account</p>
      </div>

      {error && (
        <div className="p-3 rounded-[13px] bg-[#FAEDF0]/85 backdrop-blur-sm border border-[#EAC2CE] text-[#641E35] text-xs font-semibold flex items-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="loginId">
            Login ID
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3.5 h-4 w-4 text-[var(--muted)]" />
            <Input
              id="loginId"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="abc1, sanskar1, or nitish1"
              type="text"
              autoComplete="username"
              className="pl-9"
              disabled={loading}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="password">
              Password
            </label>
            <button
              type="button"
              onClick={(e) => e.preventDefault()}
              className="text-sm font-medium text-[var(--main)] cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 h-4 w-4 text-[var(--muted)]" />
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="pl-9"
              placeholder="••••••••"
              disabled={loading}
            />
          </div>
        </div>

        <Button type="submit" className="w-full mt-4" size="default" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </form>

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-[var(--border)]" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-[var(--background)] px-2 text-[var(--muted)]">
            Or continue with demo
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <Button
          type="button"
          variant="outline"
          className="w-full px-0 text-xs sm:text-sm"
          disabled={loading}
          onClick={() => void performLogin("abc1", "abc@1")}
        >
          <GraduationCap className="mr-1.5 h-4 w-4" />
          Student
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full px-0 text-xs sm:text-sm"
          disabled={loading}
          onClick={() => void performLogin("sanskar1", "sanskar@1")}
        >
          <User className="mr-1.5 h-4 w-4" />
          Mentor
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full px-0 text-xs sm:text-sm"
          disabled={loading}
          onClick={() => void performLogin("nitish1", "nitish@1")}
        >
          <Shield className="mr-1.5 h-4 w-4" />
          Admin
        </Button>
      </div>

      <p className="px-2 text-center text-sm text-[var(--muted)] mt-4">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-medium text-[var(--main)] hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
