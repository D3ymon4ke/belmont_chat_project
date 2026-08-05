const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const socketAuthMiddleware = require('./middlewares/authMiddleware');
const registerChatHandlers = require('./handlers/chatHandler');

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || '*';

// Middlewares do Express
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());

// Rota de Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Belmont Realtime Chat VPS Server',
    timestamp: new Date().toISOString(),
  });
});

// Criar Servidor HTTP
const server = http.createServer(app);

// Criar Servidor Socket.io
const io = new Server(server, {
  cors: {
    origin: FRONTEND_URL === '*' ? true : FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
});

// Aplicar Middleware de Autenticação Supabase
io.use(socketAuthMiddleware);

// Registrar Eventos de Socket
io.on('connection', (socket) => {
  registerChatHandlers(io, socket);
});

// Iniciar Servidor
server.listen(PORT, () => {
  console.log(`🚀 Servidor de Chat Realtime rodando na porta ${PORT}`);
  console.log(`🌍 CORS habilitado para: ${FRONTEND_URL}`);
});
