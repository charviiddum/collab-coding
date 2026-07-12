//frontend>src>pages>JoinRoom.js


import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchWithAuth } from "../utils/api";

const JoinRoom = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [needsPassword, setNeedsPassword] = useState(false);
  const [error, setError] = useState("");

  const params = new URLSearchParams(window.location.search);
  const role = params.get("role") || "edit";

  const joinRoom = async () => {
    try {
      const res = await fetchWithAuth(`/api/rooms/join/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, password }),
      });

      const data = await res.json();

      if (res.status === 401 && role === "protected") {
        setNeedsPassword(true);
        setError(data.message || "Password required");
        return;
      }

      if (data.roomId) {
        navigate(`/room/${data.roomId}`);
        return;
      }

      setError(data.message || "Invalid invite link");
    } catch (err) {
      console.error(err);
      setError("Could not join room");
    }
  };

  useEffect(() => {
    if (role === "protected") {
      setNeedsPassword(true);
      return;
    }

    joinRoom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (needsPassword) {
    return (
      <div className="auth-container">
        <div className="card">
          <h2>Protected Room</h2>
          <input
            className="input"
            type="password"
            placeholder="Room password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") joinRoom();
            }}
          />
          <button className="button" onClick={joinRoom}>Join Room</button>
          {error && <p style={{ marginTop: "12px", color: "#b00020" }}>{error}</p>}
        </div>
      </div>
    );
  }

  return <h2>Joining room...</h2>;
};

export default JoinRoom;
