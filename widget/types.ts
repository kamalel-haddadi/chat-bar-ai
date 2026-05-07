export interface WidgetConfig {
  /** URL of the server-side proxy (Supabase Edge Function or your own API route) */
  apiUrl?: string;
  model?: string;
  systemPrompt?: string;
  placeholder?: string;
  greeting?: string;
  accentColor?: string;
  tavusEnabled?: boolean;
  /** Optional route that creates Tavus conversations server-side. Defaults to /api/tavus/conversation */
  tavusApiUrl?: string;
  /** Optional per-product override. If omitted, the server route can use TAVUS_PERSONA_ID. */
  tavusPersonaId?: string;
  /** Optional per-product override. If omitted, the server route can use TAVUS_REPLICA_ID. */
  tavusReplicaId?: string;
  tavusConversationName?: string;
  tavusCustomGreeting?: string;
  tavusCallbackUrl?: string;
  tavusAssistantName?: string;
  tavusAssistantImageUrl?: string;
}
