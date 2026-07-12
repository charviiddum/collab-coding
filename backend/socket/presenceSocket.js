//backend>socket>presenceSocket.js
const EVENTS = require("./constants");
const db = require("../config/db");

const roomUsers = new Map();

const colors = [
  "#ff4d4f",
  "#40a9ff",
  "#73d13d",
  "#faad14",
  "#9254de",
  "#eb2f96",
];
const userColors = new Map();

function getColor(userId) {
  if (userColors.has(userId)) {
    return userColors.get(userId);
  }

  const color = colors[userColors.size % colors.length];

  userColors.set(userId, color);

  return color;
}
const registerPresenceSocket = (io, socket) => {
  socket.on(EVENTS.JOIN_ROOM, async (payload) => {
    const roomId = typeof payload === "object" ? payload.roomId : payload;

    if (!roomId) return;

    const membership = await db.query(
      "SELECT 1 FROM room_members WHERE room_id=$1 AND user_id=$2",
      [roomId, socket.user.id]
    );

    if (!membership.rows.length) {
      socket.emit("room_error", { message: "Not authorized for this room" });
      return;
    }

    socket.join(roomId);

    if (!roomUsers.has(roomId)) {
      roomUsers.set(roomId, new Map());
    }

    const roleResult = await db.query(
      `
      SELECT role
      FROM room_members
      WHERE room_id=$1
      AND user_id=$2
      `,
      [roomId, socket.user.id]
    );

    roomUsers.get(roomId).set(socket.id, {
      userId: socket.user.id,
      username: socket.user.username,
      role: roleResult.rows[0]?.role,
      color: getColor(socket.user.id),
    });

    io.to(roomId).emit(
      EVENTS.ROOM_USERS,
      Array.from(roomUsers.get(roomId).values())
    );

    socket.to(roomId).emit(EVENTS.USER_JOINED, {
      username: socket.user.username,
    });

    socket.on("disconnect", () => {
      if (!roomUsers.has(roomId)) return;

      roomUsers.get(roomId).delete(socket.id);

      // IMPORTANT MEMORY LEAK FIX
      if (roomUsers.get(roomId).size === 0) {
        roomUsers.delete(roomId);
      }

      io.to(roomId).emit(
        EVENTS.ROOM_USERS,
        Array.from(roomUsers.get(roomId)?.values() || [])
      );

      socket.to(roomId).emit(EVENTS.USER_LEFT, {
        username: socket.user.username,
      });
    });
  });
};

module.exports = registerPresenceSocket;
