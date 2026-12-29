import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { BrainCellsLogo } from '@/components/BrandLogo';
import { Input, Label } from '@/components/ui/primitives';
import { useApp } from '@/contexts/AppContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

function safeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/dashboard';
  return raw;
}

function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address first using the link we sent to your inbox.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a minute before trying again.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 8 characters long.';
  }
  return message;
}

function AuthCardShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center bg-[#FAFAFA] px-4 py-12 sm:py-16">
      <div className="w-full max-w-[420px] rounded-[24px] border border-[#E4E4E7] bg-white p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Link to="/" aria-label="BrainCells Home">
            <BrainCellsLogo size={40} variant="dark-badge" />
          </Link>
          <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-[#09090B]">
            {title}
          </h1>
          <p className="mt-1.5 max-w-[34ch] text-xs leading-relaxed text-[#52525B]">{subtitle}</p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-[#D97706]/30 bg-[#D97706]/8 p-3.5 text-left text-xs leading-relaxed text-[#18181B]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
            <span>Authentication backend is not configured on this deployment yet.</span>
          </div>
        )}

        <div className="mt-6">{children}</div>
        <div className="mt-6 border-t border-[#E4E4E7] pt-5 text-center text-xs text-[#52525B]">
          {footer}
        </div>
      </div>
    </div>
  );
}

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { isAuthenticated, authLoading } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = safeNextPath(searchParams.get('next'));

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const [resentNote, setResentNote] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(nextPath, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, nextPath]);

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    setResentNote(null);
    setUnconfirmedEmail(null);

    if (!isSupabaseConfigured || !supabase) {
      setServerError('Authentication backend is not configured on this deployment.');
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email.trim(),
      password: values.password,
    });

    if (error) {
      const friendly = mapAuthError(error.message);
      setServerError(friendly);
      if (error.message.toLowerCase().includes('email not confirmed')) {
        setUnconfirmedEmail(values.email.trim());
      }
      return;
    }

    navigate(nextPath, { replace: true });
  };

  const handleResend = async () => {
    if (!unconfirmedEmail || !supabase) return;
    setResentNote(null);
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: unconfirmedEmail,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });
    if (error) {
      setServerError(mapAuthError(error.message));
    } else {
      setResentNote(`Confirmation link resent to ${unconfirmedEmail}.`);
    }
  };

  return (
    <AuthCardShell
      title="Sign in to BrainCells"
      subtitle="Access your BrainCells ID, preferences, and connected apps."
      footer={
        <span>
          New to BrainCells?{' '}
          <Link to="/signup" className="font-medium text-[#2563EB] hover:underline">
            Create an account
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[12px] border border-[#DC2626]/30 bg-[#DC2626]/6 p-3 text-xs leading-relaxed text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
            <div className="space-y-1.5">
              <p>{serverError}</p>
              {unconfirmedEmail && (
                <button
                  type="button"
                  onClick={() => void handleResend()}
                  className="font-medium text-[#2563EB] hover:underline"
                >
                  Resend confirmation email
                </button>
              )}
            </div>
          </div>
        )}

        {resentNote && (
          <div className="flex items-start gap-2 rounded-[12px] border border-[#059669]/30 bg-[#059669]/8 p-3 text-xs text-[#065F46]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
            <span>{resentNote}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
          {errors.email && <p className="text-xs text-[#DC2626]">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Password</Label>
            <Link to="/reset-password" className="text-xs font-medium text-[#2563EB] hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="pr-10"
              aria-invalid={Boolean(errors.password)}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#71717A] transition-colors hover:text-[#09090B]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-[#DC2626]">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isSupabaseConfigured}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#09090B] text-sm font-medium text-white transition-all hover:bg-[#18181B] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#D4D4D8] disabled:text-[#52525B]"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isSubmitting ? 'Signing in…' : 'Sign in'}</span>
        </button>
      </form>
    </AuthCardShell>
  );
}

const signupSchema = z
  .object({
    display_name: z
      .string()
      .trim()
      .min(2, 'Enter your name (at least 2 characters).')
      .max(80, 'Name must be 80 characters or fewer.'),
    handle: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9][a-z0-9_-]{2,29}$/,
        'Use 3–30 lowercase letters, numbers, hyphens, or underscores.'
      ),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters long.'),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  });

type SignupValues = z.infer<typeof signupSchema>;

export function SignupPage() {
  const { isAuthenticated, authLoading } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { display_name: '', handle: '', email: '', password: '', confirm_password: '' },
  });

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const onSubmit = async (values: SignupValues) => {
    setServerError(null);
    if (!isSupabaseConfigured || !supabase) {
      setServerError('Authentication backend is not configured on this deployment.');
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          display_name: values.display_name.trim(),
          handle: values.handle.trim().toLowerCase(),
          role_title: 'Builder',
        },
      },
    });

    if (error) {
      setServerError(mapAuthError(error.message));
      return;
    }

    if (data.session) {
      navigate('/dashboard', { replace: true });
      return;
    }

    setPendingEmail(values.email.trim());
  };

  if (pendingEmail) {
    return (
      <AuthCardShell
        title="Check your email"
        subtitle={`We sent a confirmation link to ${pendingEmail}.`}
        footer={
          <Link to="/login" className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </Link>
        }
      >
        <div className="flex flex-col items-center space-y-4 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#059669]/12 text-[#059669]">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <p className="text-xs leading-relaxed text-[#52525B]">
            Open the link in your inbox to activate your BrainCells ID, then return here to sign in.
          </p>
          <Link
            to="/login"
            className="flex h-11 w-full items-center justify-center rounded-full bg-[#09090B] text-sm font-medium text-white hover:bg-[#18181B]"
          >
            Go to sign in
          </Link>
        </div>
      </AuthCardShell>
    );
  }

  return (
    <AuthCardShell
      title="Create BrainCells ID"
      subtitle="One account for Cliance, Kestrel-126M, Nexora, and Owl."
      footer={
        <span>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#2563EB] hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[12px] border border-[#DC2626]/30 bg-[#DC2626]/6 p-3 text-xs leading-relaxed text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="signup-name">Full name</Label>
          <Input id="signup-name" autoComplete="name" placeholder="Your name" {...register('display_name')} />
          {errors.display_name && (
            <p className="text-xs text-[#DC2626]">{errors.display_name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-handle">Handle</Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[#71717A]">
              @
            </span>
            <Input
              id="signup-handle"
              autoComplete="username"
              placeholder="yourhandle"
              className="pl-7 font-mono"
              {...register('handle')}
            />
          </div>
          {errors.handle && <p className="text-xs text-[#DC2626]">{errors.handle.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-email">Email</Label>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            {...register('email')}
          />
          {errors.email && <p className="text-xs text-[#DC2626]">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-password">Password</Label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="pr-10"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#71717A] transition-colors hover:text-[#09090B]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-[#DC2626]">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-confirm">Confirm password</Label>
          <Input
            id="signup-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            {...register('confirm_password')}
          />
          {errors.confirm_password && (
            <p className="text-xs text-[#DC2626]">{errors.confirm_password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isSupabaseConfigured}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#09090B] text-sm font-medium text-white transition-all hover:bg-[#18181B] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#D4D4D8] disabled:text-[#52525B]"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{isSubmitting ? 'Creating account…' : 'Create account'}</span>
        </button>
      </form>
    </AuthCardShell>
  );
}

const resetRequestSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

const resetUpdateSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters long.'),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  });

export function ResetPasswordPage() {
  const { passwordRecovery, clearPasswordRecovery } = useApp();
  const navigate = useNavigate();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const reqForm = useForm<z.infer<typeof resetRequestSchema>>({
    resolver: zodResolver(resetRequestSchema),
    defaultValues: { email: '' },
  });

  const updForm = useForm<z.infer<typeof resetUpdateSchema>>({
    resolver: zodResolver(resetUpdateSchema),
    defaultValues: { password: '', confirm_password: '' },
  });

  const onRequestReset = async (values: z.infer<typeof resetRequestSchema>) => {
    setServerError(null);
    if (!isSupabaseConfigured || !supabase) {
      setServerError('Authentication backend is not configured on this deployment.');
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(values.email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setServerError(mapAuthError(error.message));
      return;
    }

    setSentTo(values.email.trim());
  };

  const onUpdatePassword = async (values: z.infer<typeof resetUpdateSchema>) => {
    setServerError(null);
    if (!supabase) return;

    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setServerError(mapAuthError(error.message));
      return;
    }

    clearPasswordRecovery();
    navigate('/dashboard', { replace: true });
  };

  if (passwordRecovery) {
    return (
      <AuthCardShell
        title="Set a new password"
        subtitle="Choose a strong password for your BrainCells ID."
        footer={
          <Link to="/login" className="text-[#2563EB] hover:underline">
            Back to sign in
          </Link>
        }
      >
        <form onSubmit={updForm.handleSubmit(onUpdatePassword)} noValidate className="space-y-4">
          {serverError && (
            <div role="alert" className="flex items-start gap-2 rounded-[12px] border border-[#DC2626]/30 bg-[#DC2626]/6 p-3 text-xs text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
              <span>{serverError}</span>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              {...updForm.register('password')}
            />
            {updForm.formState.errors.password && (
              <p className="text-xs text-[#DC2626]">{updForm.formState.errors.password.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-new-password">Confirm new password</Label>
            <Input
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your new password"
              {...updForm.register('confirm_password')}
            />
            {updForm.formState.errors.confirm_password && (
              <p className="text-xs text-[#DC2626]">
                {updForm.formState.errors.confirm_password.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={updForm.formState.isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#09090B] text-sm font-medium text-white hover:bg-[#18181B] disabled:bg-[#D4D4D8]"
          >
            {updForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{updForm.formState.isSubmitting ? 'Updating…' : 'Update password'}</span>
          </button>
        </form>
      </AuthCardShell>
    );
  }

  return (
    <AuthCardShell
      title="Reset password"
      subtitle="Enter your account email and we will send a recovery link."
      footer={
        <Link to="/login" className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
      }
    >
      {sentTo ? (
        <div className="flex flex-col items-center space-y-4 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#059669]/12 text-[#059669]">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <p className="text-xs leading-relaxed text-[#52525B]">
            If an account exists for <strong className="text-[#09090B]">{sentTo}</strong>, a
            password recovery link has been sent.
          </p>
        </div>
      ) : (
        <form onSubmit={reqForm.handleSubmit(onRequestReset)} noValidate className="space-y-4">
          {serverError && (
            <div role="alert" className="flex items-start gap-2 rounded-[12px] border border-[#DC2626]/30 bg-[#DC2626]/6 p-3 text-xs text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
              <span>{serverError}</span>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="reset-email">Email</Label>
            <Input
              id="reset-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              {...reqForm.register('email')}
            />
            {reqForm.formState.errors.email && (
              <p className="text-xs text-[#DC2626]">{reqForm.formState.errors.email.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={reqForm.formState.isSubmitting || !isSupabaseConfigured}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#09090B] text-sm font-medium text-white hover:bg-[#18181B] disabled:bg-[#D4D4D8] disabled:text-[#52525B]"
          >
            {reqForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{reqForm.formState.isSubmitting ? 'Sending link…' : 'Send reset link'}</span>
          </button>
        </form>
      )}
    </AuthCardShell>
  );
}
