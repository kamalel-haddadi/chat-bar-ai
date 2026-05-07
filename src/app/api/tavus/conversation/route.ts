import { NextResponse } from "next/server";

const TAVUS_API_URL = "https://tavusapi.com/v2/conversations";

interface TavusConversationRequest {
  replicaId?: string;
  personaId?: string;
  conversationName?: string;
  conversationalContext?: string;
  customGreeting?: string;
  callbackUrl?: string;
  audioOnly?: boolean;
  requireAuth?: boolean;
  maxParticipants?: number;
  testMode?: boolean;
}

function appendMeetingToken(url: string, token?: string) {
  if (!token) {
    return url;
  }

  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}t=${encodeURIComponent(token)}`;
}

function extractErrorMessage(payload: unknown) {
  if (typeof payload === "string") {
    return payload;
  }

  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error;
  }

  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }

  return "Unable to create a Tavus conversation.";
}

export async function POST(request: Request) {
  const apiKey = process.env.TAVUS_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing TAVUS_API_KEY on the server." },
      { status: 500 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as TavusConversationRequest;
  const personaId = body.personaId ?? process.env.TAVUS_PERSONA_ID;
  const replicaId = body.replicaId ?? process.env.TAVUS_REPLICA_ID;

  if (!personaId && !replicaId) {
    return NextResponse.json(
      {
        error:
          "A Tavus persona or replica is required. Set TAVUS_PERSONA_ID or TAVUS_REPLICA_ID, or provide them in the request body.",
      },
      { status: 400 },
    );
  }

  const tavusPayload = {
    ...(personaId ? { persona_id: personaId } : {}),
    ...(replicaId ? { replica_id: replicaId } : {}),
    ...(body.conversationName ? { conversation_name: body.conversationName } : {}),
    ...(body.conversationalContext
      ? { conversational_context: body.conversationalContext }
      : {}),
    ...(body.customGreeting ? { custom_greeting: body.customGreeting } : {}),
    ...(body.callbackUrl ? { callback_url: body.callbackUrl } : {}),
    ...(typeof body.audioOnly === "boolean" ? { audio_only: body.audioOnly } : {}),
    ...(typeof body.requireAuth === "boolean"
      ? { require_auth: body.requireAuth }
      : {}),
    ...(typeof body.maxParticipants === "number"
      ? { max_participants: body.maxParticipants }
      : {}),
    ...(typeof body.testMode === "boolean" ? { test_mode: body.testMode } : {}),
  };

  const tavusResponse = await fetch(TAVUS_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify(tavusPayload),
    cache: "no-store",
  });

  const data = (await tavusResponse.json().catch(() => ({}))) as Record<string, unknown>;

  if (!tavusResponse.ok) {
    return NextResponse.json(
      { error: extractErrorMessage(data) },
      { status: tavusResponse.status },
    );
  }

  const conversationUrl =
    typeof data.conversation_url === "string" ? data.conversation_url : null;
  const meetingToken = typeof data.meeting_token === "string" ? data.meeting_token : undefined;

  return NextResponse.json({
    conversationId:
      typeof data.conversation_id === "string" ? data.conversation_id : null,
    conversationUrl: conversationUrl ?? null,
    rawConversationUrl: conversationUrl,
    meetingToken: meetingToken ?? null,
    tokenizedConversationUrl: conversationUrl
      ? appendMeetingToken(conversationUrl, meetingToken)
      : null,
    status: typeof data.status === "string" ? data.status : null,
  });
}
