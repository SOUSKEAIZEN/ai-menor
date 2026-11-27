import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Mail, Lock, User, Info } from 'lucide-react';

export default function RegisterPage() {
  return (
    <div className="space-y-4 flex flex-col justify-center h-full">
      <div className="text-center sm:text-left space-y-1 mb-2">
        <h1 className="text-3xl font-bold tracking-tight">Create an account</h1>
        <p className="text-[var(--muted)]">Self-registration is currently disabled for this release</p>
      </div>

      <div className="p-3.5 rounded-[13px] bg-[#FAEDF0] border border-[#EAC2CE] text-[#641E35] text-xs font-medium flex items-start gap-2.5">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Coming Soon:</strong> Public account creation is disabled. Please sign in using one of the provisioned Student, Mentor, or Admin demo accounts.
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 opacity-60 pointer-events-none">
        <Button variant="outline" className="w-full" disabled>
          Student
        </Button>
        <Button variant="outline" className="w-full" disabled>
          Mentor
        </Button>
      </div>

      <div className="space-y-3 mt-2 opacity-60 pointer-events-none">
        <div className="space-y-1.5">
          <label className="text-sm font-medium leading-none" htmlFor="name">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3.5 h-4 w-4 text-[var(--muted)]" />
            <Input id="name" placeholder="Full Name" type="text" className="pl-9" disabled />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium leading-none" htmlFor="email">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 h-4 w-4 text-[var(--muted)]" />
            <Input id="email" placeholder="name@example.com" type="email" className="pl-9" disabled />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium leading-none" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 h-4 w-4 text-[var(--muted)]" />
            <Input id="password" type="password" className="pl-9" placeholder="••••••••" disabled />
          </div>
        </div>

        <Button className="w-full mt-4" size="default" disabled>
          Registration Coming Soon
        </Button>
      </div>

      <p className="px-2 text-center text-sm text-[var(--muted)] mt-4">
        Already have a provisioned account?{' '}
        <Link href="/login" className="font-medium text-[var(--main)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
