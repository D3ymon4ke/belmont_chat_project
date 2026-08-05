'use client';

import React, { useState } from 'react';
import { X, Search, MessageSquare, Shield, CheckCircle2 } from 'lucide-react';
import { Profile } from '@/types/chat';

interface UserListModalProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: Profile[];
  currentUserId: string;
  onlineUserIds: Set<string>;
  onSelectUser: (user: Profile) => void;
}

export const UserListModal: React.FC<UserListModalProps> = ({
  isOpen,
  onClose,
  profiles,
  currentUserId,
  onlineUserIds,
  onSelectUser,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const otherProfiles = profiles.filter((p) => p.id !== currentUserId);
  const filtered = otherProfiles.filter(
    (p) =>
      p.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.display_name && p.display_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md glass-panel rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-brand-400" />
            <h3 className="font-bold text-white text-base">Iniciar Nova Conversa</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-white/10">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou username..."
              className="w-full pl-9 pr-3 py-2 rounded-xl glass-input text-sm"
              autoFocus
            />
          </div>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              Nenhum usuário encontrado.
            </div>
          ) : (
            filtered.map((user) => {
              const isOnline = onlineUserIds.has(user.id);
              return (
                <button
                  key={user.id}
                  onClick={() => {
                    onSelectUser(user);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition-all text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <img
                        src={user.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.id}`}
                        alt={user.username}
                        className="w-10 h-10 rounded-full object-cover border border-white/10"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-dark-900 ${
                          isOnline ? 'bg-emerald-500' : 'bg-gray-500'
                        }`}
                      />
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-gray-200 group-hover:text-white flex items-center gap-1.5">
                        {user.display_name || user.username}
                        <span className="text-xs text-gray-400 font-normal">@{user.username}</span>
                      </div>
                      <div className="text-xs text-gray-400 truncate max-w-[200px]">
                        {user.status_message || (isOnline ? 'Online agora' : 'Offline')}
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-medium text-brand-400 group-hover:text-brand-300 bg-brand-500/10 px-3 py-1.5 rounded-lg border border-brand-500/20">
                    Mensagem
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
