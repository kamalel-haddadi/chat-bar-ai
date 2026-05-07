"use client";

import { ChatMessageList } from "./ChatMessageList";
import type { Message } from "./types";
import type { TavusSessionMode } from "@/lib/tavus-client";

interface ChatContainerProps {
  messages: Message[];
  onClose: () => void;
  onStartVideoChat?: () => void;
  isStartingVideoChat?: boolean;
  tavusAssistantName?: string;
  isTavusOpen?: boolean;
  tavusConversationUrl?: string | null;
  tavusMeetingToken?: string | null;
  tavusError?: string | null;
  tavusMode?: TavusSessionMode;
  onTavusModeChange?: (mode: TavusSessionMode) => void;
  onTavusClose?: () => void;
  onTavusTranscript?: (role: "user" | "assistant", text: string) => void;
}

export function ChatContainer({
  messages,
  onClose,
  onStartVideoChat,
  isStartingVideoChat = false,
  tavusAssistantName,
  isTavusOpen = false,
  tavusConversationUrl = null,
  tavusMeetingToken = null,
  tavusError = null,
  tavusMode = "video",
  onTavusModeChange,
  onTavusClose,
  onTavusTranscript,
}: ChatContainerProps) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        flex: "1 1 0",
        minHeight: 0,
        backgroundColor: "#FFFFFF",
        borderRadius: "16px 16px 0 0",
        boxShadow: [
          "0px 16px 36px 0px rgba(0,0,0,0.1)",
          "0px 66px 66px 0px rgba(0,0,0,0.09)",
          "0px 148px 89px 0px rgba(0,0,0,0.05)",
          "0px 263px 105px 0px rgba(0,0,0,0.01)",
        ].join(", "),
        overflow: "hidden",
        paddingBottom: "104px",
      }}
    >
      <div
        style={{
          flex: "1 1 0",
          width: "100%",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
        className="hide-scrollbar"
      >
        <ChatMessageList
          messages={messages}
          onClose={onClose}
          onStartVideoChat={onStartVideoChat}
          isStartingVideoChat={isStartingVideoChat}
          tavusAssistantName={tavusAssistantName}
          isTavusOpen={isTavusOpen}
          tavusConversationUrl={tavusConversationUrl}
          tavusMeetingToken={tavusMeetingToken}
          tavusError={tavusError}
          tavusMode={tavusMode}
          onTavusModeChange={onTavusModeChange}
          onTavusClose={onTavusClose}
          onTavusTranscript={onTavusTranscript}
        />
      </div>
    </div>
  );
}
