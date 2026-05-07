import { NextResponse } from "next/server";

interface RouteContext {
  params: Promise<{
    conversationId: string;
  }>;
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

  return "Unable to end the Tavus conversation.";
}

export async function POST(_: Request, context: RouteContext) {
  const apiKey = process.env.TAVUS_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing TAVUS_API_KEY on the server." },
      { status: 500 },
    );
  }

  const { conversationId } = await context.params;

  if (!conversationId) {
    return NextResponse.json(
      { error: "Missing Tavus conversation ID." },
      { status: 400 },
    );
  }

  const response = await fetch(
    `https://tavusapi.com/v2/conversations/${encodeURIComponent(conversationId)}/end`,
    {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(
      { error: extractErrorMessage(data) },
      { status: response.status },
    );
  }

  return NextResponse.json({ ok: true });
}
