import { ETalkLogo } from '../common/ETalkLogo';
import {
  Zap,
  ShieldCheck,
  Radio,
  Sparkles,
  CheckCheck,
  Flame,
  Heart,
  Rocket,
  Users
} from 'lucide-react';

export const AuthShowcasePanel = () => {
  return (
    <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between p-10 xl:p-14 bg-gradient-to-br from-[#040C16] via-[#071728] to-[#0A2239] text-white overflow-hidden border-r border-[#12253B]">
      {/* Ambient background glows */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-teal-400/10 rounded-full blur-2xl pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10">
        <div className="flex items-center space-x-3.5 mb-5">
          <ETalkLogo size="md" className="shadow-teal" />
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-black tracking-tight nordic-text-gradient">
                E-Talk
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 uppercase tracking-wider">
                Real-Time
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Instant messaging & team presence
            </p>
          </div>
        </div>

        <h2 className="text-3xl xl:text-4xl font-black tracking-tight text-white leading-tight mt-6">
          Connect your team with <span className="nordic-text-gradient">lightning speed</span>.
        </h2>
        <p className="text-sm text-slate-300/80 mt-3 max-w-md leading-relaxed">
          Experience ultra-responsive conversations, live presence radar, and instant message delivery across all your devices.
        </p>
      </div>

      {/* Center Interactive Mock Chat Preview */}
      <div className="relative z-10 my-8">
        <div className="relative rounded-3xl bg-[#0B1A2C]/85 border border-teal-500/25 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          {/* Header of mock chat */}
          <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-800/80">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                  alt="Suriya Sivakumar"
                  className="w-9 h-9 rounded-xl object-cover ring-2 ring-teal-500/40"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B1A2C] animate-pulse" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <span>Suriya Sivakumar</span>
                  <span className="text-[10px] text-teal-400 font-normal">Team Lead</span>
                </h4>
                <span className="text-[10px] text-emerald-400 font-medium">Active in E-Talk now</span>
              </div>
            </div>

            <div className="flex items-center space-x-1 text-[11px] font-semibold text-teal-400 bg-teal-950/60 px-2.5 py-1 rounded-full border border-teal-500/30">
              <Radio className="w-3 h-3 text-teal-400 animate-pulse" />
              <span>Radar Live</span>
            </div>
          </div>

          {/* Messages Flow */}
          <div className="space-y-3">
            {/* Incoming message */}
            <div className="flex items-start space-x-2.5">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                alt="Suriya"
                className="w-6 h-6 rounded-lg object-cover mt-1"
              />
              <div className="max-w-[82%]">
                <div className="p-3 rounded-2xl rounded-tl-sm bg-[#12253D] text-slate-100 text-xs shadow-sm border border-slate-700/40 leading-relaxed">
                  Hey team! The real-time presence radar and instant message sync are live 🚀✨
                </div>
                <div className="flex items-center space-x-1.5 mt-1 ml-1">
                  <span className="text-[10px] text-slate-400">10:42 AM</span>
                  <div className="flex items-center space-x-1 bg-[#162D4A] px-1.5 py-0.5 rounded-full border border-slate-700/60 text-[10px]">
                    <Flame className="w-2.5 h-2.5 text-amber-400" />
                    <span className="text-slate-300 font-semibold">4</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Outgoing message */}
            <div className="flex items-start justify-end space-x-2">
              <div className="max-w-[85%]">
                <div className="p-3 rounded-2xl rounded-tr-sm nordic-gradient text-white text-xs shadow-teal leading-relaxed font-medium">
                  Confirmed! Sub-millisecond WebSocket delivery is working flawlessly ⚡
                </div>
                <div className="flex items-center justify-end space-x-1 mt-1 mr-1">
                  <span className="text-[10px] text-slate-400">10:43 AM</span>
                  <CheckCheck className="w-3.5 h-3.5 text-teal-400" />
                </div>
              </div>
            </div>

            {/* Live typing pill */}
            <div className="flex items-center space-x-2 text-[11px] text-teal-300/90 pl-1 pt-1">
              <span className="flex space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
              <span className="italic">Vijay is typing a response…</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Highlights */}
      <div className="relative z-10 pt-4 border-t border-slate-800/80">
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-2xl bg-[#091728]/70 border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center space-x-1.5 text-teal-400 mb-1">
              <Zap className="w-3.5 h-3.5" />
              <span className="text-[11px] font-bold text-white">Instant</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              WebSocket low-latency delivery
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#091728]/70 border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center space-x-1.5 text-cyan-400 mb-1">
              <Radio className="w-3.5 h-3.5" />
              <span className="text-[11px] font-bold text-white">Radar</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Live presence & active typing
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#091728]/70 border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center space-x-1.5 text-emerald-400 mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="text-[11px] font-bold text-white">Encrypted</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Secure sessions & tokens
            </p>
          </div>
        </div>

        {/* Teammates online badge */}
        <div className="flex items-center justify-between mt-4 px-1">
          <div className="flex items-center -space-x-2">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt="User"
              className="w-6 h-6 rounded-full ring-2 ring-[#071728] object-cover"
            />
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
              alt="User"
              className="w-6 h-6 rounded-full ring-2 ring-[#071728] object-cover"
            />
            <img
              src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80"
              alt="User"
              className="w-6 h-6 rounded-full ring-2 ring-[#071728] object-cover"
            />
            <div className="w-6 h-6 rounded-full bg-teal-600 text-[9px] font-black text-white flex items-center justify-center ring-2 ring-[#071728]">
              +12
            </div>
          </div>
          <span className="text-[11px] text-slate-400 font-medium flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Active team members online</span>
          </span>
        </div>
      </div>
    </div>
  );
};
