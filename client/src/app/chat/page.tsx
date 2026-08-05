'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { Profile, Message, ChatMode, Conversation, TypingUser } from '@/types/chat';

import { Navbar } from '@/components/Navbar';
import { ChatSidebar } from '@/components/ChatSidebar';
import { MessageArea } from '@/components/MessageArea';
import { MessageInput } from '@/components/MessageInput';
import { UserListModal } from '@/components/UserListModal';
import { UserProfileModal } from '@/components/UserProfileModal';

export default function ChatPage() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Estados do Chat
  const [chatMode, setChatMode] = useState<ChatMode>('general');
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);

  // Lista de mensagens por modo
  const [generalMessages, setGeneralMessages] = useState<Message[]>([]);
  const [privateMessages, setPrivateMessages] = useState<Record<string, Message[]>>({});
  const [conversations, setConversations] = useState<Conversation[]>([]);

  // Presença e Perfis
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set());
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);

  // Modais
  const [isUserListOpen, setIsUserListOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // --- 1. VERIFICAR AUTENTICAÇÃO E CARREGAR DADOS INICIAIS ---
  useEffect(() => {
    async function initAuth() {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) {
        router.replace('/login');
        return;
      }
      setSession(currentSession);

      // Carregar perfil do usuário logado
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentSession.user.id)
        .single();

      if (profile) {
        setCurrentProfile(profile as Profile);
      }

      // Carregar todos os perfis cadastrados
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .order('username', { ascending: true });

      if (profiles) {
        setAllProfiles(profiles as Profile[]);
      }

      // Carregar histórico de mensagens do Chat Geral
      const { data: genMsgs } = await supabase
        .from('messages')
        .select(`
          id, content, room, created_at, sender_id,
          sender:profiles!sender_id (id, username, display_name, avatar_url)
        `)
        .eq('room', 'general')
        .order('created_at', { ascending: true })
        .limit(100);

      if (genMsgs) {
        setGeneralMessages(genMsgs as Message[]);
      }

      // Carregar histórico de mensagens privadas
      const { data: privMsgs } = await supabase
        .from('messages')
        .select(`
          id, content, created_at, sender_id, recipient_id,
          sender:profiles!sender_id (id, username, display_name, avatar_url),
          recipient:profiles!recipient_id (id, username, display_name, avatar_url)
        `)
        .or(`sender_id.eq.${currentSession.user.id},recipient_id.eq.${currentSession.user.id}`)
        .order('created_at', { ascending: true });

      if (privMsgs) {
        const grouped: Record<string, Message[]> = {};
        privMsgs.forEach((msg: any) => {
          const otherId = msg.sender_id === currentSession.user.id ? msg.recipient_id : msg.sender_id;
          if (otherId) {
            if (!grouped[otherId]) grouped[otherId] = [];
            grouped[otherId].push(msg as Message);
          }
        });
        setPrivateMessages(grouped);
      }

      setLoading(false);
    }

    initAuth();
  }, [router]);

  // Recalcular lista de conversas quando privateMessages ou allProfiles mudarem
  useEffect(() => {
    if (!session || allProfiles.length === 0) return;

    const currentUserId = session.user.id;
    const conversationMap = new Map<string, Conversation>();

    Object.entries(privateMessages).forEach(([otherId, msgs]) => {
      const otherUser = allProfiles.find((p) => p.id === otherId);
      if (otherUser && msgs.length > 0) {
        const lastMsg = msgs[msgs.length - 1];
        conversationMap.set(otherId, {
          user: otherUser,
          lastMessage: lastMsg,
        });
      }
    });

    setConversations(Array.from(conversationMap.values()));
  }, [privateMessages, allProfiles, session]);

  // --- 2. GERENCIAMENTO DE SOCKET REALTIME ---
  useEffect(() => {
    if (!session?.access_token) return;

    const socket = getSocket(session.access_token);

    // Receber usuários online
    socket.on('online_users_list', (users: Profile[]) => {
      const ids = new Set(users.map((u) => u.id));
      setOnlineUserIds(ids);
    });

    // Receber mensagem do Chat Geral
    socket.on('receive_general_message', (msg: Message) => {
      setGeneralMessages((prev) => [...prev, msg]);
    });

    // Receber mensagem Privada
    socket.on('receive_private_message', (msg: Message) => {
      const otherId = msg.sender_id === session.user.id ? msg.recipient_id! : msg.sender_id;
      setPrivateMessages((prev) => ({
        ...prev,
        [otherId]: [...(prev[otherId] || []), msg],
      }));
    });

    // Indicadores de digitação
    socket.on('user_typing', (data: { user: Profile; target: string; sender_id?: string }) => {
      if (data.target === 'general' && chatMode === 'general') {
        setTypingUsers((prev) =>
          prev.some((u) => u.id === data.user.id) ? prev : [...prev, { id: data.user.id, username: data.user.username }]
        );
      } else if (data.target === 'private' && selectedUser?.id === data.sender_id) {
        setTypingUsers((prev) =>
          prev.some((u) => u.id === data.user.id) ? prev : [...prev, { id: data.user.id, username: data.user.username }]
        );
      }
    });

    socket.on('user_stopped_typing', (data: { user: Profile }) => {
      setTypingUsers((prev) => prev.filter((u) => u.id !== data.user.id));
    });

    return () => {
      socket.off('online_users_list');
      socket.off('receive_general_message');
      socket.off('receive_private_message');
      socket.off('user_typing');
      socket.off('user_stopped_typing');
    };
  }, [session, chatMode, selectedUser]);

  // --- 3. ENVIO DE MENSAGENS ---
  const handleSendMessage = useCallback(
    (content: string) => {
      if (!session?.access_token) return;
      const socket = getSocket(session.access_token);

      if (chatMode === 'general') {
        socket.emit('send_general_message', { content });
      } else if (chatMode === 'private' && selectedUser) {
        socket.emit('send_private_message', {
          recipient_id: selectedUser.id,
          content,
        });
      }
    },
    [session, chatMode, selectedUser]
  );

  // Triggers de Digitação
  const handleTypingStart = useCallback(() => {
    if (!session?.access_token) return;
    const socket = getSocket(session.access_token);

    if (chatMode === 'general') {
      socket.emit('typing_start', { target: 'general' });
    } else if (chatMode === 'private' && selectedUser) {
      socket.emit('typing_start', { target: 'private', recipient_id: selectedUser.id });
    }
  }, [session, chatMode, selectedUser]);

  const handleTypingStop = useCallback(() => {
    if (!session?.access_token) return;
    const socket = getSocket(session.access_token);

    if (chatMode === 'general') {
      socket.emit('typing_stop', { target: 'general' });
    } else if (chatMode === 'private' && selectedUser) {
      socket.emit('typing_stop', { target: 'private', recipient_id: selectedUser.id });
    }
  }, [session, chatMode, selectedUser]);

  // Logout
  const handleLogout = async () => {
    disconnectSocket();
    await supabase.auth.signOut();
    router.replace('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center text-gray-300">
        <div className="text-center space-y-3 animate-pulse">
          <div className="w-12 h-12 rounded-xl bg-brand-600/30 border border-brand-500/40 flex items-center justify-center mx-auto">
            <span className="w-6 h-6 border-2 border-brand-400 border-t-transparent rounded-full animate-spin"></span>
          </div>
          <p className="text-sm font-medium">Conectando ao Belmont Chat Realtime...</p>
        </div>
      </div>
    );
  }

  const activeMessages =
    chatMode === 'general'
      ? generalMessages
      : selectedUser
      ? privateMessages[selectedUser.id] || []
      : [];

  return (
    <div className="h-screen flex flex-col bg-dark-950 overflow-hidden select-none">
      {/* Top Navbar */}
      <Navbar
        currentProfile={currentProfile}
        onlineCount={onlineUserIds.size}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <ChatSidebar
          currentMode={chatMode}
          selectedUser={selectedUser}
          conversations={conversations}
          allProfiles={allProfiles}
          onlineUserIds={onlineUserIds}
          onSelectGeneral={() => {
            setChatMode('general');
            setSelectedUser(null);
            setTypingUsers([]);
          }}
          onSelectUser={(user) => {
            setChatMode('private');
            setSelectedUser(user);
            setTypingUsers([]);
          }}
          onOpenUserList={() => setIsUserListOpen(true)}
        />

        {/* Chat Content & Message Area */}
        <main className="flex-1 flex flex-col h-full overflow-hidden">
          <MessageArea
            chatMode={chatMode}
            selectedUser={selectedUser}
            messages={activeMessages}
            currentUserId={session.user.id}
            typingUsers={typingUsers}
            onlineUserIds={onlineUserIds}
          />

          <MessageInput
            onSendMessage={handleSendMessage}
            onTypingStart={handleTypingStart}
            onTypingStop={handleTypingStop}
          />
        </main>
      </div>

      {/* Modais */}
      <UserListModal
        isOpen={isUserListOpen}
        onClose={() => setIsUserListOpen(false)}
        profiles={allProfiles}
        currentUserId={session.user.id}
        onlineUserIds={onlineUserIds}
        onSelectUser={(user) => {
          setChatMode('private');
          setSelectedUser(user);
          setTypingUsers([]);
        }}
      />

      {currentProfile && (
        <UserProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          profile={currentProfile}
          onProfileUpdated={(updated) => setCurrentProfile(updated)}
        />
      )}
    </div>
  );
}
