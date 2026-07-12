//backend>server.js
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");

const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const messageRoutes = require("./routes/messageRoutes");
const codeRoutes = require("./routes/codeRoutes");
const downloadRoutes = require("./routes/downloadRoutes");
const initializeSocket = require("./socket");

const app = express();
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// IMPORTANT ENV VALIDATION
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET missing in environment variables");
}

app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/code", codeRoutes);
app.use("/api/download", downloadRoutes);

app.get("/", (req, res) => {
  res.send("API running");
});

const server = http.createServer(app);

initializeSocket(server);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
