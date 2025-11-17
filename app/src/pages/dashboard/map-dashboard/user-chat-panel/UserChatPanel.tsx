import { OverlayPanel, TextField } from "../../../../components";
import React, { useState } from "react";

export interface UserChatPanelProps {
  onMessageSend: (message: string) => void;
}

const UserChatPanel = ({ onMessageSend }: UserChatPanelProps) => {
  const [message, setMessage] = useState<string>("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && message.trim()) {
      onMessageSend(message.trim());
      setMessage(""); // Clear input after sending
    }
  };

  return (
    <OverlayPanel
      className="flex flex-col justify-end"
      opacity="medium"
      rounded
    >
      <TextField
        onChange={setMessage}
        onKeyDown={handleKeyDown}
        placeholder="Type a message..."
        type="text"
        value={message}
      />
    </OverlayPanel>
  );
};

export default UserChatPanel;
