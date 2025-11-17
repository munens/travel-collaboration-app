import { OverlayPanel, TextField } from "../../../../components";
import React, { useState } from "react";
import { RecommendationResponse } from "@travel-collaboration-app/common/model";
import UserQuestionBubble from "./user-question-bubble";
import ValidResponseBubble from "./valid-response-bubble";
import InvalidResponseBubble from "./invalid-response-bubble";

export interface UserChatPanelProps {
  onMessageSend: (message: string) => void;
  recommendationResponse?: RecommendationResponse[];
}

const UserChatPanel = ({
  onMessageSend,
  recommendationResponse,
}: UserChatPanelProps) => {
  const [message, setMessage] = useState<string>("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && message.trim()) {
      onMessageSend(message.trim());
      setMessage(""); // Clear input after sending
    }
  };

  return (
    <OverlayPanel className="flex flex-col" opacity="medium" rounded>
      {/* Scrollable chat messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[calc(100vh-4rem)]">
        {recommendationResponse?.map((recommendation, index) => (
          <div key={`recommendation-${index}`} className="space-y-4">
            {/* User Question Bubble */}
            <UserQuestionBubble question={recommendation.userQuestion} />

            {recommendation.isValidFormat ? (
              <ValidResponseBubble
                locations={recommendation.locations}
                message={recommendation.message}
              />
            ) : (
              <InvalidResponseBubble feedback={recommendation.feedback} />
            )}
          </div>
        ))}
      </div>

      {/* Sticky Input Field at bottom */}
      <div className="sticky bottom-0 bg-black-800 p-4 border-t border-gray-700">
        <TextField
          className="mb-0"
          onChange={setMessage}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          type="text"
          value={message}
        />
      </div>
    </OverlayPanel>
  );
};

export default UserChatPanel;
