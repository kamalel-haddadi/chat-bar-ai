import type { Message } from "@/components/ChatContainer";

const DEFAULT_TAVUS_API_URL = "/api/tavus/conversation";

export type TavusSessionMode = "video" | "audio";

export interface TavusClientConfig {
  tavusEnabled?: boolean;
  tavusApiUrl?: string;
  tavusPersonaId?: string;
  tavusReplicaId?: string;
  tavusConversationName?: string;
  tavusCustomGreeting?: string;
  tavusCallbackUrl?: string;
}

interface TavusConversationPayload {
  replicaId?: string;
  personaId?: string;
  conversationName?: string;
  conversationalContext?: string;
  customGreeting?: string;
  callbackUrl?: string;
  audioOnly?: boolean;
}

interface TavusConversationResponse {
  conversationId?: string | null;
  conversationUrl?: string | null;
  meetingToken?: string | null;
  error?: string;
}

export interface TavusTranscriptEntry {
  role: "system" | "user" | "assistant";
  content: string;
}

interface TavusConversationDetailsResponse {
  conversationId?: string | null;
  status?: string | null;
  shutdownReason?: string | null;
  transcript?: TavusTranscriptEntry[] | null;
  error?: string;
}

function getTavusApiBaseUrl(tavusApiUrl?: string) {
  return tavusApiUrl ?? DEFAULT_TAVUS_API_URL;
}

function buildTavusEndUrl(conversationId: string, tavusApiUrl?: string) {
  const baseUrl = getTavusApiBaseUrl(tavusApiUrl).replace(/\/$/, "");
  return `${baseUrl}/${encodeURIComponent(conversationId)}/end`;
}

function buildTavusConversationDetailsUrl(
  conversationId: string,
  tavusApiUrl?: string,
) {
  const baseUrl = getTavusApiBaseUrl(tavusApiUrl).replace(/\/$/, "");
  return `${baseUrl}/${encodeURIComponent(conversationId)}?verbose=true`;
}

function stopMediaStream(stream: MediaStream) {
  stream.getTracks().forEach((track) => track.stop());
}

function formatSpeaker(sender: Message["sender"]) {
  return sender === "user" ? "User" : "Assistant";
}

export function buildTavusConversationalContext(
  messages: Message[],
  systemPrompt?: string,
  mode: TavusSessionMode = "video",
) {
  const recentMessages = messages.slice(-8);
  const transcript = recentMessages
    .map((message) => `${formatSpeaker(message.sender)}: ${message.text}`)
    .join("\n");

  return [
    `The user is escalating from a website text chat into a Tavus ${mode} conversation.`,
    systemPrompt ? `Current text assistant instructions: ${systemPrompt}` : null,
    transcript ? `Recent text chat transcript:\n${transcript}` : null,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function createTavusConversation({
  tavusApiUrl,
  tavusPersonaId,
  tavusReplicaId,
  tavusConversationName,
  tavusCustomGreeting,
  tavusCallbackUrl,
  mode = "video",
  messages,
  systemPrompt,
}: TavusClientConfig & {
  mode?: TavusSessionMode;
  messages: Message[];
  systemPrompt?: string;
}) {
  const payload: TavusConversationPayload = {
    personaId: tavusPersonaId,
    replicaId: tavusReplicaId,
    conversationName: tavusConversationName,
    customGreeting: tavusCustomGreeting,
    callbackUrl: tavusCallbackUrl,
    audioOnly: mode === "audio",
    conversationalContext: buildTavusConversationalContext(messages, systemPrompt, mode),
  };

  const response = await fetch(tavusApiUrl ?? DEFAULT_TAVUS_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as TavusConversationResponse;

  if (!response.ok) {
    throw new Error(data.error ?? "Unable to start the Tavus video conversation.");
  }

  if (!data.conversationUrl) {
    throw new Error("Tavus did not return a conversation URL.");
  }

  return {
    conversationId: data.conversationId ?? null,
    conversationUrl: data.conversationUrl,
    meetingToken: data.meetingToken ?? null,
  };
}

export async function requestMicrophoneAccess() {
  if (
    typeof window === "undefined" ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== "function"
  ) {
    throw new Error("Microphone access is not supported in this browser.");
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: true,
    video: false,
  });

  stopMediaStream(stream);
}

export async function endTavusConversation(
  conversationId: string,
  tavusApiUrl?: string,
) {
  const response = await fetch(buildTavusEndUrl(conversationId, tavusApiUrl), {
    method: "POST",
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new Error(data.error ?? "Unable to end the Tavus conversation.");
  }
}

export async function getTavusConversationDetails(
  conversationId: string,
  tavusApiUrl?: string,
) {
  const response = await fetch(
    buildTavusConversationDetailsUrl(conversationId, tavusApiUrl),
    {
      method: "GET",
      cache: "no-store",
    },
  );

  const data = (await response.json().catch(() => ({}))) as TavusConversationDetailsResponse;

  if (!response.ok) {
    throw new Error(data.error ?? "Unable to fetch Tavus conversation details.");
  }

  return {
    conversationId: data.conversationId ?? conversationId,
    status: data.status ?? null,
    shutdownReason: data.shutdownReason ?? null,
    transcript: Array.isArray(data.transcript) ? data.transcript : [],
  };
}

export interface TavusAppMessage {
  message_type?: string;
  event_type?: string;
  conversation_id?: string;
  properties?: {
    role?: string;
    speech?: string;
    text?: string;
  };
}

export function parseTavusUtterance(
  payload: unknown,
): { role: "user" | "assistant"; text: string } | null {
  if (!payload || typeof payload !== "object") return null;
  const msg = payload as TavusAppMessage;
  if (msg.message_type !== "conversation") return null;
  if (msg.event_type !== "conversation.utterance") return null;
  const role = msg.properties?.role;
  const text = msg.properties?.speech?.trim();
  if (!text) return null;
  if (role === "user") return { role: "user", text };
  if (role === "replica" || role === "assistant") return { role: "assistant", text };
  return null;
}

export function sendUserTextToTavus(
  callObject: { sendAppMessage: (data: unknown, to?: string) => void } | null | undefined,
  conversationId: string,
  text: string,
) {
  if (!callObject) return;
  callObject.sendAppMessage(
    {
      message_type: "conversation",
      event_type: "conversation.respond",
      conversation_id: conversationId,
      properties: { text },
    },
    "*",
  );
}

export async function waitForTavusTranscript(
  conversationId: string,
  tavusApiUrl?: string,
  options?: {
    attempts?: number;
    intervalMs?: number;
  },
) {
  const attempts = options?.attempts ?? 10;
  const intervalMs = options?.intervalMs ?? 1500;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const details = await getTavusConversationDetails(conversationId, tavusApiUrl);

    if (details.transcript.length > 0) {
      return details;
    }

    if (attempt < attempts - 1) {
      await new Promise((resolve) => {
        window.setTimeout(resolve, intervalMs);
      });
    }
  }

  return {
    conversationId,
    status: null,
    shutdownReason: null,
    transcript: [],
  };
}
