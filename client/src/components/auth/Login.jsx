import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../common/ThemeToggle';
import { ETalkLogo } from '../common/ETalkLogo';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  UserPlus,
  X,
  Check,
  Copy,
  CheckCheck,
  Sparkles
} from 'lucide-react';

export const Login = ({ onToggleMode }) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(false);
  const [highlightFields, setHighlightFields] = useState(false);

  // Auto-dismiss toast after 7 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 7000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Copy credentials and populate the form input fields
  const handleCopyAndFillAdmin = async (e) => {
    if (e) e.preventDefault();
    setEmail('admin@example.com');
    setPassword('password123');
    setError(null);
    setToast(null);
    setCopied(true);
    setHighlightFields(true);

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText('admin@example.com');
      }
    } catch (clipErr) {
      // Clipboard fallback
    }

    setTimeout(() => {
      setCopied(false);
    }, 2400);

    setTimeout(() => {
      setHighlightFields(false);
    }, 1800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setToast(null);

    const cleanEmail = email.toLowerCase().trim();

    // Check 1: Is user the Demo Admin?
    const isAdmin = cleanEmail === 'admin@example.com';

    // Check 2: Is user registered in localStorage?
    let registeredUsers = [];
    try {
      registeredUsers = JSON.parse(localStorage.getItem('etalk_registered_users') || '[]');
    } catch (err) {
      registeredUsers = [];
    }

    const registeredUser = registeredUsers.find(
      (u) => u.email?.toLowerCase().trim() === cleanEmail
    );

    // If neither Demo Admin nor registered user -> Reject and show toast
    if (!isAdmin && !registeredUser) {
      setToast({
        title: 'Account Not Found',
        message: 'Only the demo admin and registered users can log in. Please go to the Sign Up page to create an account.',
        actionText: 'Go to Sign Up Page',
        actionUrl: '/register'
      });
      setError('Account not found. Please sign up to create an account first.');
      return;
    }

    // If registered user in localStorage, verify password
    if (registeredUser && registeredUser.password !== password) {
      setError('Incorrect password for this registered account.');
      return;
    }

    // If demo admin, verify password
    if (isAdmin && password !== 'password123') {
      setError('Incorrect password for Demo Admin.');
      return;
    }

    setLoading(true);
    try {
      await login(cleanEmail, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-full w-full flex flex-col justify-between overflow-x-hidden overflow-y-auto bg-[#F4F8FA] dark:bg-[#060D15] text-[#0F2438] dark:text-[#F1F7FB] transition-colors duration-300 py-3 px-4">
      {/* Dynamic Aurora Ambient Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-teal-500/15 dark:bg-teal-500/10 blur-[120px] animate-aurora-1" />
        <div className="absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full bg-cyan-500/15 dark:bg-cyan-500/10 blur-[130px] animate-aurora-2" />
        <div className="absolute -bottom-32 left-1/4 w-[420px] h-[420px] rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-[110px] animate-aurora-3" />
        <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
      </div>

      {/* Floating Toast for Unregistered Users */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm w-[90vw] animate-slide-up p-3.5 rounded-2xl bg-white/95 dark:bg-[#0C1824]/95 border border-brand-400 dark:border-brand-500/60 shadow-2xl backdrop-blur-xl flex flex-col space-y-2.5">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-2.5">
              <div className="p-1.5 rounded-xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 flex-shrink-0 mt-0.5">
                <UserPlus className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {toast.title}
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-[#7E9DB8] leading-relaxed mt-0.5">
                  {toast.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 flex-shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setToast(null);
              navigate(toast.actionUrl);
            }}
            className="w-full py-2 px-3 rounded-xl nordic-gradient-btn text-xs font-bold text-white flex items-center justify-center space-x-1.5 cursor-pointer shadow-teal"
          >
            <span>{toast.actionText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Bar with Brand and ThemeToggle Only (Removed websocket live) */}
      <header className="relative z-20 w-full max-w-5xl mx-auto flex items-center justify-between py-1 sm:py-2">
        <div className="flex items-center space-x-2.5">
          <ETalkLogo size="sm" withGlow={true} />
          <div className="flex items-center space-x-1.5">
            <span className="text-base sm:text-lg font-black tracking-tight nordic-text-gradient">
              E-Talk
            </span>
            <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-md bg-teal-500/15 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 border border-teal-500/30">
              v2.4
            </span>
          </div>
        </div>

        {/* Theme Switcher Only */}
        <div className="bg-white/80 dark:bg-[#0D1B2A]/80 border border-slate-200/80 dark:border-[#1E354F] rounded-xl p-0.5 shadow-xs backdrop-blur-md">
          <ThemeToggle />
        </div>
      </header>

      {/* Center Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-2 sm:py-4">
        <div className="w-full max-w-[430px]">
          {/* Compact Segmented Tab Switcher */}
          <div className="flex items-center p-0.5 mb-3 bg-white/80 dark:bg-[#0A1624]/80 border border-slate-200/80 dark:border-[#19324C] rounded-xl backdrop-blur-xl shadow-xs">
            <button
              type="button"
              className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-teal-700 dark:from-teal-500 dark:to-cyan-600 shadow-teal transition cursor-default text-center"
            >
              Sign In
            </button>
            <Link
              to="/register"
              onClick={onToggleMode}
              className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition text-center hover:bg-slate-100/50 dark:hover:bg-slate-800/40 cursor-pointer"
            >
              Create Account
            </Link>
          </div>

          {/* Master Glass Bento Card */}
          <div className="relative rounded-2xl bg-white/85 dark:bg-[#091522]/90 border border-slate-200/90 dark:border-[#18314A] shadow-[0_12px_40px_rgba(0,0,0,0.06)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.5)] backdrop-blur-2xl p-5 sm:p-6 overflow-hidden">
            {/* Top Accent Gradient Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-cyan-400 to-emerald-400" />

            {/* Header Title */}
            <div className="mb-4 text-center sm:text-left">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Welcome back
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Connect and collaborate with your team.
              </p>
            </div>

            {/* SLEEK COMPACT DEMO ADMIN CARD (COPY TO FILL ONLY, NO INSTANT LOGIN) */}
            <div className="relative mb-3.5 rounded-xl bg-gradient-to-br from-teal-500/10 via-cyan-500/5 to-slate-100/60 dark:from-teal-950/40 dark:via-cyan-950/25 dark:to-[#0C1A29] border border-teal-500/35 dark:border-teal-500/40 p-3 shadow-xs">
              {/* Profile & Credentials Row */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center space-x-2.5 min-w-0">
                  <div className="relative flex-shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
                      alt="Demo Admin"
                      className="w-8 h-8 rounded-lg object-cover ring-1.5 ring-teal-500/50 bg-white dark:bg-[#0B1724]"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-1.5 ring-white dark:ring-[#091522]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        Demo Admin
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 flex-shrink-0" />
                    </div>
                    <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      <span>admin@example.com</span>
                      <span>•</span>
                      <span>password123</span>
                    </div>
                  </div>
                </div>

                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-teal-500/20 text-teal-700 dark:text-teal-300 uppercase tracking-wider border border-teal-500/30 flex-shrink-0">
                  Verified
                </span>
              </div>

              {/* Dedicated Full-Width "Copy to Fill" Button */}
              <button
                type="button"
                id="copy-to-fill-btn"
                onClick={handleCopyAndFillAdmin}
                className={`w-full py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center space-x-1.5 transition-all duration-200 cursor-pointer border shadow-xs ${
                  copied
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                    : 'bg-teal-600 hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-400 text-white border-teal-600 dark:border-teal-500 shadow-teal hover:shadow-teal-glow'
                }`}
                title="Click to copy and automatically fill the email and password inputs"
              >
                {copied ? (
                  <>
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-300" />
                    <span>Credentials Copied & Auto-Filled!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy to Fill</span>
                  </>
                )}
              </button>
            </div>

            {/* Compact Divider */}
            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-slate-200 dark:border-slate-800/80 w-full" />
              <span className="bg-white dark:bg-[#091522] px-2.5 text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 absolute">
                Or Continue With Email
              </span>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-3 p-2.5 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 rounded-xl text-xs text-rose-600 dark:text-rose-300 font-semibold flex items-center space-x-1.5">
                <X className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="email"
                    required
                    id="email-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`w-full bg-slate-50 dark:bg-[#0F1E2E] border rounded-xl py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-xs ${
                      highlightFields
                        ? 'input-autofill-glow ring-2 ring-teal-400 bg-teal-50/50 dark:bg-teal-950/30'
                        : 'border-slate-200 dark:border-[#19324C]'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleCopyAndFillAdmin}
                    className="text-[10px] font-semibold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                  >
                    Auto-fill demo?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    id="password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className={`w-full bg-slate-50 dark:bg-[#0F1E2E] border rounded-xl py-2 pl-9 pr-9 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-xs ${
                      highlightFields
                        ? 'input-autofill-glow ring-2 ring-teal-400 bg-teal-50/50 dark:bg-teal-950/30'
                        : 'border-slate-200 dark:border-[#19324C]'
                    }`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                id="submit-login-btn"
                disabled={loading}
                className="w-full mt-1.5 py-2.5 px-4 rounded-xl nordic-gradient-btn text-white font-bold text-xs sm:text-sm shadow-teal flex items-center justify-center space-x-1.5 transition transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'Authenticating…' : 'Sign In to E-Talk'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Bottom Register Switch Link */}
            <div className="mt-3.5 text-center text-xs text-slate-500 dark:text-slate-400 font-medium">
              Don’t have an account?{' '}
              <Link
                to="/register"
                onClick={onToggleMode}
                className="font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer ml-1 inline-flex items-center"
              >
                <span>Create account</span>
                <ArrowRight className="w-3 h-3 ml-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal 1-Line Footer */}
      <footer className="relative z-20 w-full py-1 text-center text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500">
        <span>E-Talk • Connect and Collaborate Across All Devices</span>
      </footer>
    </div>
  );
};
