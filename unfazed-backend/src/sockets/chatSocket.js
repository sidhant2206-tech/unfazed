const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Client = require('../models/Client');
const Message = require('../models/Message');

const identify = async ({ token, clientId }) => {
  if (clientId) {
    const { id } = jwt.verify(token, process.env.JWT_SECRET); // therapist
    const client = await Client.findOne({ _id: clientId, therapistId: id });
    return client && { client, sender: 'therapist' };
  }
  const data = jwt.verify(token, process.env.JWT_SECRET + ':portal'); // client
  const client = await Client.findById(data.clientId);
  return client && { client, sender: 'client' };
};

module.exports = (server) => {
  const io = new Server(server, { cors: { origin: '*' } });

  io.use(async (socket, next) => {
    try {
      const user = await identify(socket.handshake.auth);
      if (!user) return next(new Error('Not allowed'));
      socket.data = user;
      next();
    } catch {
      next(new Error('Not allowed'));
    }
  });

  io.on('connection', async (socket) => {
    const { client, sender } = socket.data;
    const room = String(client._id);
    socket.join(room);

    socket.on('message', async (text) => {
      if (typeof text !== 'string' || !text.trim()) return;
      const message = await Message.create({
        therapistId: client.therapistId, clientId: client._id, sender, text: text.trim().slice(0, 1000),
      });
      io.to(room).emit('message', message);
    });

    socket.emit('history', await Message.find({ clientId: client._id }).sort({ createdAt: 1 }));
  });
};