import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../common/ThemeToggle';
import { ETalkLogo } from '../common/ETalkLogo';
import {
  Lock,
  Mail,
  User,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  Smile,
  Dices,
  X
} from 'lucide-react';

const PRESET_ROLES = [
  'Product Designer 🎨',
  'Systems Engineer ⚛️',
  'Operations Lead 🚀',
  'Security Lead 🛡️'
];

export const Register = ({ onToggleMode }) => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('Available');
  const [avatarSeed, setAvatarSeed] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dynamic Avatar URL computed from name or randomized seed
  const effectiveSeed = avatarSeed || name.trim() || 'ETalk';
  const dynamicAvatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(
    effectiveSeed
  )}`;

  const handleRandomizeAvatar = () => {
    const randomWords = ['Pulse', 'Nova', 'Cyber', 'Arctic', 'Blaze', 'Quantum', 'Pixel', 'Echo'];
    const randomSeed = `${randomWords[Math.floor(Math.random() * randomWords.length)]}_${Math.floor(
      Math.random() * 999
    )}`;
    setAvatarSeed(randomSeed);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const cleanEmail = email.toLowerCase().trim();
      const userData = {
        name: name.trim(),
        email: cleanEmail,
        password,
        bio: bio.trim() || 'Available',
        avatar: dynamicAvatar
      };

      // 1. Register with backend
      const registered = await register(userData);

      // 2. Persist in localStorage for subsequent logins & switcher
      try {
        if (registered?.id) {
          localStorage.setItem('etalk_last_registered_id', registered.id);
          localStorage.setItem('etalk_last_registered_email', cleanEmail);
        }
        const storedUsers = JSON.parse(localStorage.getItem('etalk_registered_users') || '[]');
        const updatedUsers = [
          ...storedUsers.filter((u) => u.email?.toLowerCase().trim() !== cleanEmail),
          {
            ...userData,
            id: registered?.id,
            registeredAt: new Date().toISOString()
          }
        ];
        localStorage.setItem('etalk_registered_users', JSON.stringify(updatedUsers));
      } catch (storageErr) {
        console.warn('Failed to save to localStorage:', storageErr);
      }

      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-full w-full flex flex-col justify-between overflow-x-hidden overflow-y-auto bg-[#F4F8FA] dark:bg-[#060D15] text-[#0F2438] dark:text-[#F1F7FB] transition-colors duration-300 py-3 px-4">
      {/* Dynamic Aurora Ambient Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-teal-500/15 dark:bg-teal-500/10 blur-[120px] animate-aurora-1" />
        <div className="absolute top-1/3 -left-32 w-[500px] h-[500px] rounded-full bg-cyan-500/15 dark:bg-cyan-500/10 blur-[130px] animate-aurora-2" />
        <div className="absolute -bottom-32 right-1/4 w-[420px] h-[420px] rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-[110px] animate-aurora-3" />
        <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
      </div>

      {/* Top Bar with Brand and ThemeToggle Only (No websocket live) */}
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

      {/* Center Register Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-2 sm:py-3">
        <div className="w-full max-w-[430px]">
          {/* Segmented Tab Switcher */}
          <div className="flex items-center p-0.5 mb-2.5 bg-white/80 dark:bg-[#0A1624]/80 border border-slate-200/80 dark:border-[#19324C] rounded-xl backdrop-blur-xl shadow-xs">
            <Link
              to="/login"
              onClick={onToggleMode}
              className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition text-center hover:bg-slate-100/50 dark:hover:bg-slate-800/40 cursor-pointer"
            >
              Sign In
            </Link>
            <button
              type="button"
              className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-teal-600 to-teal-700 dark:from-teal-500 dark:to-cyan-600 shadow-teal transition cursor-default text-center"
            >
              Create Account
            </button>
          </div>

          {/* Master Glass Bento Card */}
          <div className="relative rounded-2xl bg-white/85 dark:bg-[#091522]/90 border border-slate-200/90 dark:border-[#18314A] shadow-[0_12px_40px_rgba(0,0,0,0.06)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.5)] backdrop-blur-2xl p-4 sm:p-5 overflow-hidden">
            {/* Top Accent Gradient Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-cyan-400 to-emerald-400" />

            {/* Header Title */}
            <div className="mb-3 text-center sm:text-left">
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white">
                Create your account
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Connect and collaborate with your team seamlessly.
              </p>
            </div>

            {/* Compact Dynamic Avatar Studio */}
            <div className="flex items-center space-x-2.5 mb-3 p-2 rounded-xl bg-slate-50 dark:bg-[#0E1C2B] border border-slate-200 dark:border-[#19324C]">
              <img
                src={dynamicAvatar}
                alt="Dynamic Avatar"
                className="w-9 h-9 rounded-lg bg-teal-500/10 p-0.5 ring-1.5 ring-teal-500/30 object-contain shadow-xs flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-1 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  <Sparkles className="w-3 h-3 text-teal-500" />
                  <span>Dynamic Avatar</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Seed: {effectiveSeed}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRandomizeAvatar}
                className="px-2 py-1 rounded-lg bg-white dark:bg-[#15273C] hover:bg-slate-100 dark:hover:bg-[#1B324D] border border-slate-200 dark:border-[#223E5E] text-[10px] font-bold text-teal-700 dark:text-teal-300 flex items-center space-x-1 transition cursor-pointer shadow-xs"
                title="Shuffle avatar"
              >
                <Dices className="w-3 h-3" />
                <span>Shuffle</span>
              </button>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mb-2.5 p-2 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 rounded-xl text-xs text-rose-600 dark:text-rose-300 font-semibold flex items-center space-x-1.5">
                <X className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    required
                    id="register-name-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full bg-slate-50 dark:bg-[#0F1E2E] border border-slate-200 dark:border-[#19324C] rounded-xl py-1.5 pl-9 pr-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="email"
                    required
                    id="register-email-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full bg-slate-50 dark:bg-[#0F1E2E] border border-slate-200 dark:border-[#19324C] rounded-xl py-1.5 pl-9 pr-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    id="register-password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full bg-slate-50 dark:bg-[#0F1E2E] border border-slate-200 dark:border-[#19324C] rounded-xl py-1.5 pl-9 pr-9 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-xs"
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

              {/* Status / Role with Quick Chips */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-0.5">
                  Role / Status
                </label>
                <div className="relative mb-1.5">
                  <Smile className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <input
                    type="text"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Product Designer 🎨"
                    className="w-full bg-slate-50 dark:bg-[#0F1E2E] border border-slate-200 dark:border-[#19324C] rounded-xl py-1.5 pl-9 pr-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all shadow-xs"
                  />
                </div>

                {/* 1-Click Role Chips */}
                <div className="flex flex-wrap gap-1">
                  {PRESET_ROLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setBio(role)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition cursor-pointer border ${
                        bio === role
                          ? 'bg-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-500/40'
                          : 'bg-slate-100 dark:bg-[#122233] text-slate-600 dark:text-slate-400 border-slate-200/60 dark:border-[#19334D] hover:text-teal-600 dark:hover:text-teal-300'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                id="submit-register-btn"
                disabled={loading}
                className="w-full mt-1.5 py-2.5 px-4 rounded-xl nordic-gradient-btn text-white font-bold text-xs sm:text-sm shadow-teal flex items-center justify-center space-x-1.5 transition transform hover:-translate-y-0.5 cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'Creating Profile…' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Bottom Login Switch Link */}
            <div className="mt-2.5 text-center text-xs text-slate-500 dark:text-slate-400 font-medium">
              Already have an account?{' '}
              <Link
                to="/login"
                onClick={onToggleMode}
                className="font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer ml-1 inline-flex items-center"
              >
                <span>Sign In</span>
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
