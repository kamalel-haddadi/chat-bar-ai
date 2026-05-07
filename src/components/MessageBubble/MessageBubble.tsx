"use client";

import { useState, useLayoutEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface MessageBubbleProps {
  text: string;
  sender?: "user" | "bot";
  timestamp?: Date;
  showTimestamp?: boolean;
  /** When true, the bubble gets a small corner on the sender's side (tail). Default true. */
  isLastInGroup?: boolean;
  /** Show typing dots for this duration (ms) before revealing the message. 0 = no dots. */
  typingDuration?: number;
}

const spring = {
  type: "spring" as const,
  damping: 25,
  stiffness: 300,
  mass: 0.8,
};

function formatTimestamp(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHr / 24);

  if (diffSec < 60) return "just now";
  if (diffMin === 1) return "1 minute ago";
  if (diffMin < 60) return `${diffMin} minutes ago`;
  if (diffHr === 1) return "1 hour ago";
  if (diffHr < 24) return `${diffHr} hours ago`;
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return "1 week ago";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function TypingDots() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "2px 0" }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -4, 0],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
          style={{
            width: "7px",
            height: "7px",
            borderRadius: "50%",
            backgroundColor: "#9098B1",
          }}
        />
      ))}
    </div>
  );
}

export function MessageBubble({
  text,
  sender = "user",
  timestamp,
  showTimestamp = true,
  isLastInGroup = true,
  typingDuration = 0,
}: MessageBubbleProps) {
  const isUser = sender === "user";
  const [showDots, setShowDots] = useState(typingDuration > 0);

  useLayoutEffect(() => {
    if (typingDuration <= 0) {
      setShowDots(false);
      return;
    }
    setShowDots(true);
    const timer = setTimeout(() => setShowDots(false), typingDuration);
    return () => clearTimeout(timer);
  }, [typingDuration, text]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={spring}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "4px",
        alignItems: isUser ? "flex-end" : "flex-start",
        width: "100%",
      }}
    >
      <motion.div
        layout
        initial={{ opacity: 0, scaleX: 0.4, scaleY: 0.6, x: isUser ? 30 : -30 }}
        animate={{ opacity: 1, scaleX: 1, scaleY: 1, x: 0 }}
        transition={spring}
        style={{
          backgroundColor: isUser ? "var(--accent-color, #3658D8)" : "#F9F9FB",
          padding: "10px 16px",
          borderRadius: isLastInGroup
            ? isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px"
            : "16px",
          maxWidth: "400px",
          minWidth: "40px",
          overflow: "hidden",
          transformOrigin: isUser ? "right center" : "left center",
        }}
      >
        <AnimatePresence mode="popLayout">
          {showDots ? (
            <motion.div
              key="dots"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.8, filter: "blur(4px)", transition: { duration: 0.2 } }}
            >
              <TypingDots />
            </motion.div>
          ) : (
            <motion.p
              key="text"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ opacity: { duration: 0.3, delay: 0.1 } }}
              style={{
                fontFamily: "var(--font-inter), 'Inter', sans-serif",
                fontSize: "15px",
                fontWeight: 400,
                lineHeight: "22px",
                color: isUser ? "#FFFFFF" : "#4A5578",
                margin: 0,
                wordBreak: "break-word",
                whiteSpace: "pre-wrap",
              }}
            >
              {text}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {showTimestamp && timestamp && !showDots && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          style={{
            fontFamily: "var(--font-inter), 'Inter', sans-serif",
            fontSize: "12px",
            fontWeight: 500,
            lineHeight: "18px",
            color: "#5D6B98",
            paddingLeft: isUser ? "0" : "8px",
          }}
        >
          {formatTimestamp(timestamp)}
        </motion.span>
      )}
    </motion.div>
  );
}

const GROUP_THRESHOLD_MS = 30_000;

export interface GroupedMessage<T extends { timestamp: Date; sender: string }> {
  message: T;
  isLastInGroup: boolean;
  gap: number;
}

export function groupMessages<T extends { timestamp: Date; sender: string }>(
  messages: T[],
): GroupedMessage<T>[] {
  return messages.map((msg, i) => {
    const next = messages[i + 1];
    const sameSender = next && next.sender === msg.sender;
    const withinThreshold =
      next &&
      Math.abs(next.timestamp.getTime() - msg.timestamp.getTime()) <= GROUP_THRESHOLD_MS;

    const isLastInGroup = !sameSender || !withinThreshold;

    return {
      message: msg,
      isLastInGroup,
      gap: isLastInGroup ? 12 : 4,
    };
  });
}
