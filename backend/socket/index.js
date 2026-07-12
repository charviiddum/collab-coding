//backend>socket>index.js
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const registerEditorSocket = require("./editorSocket");
const registerPresenceSocket = require("./presenceSocket");
const registerChatSocket = require("./chatSocket");

const initializeSocket = (server) => {
  const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

  const io = new Server(server, {
    cors: {
      origin: CLIENT_URL,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication token missing"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const result = await db.query(
        "SELECT id, username FROM users WHERE id=$1",
        [decoded.id]
      );

      if (!result.rows.length) {
        return next(new Error("User not found"));
      }

      socket.user = result.rows[0];

      next();
    } catch (err) {
      console.error("Socket auth error:", err.message);
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.user.username}`);

    registerEditorSocket(io, socket);
    registerPresenceSocket(io, socket);
    registerChatSocket(io, socket);

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.user.username}`);
    });
  });

  return io;
};

module.exports = initializeSocket;
