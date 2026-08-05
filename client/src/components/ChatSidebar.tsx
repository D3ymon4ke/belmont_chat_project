'use client';

import React, { useState } from 'react';
import { Globe, MessageCircle, Users, Plus, Search, UserCheck } from 'lucide-react';
import { Profile, ChatMode, Conversation } from '@/types/chat';

interface ChatSidebarProps {
  currentMode: ChatMode;
  selectedUser: Profile | null;
  conversations: Conversation[];
  allProfiles: Profile[];
  onlineUserIds: Set<string>;
  onSelectGeneral: () => void;
  onSelectUser: (user: Profile) => void;
  onOpenUserList: () => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  currentMode,
  selectedUser,
  conversations,
  allProfiles,
  onlineUserIds,
  onSelectGeneral,
  onSelectUser,
  onOpenUserList,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredConversations = conversations.filter((c) =>
    (c.user.display_name || c.user.username)
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <aside className="w-full md:w-80 glass-panel border-r border-white/10 flex flex-col h-full select-none">
      {/* Search & New Chat Bar */}
      <div className="p-4 border-b border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-200 text-sm tracking-wide uppercase">Conversas</h2>
          <button
            onClick={onOpenUserList}
            className="flex items-center gap-1 text-xs bg-brand-600/30 hover:bg-brand-600/50 text-brand-300 border border-brand-500/30 px-2.5 py-1 rounded-md transition-all"
          >
            <Plus className="w-3.5 h-3.5" /> Novo Chat
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar bate-papo..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg glass-input text-xs"
          />
        </div>
      </div>

      {/* Main Channels List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Canai Públicos */}
        <div>
          <div className="text-[11px] font-semibold uppercase text-gray-400 px-3 mb-1.5 tracking-wider">
            Salas Públicas
          </div>
          <button
            onClick={onSelectGeneral}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all ${
              currentMode === 'general'
                ? 'bg-gradient-to-r from-brand-600/30 to-indigo-600/20 border border-brand-500/40 text-white shadow-lg shadow-brand-500/10'
                : 'hover:bg-white/5 text-gray-300'
            }`}
          >
            <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Globe className="w-5 h-5" />
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium text-sm">Chat Geral</div>
              <div className="text-xs text-gray-400 truncate">Bate-papo para todos os membros</div>
            </div>
          </button>
        </div>

        {/* Mensagens Diretas / Privadas */}
        <div>
          <div className="flex items-center justify-between px-3 mb-1.5">
            <span className="text-[11px] font-semibold uppercase text-gray-400 tracking-wider">
              Mensagens Diretas
            </span>
            <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">
              Privado
            </span>
          </div>

          {filteredConversations.length === 0 ? (
            <div className="text-center py-6 px-4">
              <MessageCircle className="w-8 h-8 text-gray-600 mx-auto mb-2 opacity-50" />
              <p className="text-xs text-gray-400">Nenhuma conversa privada aberta ainda.</p>
              <button
                onClick={onOpenUserList}
                className="mt-2 text-xs text-brand-400 hover:underline inline-block"
              >
                Iniciar conversa com um membro
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredConversations.map(({ user, lastMessage, unreadCount }) => {
                const isSelected = currentMode === 'private' && selectedUser?.id === user.id;
                const isOnline = onlineUserIds.has(user.id);

                return (
                  <button
                    key={user.id}
                    onClick={() => onSelectUser(user)}
                    className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-brand-600/30 to-indigo-600/20 border border-brand-500/40 text-white shadow-lg shadow-brand-500/10'
                        : 'hover:bg-white/5 text-gray-300'
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={user.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.id}`}
                        alt={user.username}
                        className="w-9 h-9 rounded-full object-cover border border-white/10"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-dark-900 ${
                          isOnline ? 'bg-emerald-500' : 'bg-gray-500'
                        }`}
                      />
                    </div>

                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm truncate">
                          {user.display_name || user.username}
                        </span>
                        {unreadCount && unreadCount > 0 ? (
                          <span className="bg-brand-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            {unreadCount}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-gray-400 truncate">
                        {lastMessage ? lastMessage.content : user.status_message || 'Clique para conversar'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
