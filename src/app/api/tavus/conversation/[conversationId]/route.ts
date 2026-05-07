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

  return "Unable to fetch Tavus conversation details.";
}

function normalizeTranscriptEntry(entry: unknown) {
  if (!entry || typeof entry !== "object") {
    return null;
  }

  const rawRole =
    "role" in entry && typeof entry.role === "string"
      ? entry.role
      : "speaker" in entry && typeof entry.speaker === "string"
        ? entry.speaker
        : null;
  const rawContent =
    "content" in entry && typeof entry.content === "string"
      ? entry.content
      : "text" in entry && typeof entry.text === "string"
        ? entry.text
        : "speech" in entry && typeof entry.speech === "string"
          ? entry.speech
          : "message" in entry && typeof entry.message === "string"
            ? entry.message
            : null;
  const role = normalizeRole(rawRole);
  const content = rawContent ? cleanTranscriptContent(rawContent) : null;

  if (
    role !== "system" &&
    role !== "user" &&
    role !== "assistant"
  ) {
    return null;
  }

  if (!content) {
    return null;
  }

  return { role, content };
}

function normalizeRole(role: string | null) {
  if (!role) {
    return null;
  }

  const normalized = role.toLowerCase();

  if (normalized === "replica" || normalized === "bot" || normalized === "ai") {
    return "assistant";
  }

  if (normalized === "human" || normalized === "customer") {
    return "user";
  }

  return normalized;
}

function cleanTranscriptContent(content: string) {
  return content
    .replace(/<emotion\b[^>]*\/?>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

function getNestedTranscript(payload: Record<string, unknown>) {
  const transcriptCandidates: unknown[] = [];

  if (Array.isArray(payload.transcript)) {
    transcriptCandidates.push(payload.transcript);
  }

  const events = payload.events;

  if (Array.isArray(events)) {
    events.forEach((event) => {
      if (!event || typeof event !== "object") {
        return;
      }

      const properties =
        "properties" in event && event.properties && typeof event.properties === "object"
          ? event.properties
          : null;

      if (
        properties &&
        "transcript" in properties &&
        Array.isArray(properties.transcript)
      ) {
        transcriptCandidates.push(properties.transcript);
      }
    });
  }

  return transcriptCandidates
    .flatMap((transcript) => transcript as unknown[])
    .map(normalizeTranscriptEntry)
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
}

function extractShutdownReason(payload: Record<string, unknown>) {
  if (typeof payload.shutdown_reason === "string") {
    return payload.shutdown_reason;
  }

  const system = payload.system;

  if (!system || typeof system !== "object") {
    return null;
  }

  const shutdown =
    "shutdown" in system
      ? system.shutdown
      : null;

  if (!shutdown || typeof shutdown !== "object") {
    return null;
  }

  return "shutdown_reason" in shutdown &&
    typeof shutdown.shutdown_reason === "string"
    ? shutdown.shutdown_reason
    : null;
}

export async function GET(_request: Request, context: RouteContext) {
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

  const tavusResponse = await fetch(
    `https://tavusapi.com/v2/conversations/${encodeURIComponent(conversationId)}?verbose=true`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      cache: "no-store",
    },
  );

  const data = (await tavusResponse.json().catch(() => ({}))) as Record<string, unknown>;

  if (!tavusResponse.ok) {
    return NextResponse.json(
      { error: extractErrorMessage(data) },
      { status: tavusResponse.status },
    );
  }

  const transcript = getNestedTranscript(data);

  return NextResponse.json({
    conversationId:
      typeof data.conversation_id === "string" ? data.conversation_id : conversationId,
    status: typeof data.status === "string" ? data.status : null,
    shutdownReason: extractShutdownReason(data),
    transcript,
  });
}
