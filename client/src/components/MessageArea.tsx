'use client';

import React, { useEffect, useRef } from 'react';
import { Globe, Lock, ShieldCheck, Clock, CheckCheck, Sparkles } from 'lucide-react';
import { Message, Profile, ChatMode, TypingUser } from '@/types/chat';

interface MessageAreaProps {
  chatMode: ChatMode;
  selectedUser: Profile | null;
  messages: Message[];
  currentUserId: string;
  typingUsers: TypingUser[];
  onlineUserIds: Set<string>;
}

export const MessageArea: React.FC<MessageAreaProps> = ({
  chatMode,
  selectedUser,
  messages,
  currentUserId,
  typingUsers,
  onlineUserIds,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const isTargetOnline = selectedUser ? onlineUserIds.has(selectedUser.id) : false;

  return (
    <div className="flex-1 flex flex-col h-full bg-dark-950/40 relative overflow-hidden">
      {/* Top Chat Header */}
      <div className="h-16 glass-panel border-b border-white/10 px-6 flex items-center justify-between select-none z-10">
        {chatMode === 'general' ? (
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-white text-base flex items-center gap-2">
                Chat Geral
                <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-normal">
                  Público
                </span>
              </h2>
              <p className="text-xs text-gray-400">Canal global de discussão com todos os membros</p>
            </div>
          </div>
        ) : selectedUser ? (
          <div className="flex items-center space-x-3">
            <div className="relative">
              <img
                src={selectedUser.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${selectedUser.id}`}
                alt={selectedUser.username}
                className="w-10 h-10 rounded-full object-cover border border-white/10 ring-2 ring-brand-500/30"
              />
              <span
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-dark-900 ${
                  isTargetOnline ? 'bg-emerald-500' : 'bg-gray-500'
                }`}
              />
            </div>
            <div>
              <h2 className="font-bold text-white text-base flex items-center gap-2">
                {selectedUser.display_name || selectedUser.username}
                <Lock className="w-3.5 h-3.5 text-gray-400" />
              </h2>
              <p className="text-xs text-gray-400">
                {isTargetOnline ? 'Online agora' : 'Offline'} • {selectedUser.status_message || 'Mensagem privada'}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 border border-white/10">
              <Sparkles className="w-8 h-8 text-brand-400 animate-pulse" />
            </div>
            <h3 className="font-bold text-lg text-white mb-1">Nenhuma mensagem ainda</h3>
            <p className="text-xs max-w-sm">
              Seja o primeiro a enviar uma mensagem e iniciar a conversa!
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_id === currentUserId;
            const senderName = msg.sender?.display_name || msg.sender?.username || 'Usuário';
            const senderAvatar =
              msg.sender?.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${msg.sender_id}`;
            const timeStr = new Date(msg.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={msg.id}
                className={`flex items-end space-x-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                {!isMe && (
                  <img
                    src={senderAvatar}
                    alt={senderName}
                    className="w-8 h-8 rounded-full object-cover border border-white/10 mb-1"
                    title={senderName}
                  />
                )}

                <div className={`max-w-[80%] md:max-w-[65%] ${isMe ? 'items-end' : 'items-start'}`}>
                  {!isMe && chatMode === 'general' && (
                    <span className="text-[11px] font-semibold text-gray-400 ml-1 mb-1 block">
                      {senderName}
                    </span>
                  )}

                  <div
                    className={`p-3.5 rounded-2xl text-sm leading-relaxed shadow-lg backdrop-blur-md ${
                      isMe
                        ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white rounded-br-none border border-brand-400/30'
                        : 'glass-panel text-gray-100 rounded-bl-none border border-white/10'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    
                    <div
                      className={`flex items-center space-x-1 mt-1 text-[10px] ${
                        isMe ? 'text-brand-200 justify-end' : 'text-gray-400 justify-start'
                      }`}
                    >
                      <span>{timeStr}</span>
                      {isMe && <CheckCheck className="w-3 h-3 text-brand-200" />}
                    </div>
                  </div>
                </div>

                {isMe && (
                  <img
                    src={senderAvatar}
                    alt={senderName}
                    className="w-8 h-8 rounded-full object-cover border border-white/10 mb-1"
                    title="Você"
                  />
                )}
              </div>
            );
          })
        )}

        {/* Typing Indicators */}
        {typingUsers.length > 0 && (
          <div className="flex items-center space-x-2 text-xs text-brand-400 italic bg-brand-500/10 px-3 py-1.5 rounded-full w-fit border border-brand-500/20">
            <span className="flex space-x-1">
              <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </span>
            <span>
              {typingUsers.map((u) => u.username).join(', ')}{' '}
              {typingUsers.length === 1 ? 'está digitando...' : 'estão digitando...'}
            </span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};
