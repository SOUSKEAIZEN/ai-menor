import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FBF8F7] text-[#30252A] px-4 ambient-bg">
      <div className="ambient-blob-1" />
      <div className="ambient-blob-2" />

      <div className="glass-panel rounded-[24px] p-8 sm:p-12 text-center max-w-md w-full space-y-6">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <div className="space-y-2">
          <p className="text-6xl font-extrabold font-display tracking-tight text-[#641E35]">404</p>
          <h1 className="text-2xl font-bold font-display text-[#30252A]">
            Page not found
          </h1>
          <p className="text-sm text-[#786A70]">
            The page you are looking for might have been moved, renamed, or is temporarily unavailable.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back Home
            </Link>
          </Button>
          <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
            <Link href="/student/dashboard">
              Open Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
