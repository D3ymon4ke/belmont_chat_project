'use client';

import React from 'react';
import { MessageSquare, User as UserIcon, LogOut, ShieldCheck, Sparkles } from 'lucide-react';
import { Profile } from '@/types/chat';

interface NavbarProps {
  currentProfile: Profile | null;
  onlineCount: number;
  onOpenProfile: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentProfile,
  onlineCount,
  onOpenProfile,
  onLogout,
}) => {
  return (
    <header className="h-16 glass-panel border-b border-white/10 px-4 md:px-6 flex items-center justify-between select-none z-20">
      {/* Logo & Status */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
          <MessageSquare className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-white flex items-center gap-1.5 leading-none">
            Belmont Realtime <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          </h1>
          <div className="flex items-center space-x-2 mt-1">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs text-gray-400">
              {onlineCount} {onlineCount === 1 ? 'usuário online' : 'usuários online'}
            </span>
          </div>
        </div>
      </div>

      {/* User Actions */}
      <div className="flex items-center space-x-3">
        {currentProfile && (
          <button
            onClick={onOpenProfile}
            className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-sm group"
          >
            <img
              src={currentProfile.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentProfile.id}`}
              alt={currentProfile.username}
              className="w-7 h-7 rounded-full object-cover ring-2 ring-brand-500/50"
            />
            <span className="font-medium text-gray-200 group-hover:text-white max-w-[120px] truncate hidden sm:inline">
              {currentProfile.display_name || currentProfile.username}
            </span>
          </button>
        )}

        <button
          onClick={onLogout}
          title="Sair da conta"
          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
