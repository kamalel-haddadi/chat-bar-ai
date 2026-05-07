"use client";

import { useEffect, useRef, useCallback, useLayoutEffect, useState } from "react";
import { MessageBubble, groupMessages } from "@/components/MessageBubble";
import { TavusVideoModal } from "@/components/TavusVideoModal";
import type { TavusSessionMode } from "@/lib/tavus-client";

import type { Message } from "./types";

interface ChatMessageListProps {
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

function CloseIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 21 21"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M15.75 5.25L5.25 15.75M5.25 5.25L15.75 15.75"
        stroke="#404968"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChatMessageList({
  messages,
  onClose,
  onStartVideoChat,
  isStartingVideoChat = false,
  tavusAssistantName = "Mariam",
  isTavusOpen = false,
  tavusConversationUrl = null,
  tavusMeetingToken = null,
  tavusError = null,
  tavusMode = "video",
  onTavusModeChange,
  onTavusClose,
  onTavusTranscript,
}: ChatMessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef(0);
  const shouldAutoScrollRef = useRef(true);
  const seenMessageIdsRef = useRef<Set<string>>(new Set());
  const isInitializedRef = useRef(false);
  const [typingDurationById, setTypingDurationById] = useState<Record<string, number>>({});

  const BOT_TYPING_DURATION_MS = 1500;
  const AUTO_SCROLL_THRESHOLD_PX = 80;

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const isNearBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return true;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    return distanceFromBottom <= AUTO_SCROLL_THRESHOLD_PX;
  }, [AUTO_SCROLL_THRESHOLD_PX]);

  useLayoutEffect(() => {
    if (!isInitializedRef.current) {
      messages.forEach((message) => {
        seenMessageIdsRef.current.add(message.id);
      });
      isInitializedRef.current = true;
      return;
    }

    const newBotIds: string[] = [];
    let hasNewUserMessage = false;
    messages.forEach((message) => {
      if (seenMessageIdsRef.current.has(message.id)) return;
      seenMessageIdsRef.current.add(message.id);

      if (message.sender === "bot") {
        newBotIds.push(message.id);
      } else {
        hasNewUserMessage = true;
      }
    });

    if (newBotIds.length > 0) {
      setTypingDurationById((prev) => {
        const next = { ...prev };
        newBotIds.forEach((id) => {
          next[id] = BOT_TYPING_DURATION_MS;
        });
        return next;
      });
    }

    if (hasNewUserMessage) {
      // Always jump to the newly sent user message.
      shouldAutoScrollRef.current = true;
      scrollToBottom();
      return;
    }

    if (shouldAutoScrollRef.current) {
      scrollToBottom();
    }
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const observer = new ResizeObserver(() => {
      const newHeight = content.scrollHeight;
      if (newHeight > prevHeightRef.current && shouldAutoScrollRef.current) {
        scrollToBottom();
      }
      prevHeightRef.current = newHeight;
    });

    observer.observe(content);
    return () => observer.disconnect();
  }, [scrollToBottom]);

  useEffect(() => {
    shouldAutoScrollRef.current = isNearBottom();
  }, [isNearBottom]);

  const grouped = groupMessages(messages);

  return (
    <div
      ref={scrollRef}
      className="hide-scrollbar"
      style={{
        flex: "1 1 0",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        width: "100%",
      }}
      onScroll={() => {
        shouldAutoScrollRef.current = isNearBottom();
      }}
    >
      <div ref={contentRef} style={{ position: "relative", padding: "0 clamp(16px, 10vw, 89px) 0" }}>
        <button
          onClick={onClose}
          aria-label="Close chat"
          style={{
            position: "sticky",
            top: "9px",
            marginLeft: "auto",
            marginRight: "clamp(-81px, calc(-10vw + 8px), -8px)",
            width: "fit-content",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "8px",
            borderRadius: "8px",
            border: "none",
            background: "none",
            cursor: "pointer",
          }}
        >
          <CloseIcon />
        </button>
        <div
          style={
            isTavusOpen
              ? {
                  position: "sticky",
                  top: 0,
                  zIndex: 1,
                  background: "#FFFFFF",
                  width: "100%",
                  marginTop: "-28px",
                  paddingTop: "28px",
                  paddingBottom: "16px",
                }
              : { width: "100%" }
          }
        >
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingTop: isTavusOpen ? 0 : "28px",
              paddingBottom: isTavusOpen ? "12px" : "56px",
              paddingLeft: "clamp(12px, 5vw, 40px)",
              paddingRight: "clamp(12px, 5vw, 40px)",
            }}
          >
            {!isTavusOpen ? (
              <h1
                style={{
                  fontFamily: "var(--font-inter), sans-serif",
                  fontSize: "clamp(24px, 5vw, 36px)",
                  fontWeight: 600,
                  lineHeight: "clamp(32px, 6vw, 44px)",
                  letterSpacing: "-0.72px",
                  color: "#404968",
                  margin: 0,
                }}
              >
                How can we{" "}
                <span style={{ color: "var(--accent-color, #3658D8)" }}>help you?</span>
              </h1>
            ) : null}
            {isTavusOpen && onTavusModeChange && onTavusClose ? (
              <div style={{ width: "min(100%, 460px)", marginTop: 0 }}>
                <TavusVideoModal
                  isOpen
                  inline
                  isLoading={isStartingVideoChat}
                  conversationUrl={tavusConversationUrl}
                  meetingToken={tavusMeetingToken}
                  error={tavusError}
                  mode={tavusMode}
                  onModeChange={onTavusModeChange}
                  onClose={onTavusClose}
                  onTranscript={onTavusTranscript}
                />
              </div>
            ) : onStartVideoChat ? (
              <button
                onClick={onStartVideoChat}
                disabled={isStartingVideoChat}
                style={{
                  border: "none",
                  borderRadius: "24px",
                  background: "#4561D7",
                  color: "#FFFFFF",
                  padding: "14px 28px",
                  fontFamily: "var(--font-inter), sans-serif",
                  fontSize: "16px",
                  lineHeight: "20px",
                  fontWeight: 500,
                  cursor: isStartingVideoChat ? "wait" : "pointer",
                  opacity: isStartingVideoChat ? 0.82 : 1,
                  marginTop: "16px",
                }}
              >
                {isStartingVideoChat ? "Joining..." : `Join ${tavusAssistantName}'s call`}
              </button>
            ) : null}
          </div>

          <div
            style={{
              width: "100%",
              maxWidth: "417px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginLeft: "auto",
              marginRight: "auto",
              marginBottom: isTavusOpen ? 0 : "48px",
            }}
          >
            <div style={{ flex: 1, height: "1px", backgroundColor: "#DCDFEA" }} />
            <div
              style={{
                width: "2.63px",
                height: "2.63px",
                borderRadius: "50%",
                backgroundColor: "#DCDFEA",
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1, height: "1px", backgroundColor: "#DCDFEA" }} />
          </div>
        </div>

        {grouped.map(({ message, isLastInGroup }, i) => (
          <div key={message.id} style={{ marginTop: i === 0 ? 0 : grouped[i - 1].gap }}>
            <MessageBubble
              text={message.text}
              sender={message.sender}
              timestamp={message.timestamp}
              showTimestamp={isLastInGroup}
              isLastInGroup={isLastInGroup}
              typingDuration={typingDurationById[message.id] ?? 0}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
