import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { BrainCellsLogo } from '@/components/BrandLogo';

function AuthUnavailableSheet({ title }: { title: string }) {
  return (
    <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center bg-[#FAFAFA] px-4 py-16">
      <div className="w-full max-w-[420px] rounded-[24px] border border-[#E4E4E7] bg-white p-8 text-center">
        <div className="flex flex-col items-center">
          <BrainCellsLogo size={40} variant="dark-badge" />
          <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
            {title}
          </h1>
          <div className="mt-5 flex items-start gap-2.5 rounded-[14px] border border-[#E4E4E7] bg-[#FAFAFA] p-4 text-left text-xs leading-relaxed text-[#71717A]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#09090B]" />
            <span>
              Public user sign-in is not enabled on this deployment. Browse products directly or purchase a plan through Checkout without creating an account.
            </span>
          </div>
          <div className="mt-6 flex w-full flex-col gap-2.5">
            <Link
              to="/pricing"
              className="flex h-10 w-full items-center justify-center rounded-full bg-[#09090B] text-xs font-medium text-white hover:bg-[#18181B]"
            >
              View pricing
            </Link>
            <Link
              to="/"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white text-xs font-medium text-[#09090B] hover:bg-[#FAFAFA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to BrainCells
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  return <AuthUnavailableSheet title="Sign in unavailable" />;
}

export function SignupPage() {
  return <AuthUnavailableSheet title="Account creation unavailable" />;
}

export function ResetPasswordPage() {
  return <AuthUnavailableSheet title="Password reset unavailable" />;
}
