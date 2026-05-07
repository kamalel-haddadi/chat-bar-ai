"use client";

import { useState, useRef, useCallback, useEffect, type KeyboardEvent, type ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChatContainer } from "@/components/ChatContainer";
import type { Message } from "@/components/ChatContainer";
import type { TavusSessionMode } from "@/lib/tavus-client";

export interface ChatBarProps {
  placeholder?: string;
  accentColor?: string;
  messages: Message[];
  isOpen: boolean;
  disabled?: boolean;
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
  onSend: (message: string) => void;
  onClose: () => void;
  onOpen?: () => void;
}

function SendIcon({ color = "#B9C0D4" }: { color?: string }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <motion.path
        d="M3.73481 3.65712C3.95802 3.6233 4.17255 3.6827 4.33833 3.74012C4.54061 3.81023 4.79163 3.9238 5.08442 4.05555L24.3081 12.7059C25.4069 13.22 25.4094 14.7872 24.3081 15.2958L5.09126 23.9432L5.06294 23.9559C4.78151 24.0826 4.53936 24.1916 4.34321 24.2597C4.15337 24.3254 3.89981 24.394 3.64204 24.3222C3.31639 24.2313 3.05205 23.9926 2.92915 23.6776C2.8321 23.4285 2.87485 23.1699 2.92134 22.9745C2.96992 22.7706 3.0555 22.515 3.15474 22.2186L3.16157 22.1981L4.75727 17.4296C5.02046 16.6433 5.15241 16.2504 5.39595 15.9599C5.61101 15.7033 5.887 15.5049 6.19868 15.3827C6.55162 15.2444 6.96617 15.2451 7.79536 15.246L11.8872 15.2499C12.4674 15.2498 13.008 14.8312 13.0737 14.2245L13.0805 14.1005C13.0805 13.4269 12.506 12.9502 11.8872 12.9501H7.83735C7.00694 12.9501 6.59091 12.9505 6.23774 12.8114C5.926 12.6886 5.6507 12.4886 5.43599 12.2313C5.19278 11.94 5.06183 11.5458 4.80024 10.7577L3.15376 5.79774L3.1479 5.78016C3.04925 5.48296 2.96453 5.22766 2.91645 5.02333C2.87053 4.82802 2.82869 4.56985 2.92622 4.32118L2.97895 4.20692C3.11653 3.94986 3.35378 3.75682 3.63813 3.67762L3.73481 3.65712Z"
        animate={{ fill: color }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 8.16667 8.16667"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M7.41667 0.75L0.75 7.41667M0.75 0.75L7.41667 7.41667"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChatBar({
  placeholder = "Ask any questions",
  accentColor: accentColorProp = "#3658D8",
  messages,
  isOpen,
  disabled = false,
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
  onSend,
  onClose,
  onOpen,
}: ChatBarProps) {
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(true);
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const MAX_TEXTAREA_HEIGHT = 150;

  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
    el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [value, resizeTextarea]);

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") return;
    const { body, documentElement } = document;
    const prevBody = body.style.overflow;
    const prevHtml = documentElement.style.overflow;
    body.style.overflow = "hidden";
    documentElement.style.overflow = "hidden";
    return () => {
      body.style.overflow = prevBody;
      documentElement.style.overflow = prevHtml;
    };
  }, [isOpen]);

  const hasText = value.trim().length > 0;
  const accentColor = (hasText || focused) ? accentColorProp : "#B9C0D4";
  const sendIconColor = hasText ? accentColorProp : "#B9C0D4";
  const hasConversation = messages.some((m) => m.sender === "user");

  const handleFocus = () => {
    setFocused(true);
    if (hasConversation && !isOpen && onOpen) {
      onOpen();
    }
  };

  const handleBlur = () => {
    setFocused(false);
  };

  const handleSend = () => {
    if (hasText && !disabled) {
      onSend(value.trim());
      setValue("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
  };

  const handleDismiss = () => {
    setVisible(false);
    onClose();
  };

  return (
    <>
      {/* Modal backdrop */}
      <motion.div
        onClick={onClose}
        initial={false}
        animate={{ opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(0, 0, 0, 0.35)",
          zIndex: 2147483646,
          pointerEvents: isOpen ? "auto" : "none",
        }}
      />

      {/* Keep one stable layout for both states to prevent opening shifts. */}
      <motion.div
        animate={{
          y: visible ? 0 : "100%",
          opacity: visible ? 1 : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 2147483647,
          display: "flex",
          flexDirection: "column-reverse",
          alignItems: "center",
          pointerEvents: "none",
          "--accent-color": accentColorProp,
        } as React.CSSProperties}
      >
        {/* Conversation panel — fills available space above the input */}
        <motion.div
          initial={false}
          animate={{
            y: isOpen ? 0 : "100%",
            opacity: isOpen ? 1 : 0,
          }}
          transition={{
            y: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
            opacity: { duration: 0.35, ease: "easeInOut" },
          }}
          style={{
            height: "80vh",
            flexShrink: 0,
            minHeight: 0,
            width: "100%",
            maxWidth: "900px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-end",
            paddingBottom: "0px",
            transformOrigin: "bottom center",
            pointerEvents: isOpen ? "auto" : "none",
          }}
        >
          <ChatContainer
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
        </motion.div>

        {/* Input bar — always visible, stays at the bottom */}
        <div
          style={{
            position: "absolute",
            zIndex: 2,
            flexShrink: 0,
            paddingTop: "36px",
            paddingBottom: "24px",
            pointerEvents: "auto",
            bottom: 0,
          }}
        >
          <motion.div
            animate={{
              backgroundColor: isOpen && focused ? accentColorProp : "#111322",
              opacity: isOpen && focused ? 0.45 : 0.65,
            }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            style={{
              position: "absolute",
              bottom: "8px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "min(689px, 90vw)",
              height: "40px",
              borderRadius: "50%",
              filter: "blur(49px)",
              pointerEvents: "none",
            }}
          />

          <motion.div
            animate={{
              borderColor: (hasText || focused) ? accentColor : "#eff1f5",
            }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              width: "min(560px, calc(100vw - 32px))",
              padding: "14px 16px",
              borderRadius: "16px",
              borderWidth: "1px",
              borderStyle: "solid",
              backgroundColor: "#ffffff",
            }}
          >
            <textarea
              ref={textareaRef}
              className="chatbar-textarea"
              value={value}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onFocus={handleFocus}
              onBlur={handleBlur}
              placeholder={disabled ? "Sign up to continue…" : placeholder}
              disabled={disabled}
              rows={1}
              style={{
                flex: "1 0 0",
                border: "none",
                outline: "none",
                background: "transparent",
                fontFamily: "var(--font-inter), 'Inter', sans-serif",
                fontSize: "16px",
                lineHeight: "24px",
                color: "#111322",
                padding: 0,
                resize: "none",
                height: "24px",
                maxHeight: `${MAX_TEXTAREA_HEIGHT}px`,
                overflowY: "hidden",
                opacity: disabled ? 0.5 : 1,
                cursor: disabled ? "not-allowed" : "text",
              }}
            />

            <button
              onClick={handleSend}
              disabled={disabled}
              style={{
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "none",
                border: "none",
                cursor: disabled ? "not-allowed" : "pointer",
                padding: 0,
                opacity: disabled ? 0.5 : 1,
              }}
              aria-label="Send message"
            >
              <SendIcon color={sendIconColor} />
            </button>

            <AnimatePresence>
              {!isOpen && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  onClick={handleDismiss}
                  style={{
                    position: "absolute",
                    top: "-27px",
                    right: "-1px",
                    width: "22px",
                    height: "22px",
                    borderRadius: "9999px",
                    backgroundColor: "rgba(0, 0, 0, 0.6)",
                    backdropFilter: "blur(2px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                  }}
                  aria-label="Close chat"
                >
                  <CloseIcon />
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
