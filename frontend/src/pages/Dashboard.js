//frontend>src>pages>Dashboard.js
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchWithAuth } from "../utils/api";

const Dashboard = () => {
  const [roomName, setRoomName] = useState("");
  const [rooms, setRooms] = useState([]);

  const navigate = useNavigate();
  const token = localStorage.getItem("accessToken");

  // 🔐 Protect route
  useEffect(() => {
    if (!token) {
      navigate("/");
    }
  }, [navigate, token]);

  // 📥 Fetch rooms
  useEffect(() => {
    const fetchRooms = async () => {
      const res = await fetchWithAuth("/api/rooms");
      const data = await res.json();
      setRooms(data);
    };

    fetchRooms();
  }, [token]);

  // ➕ Create room
  const createRoom = async () => {
    if (!roomName.trim()) return;

    const res = await fetchWithAuth("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: roomName }),
    });

    const data = await res.json();

    if (data.roomId) {
      setRooms((prev) => [
        ...prev,
        {
          id: data.roomId,
          name: roomName,
          invite_token: data.inviteToken,
        },
      ]);
      setRoomName("");
    } else {
      alert("Error creating room");
    }
  };

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>

      <div className="create-room">
        <input
          className="input"
          placeholder="Room name"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
        />
        <button className="button" onClick={createRoom}>Create</button>
      </div>

      <div className="room-grid">
        {rooms.map((room) => (
          <div key={room.id} className="room-card">
            <h4>{room.name}</h4>

            <button
              className="small-button"
              onClick={() => navigate(`/room/${room.id}`)}
            >
              Enter
            </button>

            {room.is_owner ? (
              <div className="flex gap-2 mt-2">

                <button
                  className="small-button"
                  onClick={async () => {

                    const res =
                      await fetchWithAuth(
                        `/api/rooms/${room.id}/invite`
                      );

                    const data =
                      await res.json();

                    const url =
                      `${window.location.origin}/join/${data.inviteToken}?role=view`;

                    navigator.clipboard.writeText(url);

                    alert("Viewer link copied");
                  }}
                >
                  Viewer Link
                </button>

                <button
                  className="small-button"
                  onClick={async () => {

                    const res =
                      await fetchWithAuth(
                        `/api/rooms/${room.id}/invite`
                      );

                    const data =
                      await res.json();

                    const url =
                      `${window.location.origin}/join/${data.inviteToken}?role=edit`;

                    navigator.clipboard.writeText(url);

                    alert("Editor link copied");
                  }}
                >
                  Editor Link
                </button>

                <button
                  className="small-button"
                  onClick={async () => {

                    const res =
                      await fetchWithAuth(
                        `/api/rooms/${room.id}/invite`
                      );

                    const data =
                      await res.json();

                    const url =
                      `${window.location.origin}/join/${data.inviteToken}?role=protected`;

                    navigator.clipboard.writeText(url);

                    alert("Protected link copied");
                  }}
                >
                  Protected Link
                </button>

              </div>
            ) : (
              <p className="text-sm text-gray-400 mt-2">
                Shared with you
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
