//frontend>src>socket.js
import { io } from "socket.io-client";

let socket;
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export const connectSocket = (token) => {
  if (socket && socket.connected) return socket;

  socket = io(API_URL, {
    auth: { token },
    autoConnect: false,
  });

  socket.connect();

  // 🔥 HANDLE TOKEN EXPIRY
  socket.on("connect_error", async (err) => {
    if (err.message === "Invalid token") {
      try {
        const refreshToken = localStorage.getItem("refreshToken");

        const res = await fetch(`${API_URL}/api/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        const data = await res.json();

        if (!data.accessToken) {
          localStorage.clear();
          window.location.href = "/";
          return;
        }

        localStorage.setItem("accessToken", data.accessToken);

        // 🔁 UPDATE TOKEN + RECONNECT
        socket.auth = { token: data.accessToken };
        socket.connect();

      } catch {
        localStorage.clear();
        window.location.href = "/";
      }
    }
  });

  return socket;
};

export const getSocket = () => socket;
