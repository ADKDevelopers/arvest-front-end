import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ArvestCartLogo } from '../../components/ui/ArvestCartLogo';

const loginSchema = z.object({
  email: z.string().email('Enter a valid work email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

const AuthShell: React.FC<{ children: React.ReactNode; title: string; subtitle: string }> = ({
  children,
  title,
  subtitle,
}) => (
  <div className="flex min-h-screen bg-[#F7F8F3]">
    {/* Left Brand Panel */}
    <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#174D35] p-12 text-white lg:flex">
      <div className="relative z-10 flex items-center gap-3">
        <ArvestCartLogo size={44} />
        <div>
          <p className="font-display text-xl font-bold">ArvestCart</p>
          <p className="text-xs font-medium tracking-widest text-[#B7E66B] uppercase">
            Operations Control
          </p>
        </div>
      </div>

      <div className="relative z-10 max-w-md space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-[#B7E66B]">
          Farm-to-Consumer Fresh Network
        </span>
        <h2 className="font-display text-4xl leading-tight font-bold">
          Freshness from local farms, orchestrated in real time.
        </h2>
        <p className="text-sm leading-relaxed text-white/75">
          Manage daily harvests, perishable vegetable inventory, farmer payouts, delivery
          partners, and customer orders from one unified operations suite.
        </p>

        <div className="grid grid-cols-3 gap-4 pt-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="font-display text-2xl font-bold text-[#B7E66B]">140+</p>
            <p className="mt-1 text-xs text-white/70">Partner Farms</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="font-display text-2xl font-bold text-[#B7E66B]">35 min</p>
            <p className="mt-1 text-xs text-white/70">Avg. Delivery</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="font-display text-2xl font-bold text-[#B7E66B]">98.4%</p>
            <p className="mt-1 text-xs text-white/70">Freshness SLA</p>
          </div>
        </div>
      </div>

      <p className="relative z-10 text-xs text-white/50">
        © 2026 ArvestCart Agro Fresh Pvt. Ltd. • Internal Operations Portal
      </p>

      {/* Subtle geometric accent */}
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-[#2E8B57]/30 blur-3xl" />
    </div>

    {/* Right Form Panel */}
    <div className="flex flex-1 flex-col items-center justify-center p-4 sm:p-8 lg:p-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl border border-[#E6EBE5] bg-white p-5 shadow-xl shadow-[#17251D]/5 sm:p-8"
      >
        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
          <ArvestCartLogo size={36} />
          <span className="font-display text-lg font-bold text-[#174D35]">ArvestCart</span>
        </div>

        <h1 className="font-display text-2xl font-bold text-[#17251D]">{title}</h1>
        <p className="mt-1 text-sm text-[#718078]">{subtitle}</p>

        <div className="mt-6">{children}</div>
      </motion.div>
    </div>
  </div>
);

export const LoginPage: React.FC = () => {
  const { currentUser, login, loginAsRole } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@arvestcart.in',
      password: 'arvest123',
      rememberMe: true,
    },
  });

  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (data: LoginForm) => {
    setAuthError(null);
    const res = await login(data.email, data.password);
    if (!res.ok) {
      setAuthError(res.error || 'Authentication failed');
      return;
    }
    navigate('/');
  };

  return (
    <AuthShell
      title="Sign in to Operations"
      subtitle="Enter your ArvestCart Admin or Supervisor credentials."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {authError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-[#D94C4C]">
            {authError}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#17251D]">Work Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#718078]" />
            <input
              type="email"
              {...register('email')}
              placeholder="admin@arvestcart.in"
              className="h-11 w-full rounded-xl border border-[#E6EBE5] bg-[#F7F8F3]/60 pr-4 pl-10 text-sm text-[#17251D] focus:border-[#174D35] focus:bg-white focus:ring-2 focus:ring-[#174D35]/10 focus:outline-none"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-[#D94C4C]">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#17251D]">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#718078]" />
            <input
              type={showPassword ? 'text' : 'password'}
              {...register('password')}
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-[#E6EBE5] bg-[#F7F8F3]/60 pr-10 pl-10 text-sm text-[#17251D] focus:border-[#174D35] focus:bg-white focus:ring-2 focus:ring-[#174D35]/10 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-[#718078] hover:text-[#17251D]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-[#D94C4C]">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#718078]">
            <input
              type="checkbox"
              {...register('rememberMe')}
              className="h-4 w-4 rounded border-[#E6EBE5] accent-[#174D35]"
            />
            Remember me
          </label>
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-[#174D35] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#174D35] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#123D2A] disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      {/* Role-Based Quick Demo Access */}
      <div className="mt-6 border-t border-[#E6EBE5] pt-5">
        <p className="mb-3 text-center text-[11px] font-semibold tracking-wider text-[#718078] uppercase">
          Demo Role Quick Access
        </p>
        <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setValue('email', 'admin@arvestcart.in');
              loginAsRole('admin');
              navigate('/');
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E6EBE5] bg-[#F7F8F3] px-3 py-2.5 text-xs font-semibold text-[#174D35] transition-colors hover:border-[#174D35] hover:bg-white"
          >
            <ShieldCheck className="h-4 w-4" />
            Demo Admin
          </button>
          <button
            type="button"
            onClick={() => {
              setValue('email', 'supervisor@arvestcart.in');
              loginAsRole('supervisor');
              navigate('/');
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E6EBE5] bg-[#F7F8F3] px-3 py-2.5 text-xs font-semibold text-[#2E8B57] transition-colors hover:border-[#2E8B57] hover:bg-white"
          >
            <UserCheck className="h-4 w-4" />
            Demo Supervisor
          </button>
        </div>
      </div>
    </AuthShell>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Please enter a valid registered email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll send a secure reset link to your registered work email."
    >
      {submitted ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#2E8B57]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-[#17251D]">
            Reset instructions have been sent to <span className="font-semibold">{email}</span>.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Link
              to="/reset-password"
              className="flex h-10 items-center justify-center rounded-xl bg-[#174D35] text-xs font-semibold text-white hover:bg-[#123D2A]"
            >
              Simulate Reset Link
            </Link>
            <Link
              to="/login"
              className="flex h-10 items-center justify-center gap-1.5 text-xs font-semibold text-[#718078] hover:text-[#17251D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#17251D]">
              Registered Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@arvestcart.in"
              className="h-11 w-full rounded-xl border border-[#E6EBE5] bg-[#F7F8F3]/60 px-4 text-sm focus:border-[#174D35] focus:bg-white focus:outline-none"
            />
            {error && <p className="mt-1 text-xs text-[#D94C4C]">{error}</p>}
          </div>
          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-[#174D35] text-sm font-semibold text-white hover:bg-[#123D2A]"
          >
            Send Reset Link
          </button>
          <Link
            to="/login"
            className="flex items-center justify-center gap-1.5 pt-2 text-xs font-semibold text-[#718078] hover:text-[#17251D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
          </Link>
        </form>
      )}
    </AuthShell>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const strength =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const strengthLabel = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'][strength];
  const strengthColor = ['bg-stone-200', 'bg-[#D94C4C]', 'bg-[#E7A83E]', 'bg-[#2E8B57]', 'bg-[#174D35]'][
    strength
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    showToast({ title: 'Password updated successfully', variant: 'success' });
    navigate('/login');
  };

  return (
    <AuthShell title="Create new password" subtitle="Choose a strong password for your account.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-[#D94C4C]">
            {error}
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#17251D]">New Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className="h-11 w-full rounded-xl border border-[#E6EBE5] bg-[#F7F8F3]/60 px-4 text-sm focus:border-[#174D35] focus:bg-white focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {[1, 2, 3, 4].map((lvl) => (
                <div
                  key={lvl}
                  className={`h-1.5 flex-1 rounded-full ${
                    strength >= lvl ? strengthColor : 'bg-[#E6EBE5]'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] font-medium text-[#718078]">{strengthLabel}</span>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#17251D]">
            Confirm Password
          </label>
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter password"
            className="h-11 w-full rounded-xl border border-[#E6EBE5] bg-[#F7F8F3]/60 px-4 text-sm focus:border-[#174D35] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="h-11 w-full rounded-xl bg-[#174D35] text-sm font-semibold text-white hover:bg-[#123D2A]"
        >
          Update Password
        </button>
      </form>
    </AuthShell>
  );
};

export const SuperAdminLoginPage: React.FC = () => {
  const { currentUser, login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (currentUser?.role === 'super_admin') {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok || res.user?.role !== 'super_admin') {
      setError('Invalid platform administrator credentials.');
      return;
    }
    navigate('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F3D2B] p-4">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <ArvestCartLogo size={40} />
          <div>
            <p className="font-display text-lg font-bold text-[#174D35]">ArvestCart Platform</p>
            <p className="text-[11px] font-semibold tracking-wider text-[#2E8B57] uppercase">
              Restricted Platform Access
            </p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-[#D94C4C]">
              {error}
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17251D]">Platform Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#E6EBE5] px-3.5 text-sm focus:border-[#174D35] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#17251D]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#E6EBE5] px-3.5 text-sm focus:border-[#174D35] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center rounded-xl bg-[#174D35] text-sm font-semibold text-white hover:bg-[#123D2A] disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Sign In to Platform Console'}
          </button>
        </form>
      </div>
    </div>
  );
};
