require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const { stopMemoryServer } = require('./config/db');
const User = require('./models/User');
const { seedDatabase } = require('./utils/seed');
const { initSocket } = require('./socket');
const { isCloudinaryConfigured } = require('./config/cloudinary');

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    const { usingMemoryServer } = await connectDB();

    if (usingMemoryServer) {
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('[Seed] Populating embedded MongoDB with sample SkillSwap data...');
        await seedDatabase({ silentClear: true });
      }
    }

    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(','),
        credentials: true,
      },
    });

    app.set('io', io);
    initSocket(io);

    server.listen(PORT, () => {
      console.log(`[Server] SkillSwap API running on http://localhost:${PORT}`);
      console.log(
        `[Media] Avatar storage: ${
          isCloudinaryConfigured()
            ? 'Cloudinary'
            : 'Local /uploads fallback (set CLOUDINARY_* env vars for cloud storage)'
        }`
      );
    });

    const shutdown = async () => {
      server.close();
      await stopMemoryServer();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('[Server] Startup failed:', err.message);
    process.exit(1);
  }
};

start();
