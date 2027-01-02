require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const chatSocket = require('./src/sockets/chatSocket');
const { startScheduler } = require('./src/services/notificationService');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
chatSocket(server);

connectDB()
  .then(() => {
    startScheduler();
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error('DB error:', err.message));