const supabase = require('../config/supabase');

// Manter um registro em memória de conexões ativas por socket ID
const activeUsers = new Map();

function registerChatHandlers(io, socket) {
  const user = socket.user;
  activeUsers.set(socket.id, user);

  console.log(`🔌 Usuário conectado: ${user.username} (${user.id})`);

  // Entrar na sala do chat geral
  socket.join('room:general');

  // Entrar na sala pessoal para mensagens privadas
  socket.join(`user:${user.id}`);

  // Atualizar status online no Supabase
  updateOnlineStatus(user.id, true);

  // Notificar todos sobre o novo estado dos usuários online
  broadcastOnlineUsers(io);

  // --- 1. MENSAGEM CHAT GERAL ---
  socket.on('send_general_message', async (data, callback) => {
    try {
      const content = data.content?.trim();
      if (!content) return;

      // Salvar no Supabase
      const { data: savedMsg, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          room: 'general',
          content: content,
        })
        .select(`
          id,
          content,
          room,
          created_at,
          sender:profiles!sender_id (id, username, display_name, avatar_url)
        `)
        .single();

      if (error) {
        console.error('❌ Erro ao salvar mensagem geral:', error.message);
        if (callback) callback({ success: false, error: 'Erro ao salvar mensagem' });
        return;
      }

      // Transmitir para todos na sala geral
      io.to('room:general').emit('receive_general_message', savedMsg);

      if (callback) callback({ success: true, message: savedMsg });
    } catch (err) {
      console.error('❌ Erro inesperado em send_general_message:', err.message);
      if (callback) callback({ success: false, error: err.message });
    }
  });

  // --- 2. MENSAGEM PRIVADA ---
  socket.on('send_private_message', async (data, callback) => {
    try {
      const { recipient_id, content } = data;
      const cleanContent = content?.trim();

      if (!recipient_id || !cleanContent) {
        if (callback) callback({ success: false, error: 'Destinatário e conteúdo são obrigatórios' });
        return;
      }

      // Salvar no Supabase
      const { data: savedMsg, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          recipient_id: recipient_id,
          room: null,
          content: cleanContent,
        })
        .select(`
          id,
          content,
          created_at,
          sender_id,
          recipient_id,
          sender:profiles!sender_id (id, username, display_name, avatar_url),
          recipient:profiles!recipient_id (id, username, display_name, avatar_url)
        `)
        .single();

      if (error) {
        console.error('❌ Erro ao salvar mensagem privada:', error.message);
        if (callback) callback({ success: false, error: 'Erro ao enviar mensagem privada' });
        return;
      }

      // Emitir para o destinatário e para o próprio remetente
      io.to(`user:${recipient_id}`).emit('receive_private_message', savedMsg);
      socket.emit('receive_private_message', savedMsg);

      if (callback) callback({ success: true, message: savedMsg });
    } catch (err) {
      console.error('❌ Erro inesperado em send_private_message:', err.message);
      if (callback) callback({ success: false, error: err.message });
    }
  });

  // --- 3. INDICADORES DE DIGITAÇÃO ---
  socket.on('typing_start', (data) => {
    const { target, recipient_id } = data || {};
    if (target === 'general') {
      socket.to('room:general').emit('user_typing', { user, target: 'general' });
    } else if (recipient_id) {
      io.to(`user:${recipient_id}`).emit('user_typing', { user, target: 'private', sender_id: user.id });
    }
  });

  socket.on('typing_stop', (data) => {
    const { target, recipient_id } = data || {};
    if (target === 'general') {
      socket.to('room:general').emit('user_stopped_typing', { user, target: 'general' });
    } else if (recipient_id) {
      io.to(`user:${recipient_id}`).emit('user_stopped_typing', { user, target: 'private', sender_id: user.id });
    }
  });

  // --- 4. SOLICITAR LISTA DE USUÁRIOS ONLINE ---
  socket.on('get_online_users', () => {
    socket.emit('online_users_list', getUniqueOnlineUsers());
  });

  // --- 5. DESCONEXÃO ---
  socket.on('disconnect', () => {
    console.log(`🔌 Usuário desconectado: ${user.username}`);
    activeUsers.delete(socket.id);

    // Verificar se o usuário possui outras conexões ativas
    const stillOnline = Array.from(activeUsers.values()).some((u) => u.id === user.id);
    if (!stillOnline) {
      updateOnlineStatus(user.id, false);
    }

    broadcastOnlineUsers(io);
  });
}

// Funções Auxiliares
async function updateOnlineStatus(userId, isOnline) {
  try {
    await supabase
      .from('profiles')
      .update({
        is_online: isOnline,
        last_seen: new Date().toISOString(),
      })
      .eq('id', userId);
  } catch (err) {
    console.error('❌ Erro ao atualizar status de presença:', err.message);
  }
}

function getUniqueOnlineUsers() {
  const usersMap = new Map();
  for (const user of activeUsers.values()) {
    usersMap.set(user.id, user);
  }
  return Array.from(usersMap.values());
}

function broadcastOnlineUsers(io) {
  const users = getUniqueOnlineUsers();
  io.emit('online_users_list', users);
}

module.exports = registerChatHandlers;
