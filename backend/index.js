require("dotenv").config();

const app = require("./src/server");
const connectDB = require("./src/config/db");
const RefreshToken = require("./src/models/RefreshToken");
const { startNewsScheduler } = require("./src/services/newsScheduler");
const jwt = require("jsonwebtoken");

const http = require("http");
const { Server } = require("socket.io");

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  },
});

global.io = io;

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("registerSession", async ({ accessToken } = {}) => {
    try {
      if (!accessToken) return;

      const decoded = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET);

      if (!decoded.sid || !decoded.id) return;

      const session = await RefreshToken.findOneAndUpdate(
        {
          user: decoded.id,
          sessionId: decoded.sid,
        },
        {
          $set: { socketId: socket.id },
        },
        { new: true },
      ).select("_id");

      if (!session) {
        socket.emit("forceLogout", {
          message: "Your session has been revoked. Please log in again.",
        });
      }
    } catch (error) {
      // Ignore invalid or expired registration tokens.
    }
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

const startServer = async () => {
  try {
    await connectDB();

    startNewsScheduler();

    server.listen(PORT, () => {
      console.log(`CyberSage API running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Server start error:", err);
  }
};

startServer();
