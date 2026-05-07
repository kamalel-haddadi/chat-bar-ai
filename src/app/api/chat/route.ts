import { NextResponse } from "next/server";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

interface ChatRequest {
  model?: string;
  messages?: { role: "system" | "user" | "assistant"; content: string }[];
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: CORS_HEADERS });
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return reply(
      { error: { message: "Missing OPENAI_API_KEY on the server." } },
      500,
    );
  }

  const body = (await request.json().catch(() => ({}))) as ChatRequest;
  const messages = Array.isArray(body.messages) ? body.messages : [];

  if (messages.length === 0) {
    return reply({ error: { message: "No messages provided." } }, 400);
  }

  const model = body.model ?? process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  const response = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages }),
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    return reply(
      { error: { message: data?.error?.message ?? "OpenAI request failed." } },
      response.status,
    );
  }

  return reply(data);
}
