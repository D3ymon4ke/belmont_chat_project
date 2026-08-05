const supabase = require('../config/supabase');

/**
 * Middleware para validar o token JWT do Supabase nas conexões Socket.io
 */
async function socketAuthMiddleware(socket, next) {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      console.log('❌ Conexão negada: Token JWT ausente');
      return next(new Error('Autenticação necessária: Token ausente'));
    }

    // Validar token com o cliente Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      console.log('❌ Conexão negada: Token inválido ou expirado', error?.message);
      return next(new Error('Autenticação falhou: Token inválido'));
    }

    // Buscar perfil completo do usuário no banco de dados
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    socket.user = {
      id: user.id,
      email: user.email,
      username: profile?.username || user.user_metadata?.username || user.email.split('@')[0],
      display_name: profile?.display_name || user.user_metadata?.display_name || user.email.split('@')[0],
      avatar_url: profile?.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + user.id,
    };

    next();
  } catch (err) {
    console.error('❌ Erro no Middleware de Autenticação Socket:', err.message);
    next(new Error('Erro interno de autenticação'));
  }
}

module.exports = socketAuthMiddleware;
