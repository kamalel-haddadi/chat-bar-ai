"use client";

import { useState, useCallback, useRef, type Dispatch, type MutableRefObject, type SetStateAction } from "react";
import DailyIframe from "@daily-co/daily-js";
import { ChatBar } from "@/components/ChatBar";
import { toMessage } from "@/components/ChatContainer";
import type { Message, ApiMessage } from "@/components/ChatContainer";
import { DocsSection } from "@/components/DocsSection";
import {
  createTavusConversation,
  endTavusConversation,
  sendUserTextToTavus,
  waitForTavusTranscript,
  requestMicrophoneAccess,
  type TavusTranscriptEntry,
  type TavusSessionMode,
} from "@/lib/tavus-client";

const CHAT_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL ?? "/api/chat";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function createBotResponse(text: string): ApiMessage {
  return {
    id: `bot-${Date.now()}`,
    text,
    sender: "bot",
    timestamp: new Date().toISOString(),
  };
}

function createGreetingMessage(): ApiMessage {
  return {
    id: "greeting",
    text: "How can I help you today?",
    sender: "bot",
    timestamp: new Date().toISOString(),
  };
}

function appendTranscriptMessages(
  transcript: TavusTranscriptEntry[],
  conversationId: string,
  setMessages: Dispatch<SetStateAction<Message[]>>,
  chatHistoryRef: MutableRefObject<ChatMessage[]>,
) {
  const spokenMessages = transcript.filter(
    (entry) => entry.role === "user" || entry.role === "assistant",
  );

  if (spokenMessages.length === 0) {
    return;
  }

  const baseTime = Date.now();
  const transcriptMessages = spokenMessages.map((entry, index) =>
    toMessage({
      id: `tavus-${conversationId}-${index}`,
      text: entry.content,
      sender: entry.role === "user" ? "user" : "bot",
      timestamp: new Date(baseTime + index * 1000).toISOString(),
    }),
  );

  setMessages((prev) => [...prev, ...transcriptMessages]);

  spokenMessages.forEach((entry) => {
    chatHistoryRef.current.push({
      role: entry.role,
      content: entry.content,
    });
  });
}

const FREE_MESSAGE_LIMIT = 3;
const TAVUS_ENABLED = process.env.NEXT_PUBLIC_TAVUS_ENABLED === "true";
const TAVUS_API_URL =
  process.env.NEXT_PUBLIC_TAVUS_API_URL ?? "/api/tavus/conversation";
const TAVUS_CONVERSATION_NAME =
  process.env.NEXT_PUBLIC_TAVUS_CONVERSATION_NAME ??
  "Website customer support video chat";
const TAVUS_CUSTOM_GREETING = process.env.NEXT_PUBLIC_TAVUS_CUSTOM_GREETING;
const TAVUS_ASSISTANT_NAME =
  process.env.NEXT_PUBLIC_TAVUS_ASSISTANT_NAME ?? "Mariam";
const DEFAULT_SYSTEM_PROMPT =
  "You are a friendly and helpful customer support assistant. Keep your answers concise and helpful.";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>(() => [
    toMessage(createGreetingMessage()),
  ]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLimited, setIsLimited] = useState(false);
  const [isTavusOpen, setIsTavusOpen] = useState(false);
  const [isStartingTavus, setIsStartingTavus] = useState(false);
  const [isEndingTavus, setIsEndingTavus] = useState(false);
  const [tavusConversationId, setTavusConversationId] = useState<string | null>(null);
  const [tavusConversationUrl, setTavusConversationUrl] = useState<string | null>(null);
  const [tavusMeetingToken, setTavusMeetingToken] = useState<string | null>(null);
  const [tavusError, setTavusError] = useState<string | null>(null);
  const [tavusMode, setTavusMode] = useState<TavusSessionMode>("video");

  const chatHistoryRef = useRef<ChatMessage[]>([
    {
      role: "system",
      content: DEFAULT_SYSTEM_PROMPT,
    },
  ]);
  const userMessageCountRef = useRef(0);
  const receivedLiveTranscriptRef = useRef(false);

  const handleTavusTranscript = useCallback(
    (role: "user" | "assistant", text: string) => {
      const apiMessage: ApiMessage = {
        id: `tavus-live-${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text,
        sender: role === "user" ? "user" : "bot",
        timestamp: new Date().toISOString(),
      };
      receivedLiveTranscriptRef.current = true;
      setMessages((prev) => [...prev, toMessage(apiMessage)]);
      chatHistoryRef.current.push({ role, content: text });
    },
    [],
  );

  const handleSend = useCallback(async (text: string) => {
    const userMessageApi: ApiMessage = {
      id: `user-${Date.now()}`,
      text,
      sender: "user",
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, toMessage(userMessageApi)]);
    setIsOpen(true);

    if (isTavusOpen && tavusConversationId) {
      chatHistoryRef.current.push({ role: "user", content: text });
      try {
        const callObject = DailyIframe.getCallInstance();
        sendUserTextToTavus(callObject, tavusConversationId, text);
      } catch (error) {
        console.error("Failed to send text to Tavus call", error);
      }
      return;
    }

    userMessageCountRef.current += 1;

    if (userMessageCountRef.current >= FREE_MESSAGE_LIMIT) {
      setMessages((prev) => [
        ...prev,
        toMessage(
          createBotResponse("You need to sign up.")
        ),
      ]);
      setIsLimited(true);
      return;
    }

    chatHistoryRef.current.push({ role: "user", content: text });

    try {
      const res = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: chatHistoryRef.current }),
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error.message ?? data.error);
      }

      const reply =
        data.choices?.[0]?.message?.content ?? "Sorry, something went wrong.";

      chatHistoryRef.current.push({ role: "assistant", content: reply });

      setMessages((prev) => [...prev, toMessage(createBotResponse(reply))]);
    } catch (error) {
      console.error("Chat request failed", error);
      chatHistoryRef.current.pop();

      const detail = error instanceof Error ? error.message : "";
      setMessages((prev) => [
        ...prev,
        toMessage(
          createBotResponse(
            detail
              ? `Sorry, I couldn't connect: ${detail}`
              : "Sorry, I couldn't connect. Please try again."
          )
        ),
      ]);
    }
  }, [isTavusOpen, tavusConversationId]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
  }, []);

  const handleCloseTavus = useCallback(() => {
    const activeConversationId = tavusConversationId;

    setIsTavusOpen(false);
    setIsStartingTavus(false);
    setIsEndingTavus(false);
    setTavusConversationId(null);
    setTavusConversationUrl(null);
    setTavusMeetingToken(null);
    setTavusError(null);
    setTavusMode("video");

    if (!activeConversationId) {
      return;
    }

    void (async () => {
      setIsEndingTavus(true);

      try {
        await endTavusConversation(activeConversationId, TAVUS_API_URL);

        if (!receivedLiveTranscriptRef.current) {
          const details = await waitForTavusTranscript(
            activeConversationId,
            TAVUS_API_URL,
          );

          appendTranscriptMessages(
            details.transcript,
            activeConversationId,
            setMessages,
            chatHistoryRef,
          );
        }
      } catch (error) {
        console.error("Failed to end Tavus conversation", error);
      } finally {
        setIsEndingTavus(false);
      }
    })();
  }, [tavusConversationId]);

  const launchTavusSession = useCallback(async (mode: TavusSessionMode) => {
    if (tavusConversationId) {
      try {
        await endTavusConversation(tavusConversationId, TAVUS_API_URL);
      } catch (error) {
        console.error("Failed to end Tavus conversation before relaunch", error);
      }
    }

    receivedLiveTranscriptRef.current = false;
    setIsOpen(true);
    setIsTavusOpen(true);
    setIsStartingTavus(true);
    setIsEndingTavus(false);
    setTavusConversationId(null);
    setTavusConversationUrl(null);
    setTavusMeetingToken(null);
    setTavusError(null);
    setTavusMode(mode);

    try {
      await requestMicrophoneAccess();

      const conversation = await createTavusConversation({
        tavusApiUrl: TAVUS_API_URL,
        tavusConversationName: TAVUS_CONVERSATION_NAME,
        tavusCustomGreeting: TAVUS_CUSTOM_GREETING,
        mode,
        messages,
        systemPrompt: DEFAULT_SYSTEM_PROMPT,
      });

      setTavusConversationId(conversation.conversationId);
      setTavusConversationUrl(conversation.conversationUrl);
      setTavusMeetingToken(conversation.meetingToken);
    } catch (error) {
      setTavusError(
        error instanceof Error
          ? error.message
          : "Unable to start the Tavus video conversation.",
      );
    } finally {
      setIsStartingTavus(false);
    }
  }, [messages, tavusConversationId]);

  const handleStartVideoChat = useCallback(() => {
    void launchTavusSession("video");
  }, [launchTavusSession]);

  const handleModeChange = useCallback((mode: TavusSessionMode) => {
    if (mode === tavusMode || isStartingTavus || isEndingTavus || !isTavusOpen) {
      return;
    }

    setTavusMode(mode);
  }, [isEndingTavus, isStartingTavus, isTavusOpen, tavusMode]);

  return (
    <>
      <DocsSection />

      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 2147483647,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div style={{ pointerEvents: "auto" }}>
          <ChatBar
            messages={messages}
            isOpen={isOpen}
            disabled={isLimited}
            onStartVideoChat={TAVUS_ENABLED ? handleStartVideoChat : undefined}
            isStartingVideoChat={isStartingTavus}
            tavusAssistantName={TAVUS_ASSISTANT_NAME}
            isTavusOpen={isTavusOpen}
            tavusConversationUrl={tavusConversationUrl}
            tavusMeetingToken={tavusMeetingToken}
            tavusError={tavusError}
            tavusMode={tavusMode}
            onTavusModeChange={handleModeChange}
            onTavusClose={handleCloseTavus}
            onTavusTranscript={handleTavusTranscript}
            onSend={handleSend}
            onClose={handleClose}
            onOpen={handleOpen}
          />
        </div>
      </div>
    </>
  );
}
