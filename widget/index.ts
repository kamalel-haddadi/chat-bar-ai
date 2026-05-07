import { mountWidget } from "./mount";
import type { WidgetConfig } from "./types";

function parseBoolean(value: string | undefined) {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

function init() {
  if (document.getElementById("chat-widget-host")) {
    return;
  }

  const script =
    (document.currentScript as HTMLScriptElement | null) ??
    document.querySelector<HTMLScriptElement>("script[data-api-url]");

  const dataConfig: Partial<WidgetConfig> = script
    ? {
        apiUrl: script.dataset.apiUrl,
        model: script.dataset.model,
        systemPrompt: script.dataset.systemPrompt,
        placeholder: script.dataset.placeholder,
        greeting: script.dataset.greeting,
        accentColor: script.dataset.accentColor,
        tavusEnabled: parseBoolean(script.dataset.tavusEnabled),
        tavusApiUrl: script.dataset.tavusApiUrl,
        tavusPersonaId: script.dataset.tavusPersonaId,
        tavusReplicaId: script.dataset.tavusReplicaId,
        tavusConversationName: script.dataset.tavusConversationName,
        tavusCustomGreeting: script.dataset.tavusCustomGreeting,
        tavusCallbackUrl: script.dataset.tavusCallbackUrl,
        tavusAssistantName: script.dataset.tavusAssistantName,
        tavusAssistantImageUrl: script.dataset.tavusAssistantImageUrl,
      }
    : {};

  const windowConfig =
    (window as unknown as Record<string, unknown>).__CHAT_WIDGET_CONFIG__ as
      | Partial<WidgetConfig>
      | undefined;

  const config: WidgetConfig = {
    ...dataConfig,
    ...windowConfig,
  };

  const widget = mountWidget(config);

  (window as unknown as Record<string, unknown>).__chatWidget = widget;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
