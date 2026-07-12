//projects\Collab\frontend\src\components\chat\ChatInput.jsx
import { useState } from "react";

const ChatInput = ({ onSend }) => {
  const [message, setMessage] = useState("");

  const handleKeyDown = (e) => {
    // IMPORTANT UX
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();

      if (!message.trim()) return;

      onSend(message);
      setMessage("");
    }
  };

  return (
    <textarea
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder="Type message..."
      className="w-full p-3 bg-gray-800 text-white rounded resize-none outline-none"
      rows={2}
    />
  );
};

export default ChatInput;