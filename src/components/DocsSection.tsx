"use client";

import { useState, useCallback } from "react";

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  return (
    <div className="relative rounded-xl overflow-hidden" style={{ backgroundColor: "#0f1117" }}>
      {label && (
        <div
          className="flex items-center justify-between px-4 py-2 text-xs font-medium"
          style={{ color: "#8b92a8", borderBottom: "1px solid #1e2030" }}
        >
          <span>{label}</span>
        </div>
      )}
      <div className="relative">
        <pre className="overflow-x-auto p-4 text-sm leading-relaxed" style={{ color: "#c9d1d9" }}>
          <code>{code}</code>
        </pre>
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-all duration-200"
          style={{
            color: copied ? "#3fb950" : "#8b92a8",
            backgroundColor: copied ? "rgba(63, 185, 80, 0.1)" : "rgba(139, 146, 168, 0.1)",
            border: `1px solid ${copied ? "rgba(63, 185, 80, 0.2)" : "rgba(139, 146, 168, 0.15)"}`,
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

const OPTIONS = [
  {
    name: "apiUrl",
    attr: "data-api-url",
    type: "string",
    description: "URL of your chat API endpoint (Supabase Edge Function or custom route)",
  },
  {
    name: "model",
    attr: "data-model",
    type: "string",
    description: "AI model identifier to use for responses",
  },
  {
    name: "systemPrompt",
    attr: "data-system-prompt",
    type: "string",
    description: "System prompt that defines the assistant's behavior",
  },
  {
    name: "greeting",
    attr: "data-greeting",
    type: "string",
    description: "Initial greeting message shown to the user",
  },
  {
    name: "placeholder",
    attr: "data-placeholder",
    type: "string",
    description: "Placeholder text for the input field",
  },
  {
    name: "accentColor",
    attr: "data-accent-color",
    type: "string",
    description: "Accent color for the widget UI (hex value)",
  },
  {
    name: "tavusEnabled",
    attr: "data-tavus-enabled",
    type: "boolean",
    description: "Shows a Tavus video-chat launch button inside the chatbot",
  },
  {
    name: "tavusApiUrl",
    attr: "data-tavus-api-url",
    type: "string",
    description: "Server-side route that creates Tavus conversations",
  },
  {
    name: "tavusPersonaId",
    attr: "data-tavus-persona-id",
    type: "string",
    description: "Optional persona override for a specific product or page",
  },
  {
    name: "tavusReplicaId",
    attr: "data-tavus-replica-id",
    type: "string",
    description: "Optional replica override for a specific product or page",
  },
];

const QUICK_START_CODE = `<script
  src="https://your-domain.com/chat-widget.js"
  data-api-url="https://your-api.com/chat"
></script>`;

const DATA_ATTR_CODE = `<script
  src="https://your-domain.com/chat-widget.js"
  data-api-url="https://your-api.com/chat"
  data-model="gpt-4o-mini"
  data-system-prompt="You are a helpful support agent."
  data-greeting="Hi there! How can I help?"
  data-placeholder="Type your question..."
  data-accent-color="#3658D8"
  data-tavus-enabled="true"
  data-tavus-api-url="/api/tavus/conversation"
  data-tavus-persona-id="persona_123"
  data-tavus-replica-id="replica_123"
></script>`;

const JS_CONFIG_CODE = `<script>
  window.__CHAT_WIDGET_CONFIG__ = {
    apiUrl: "https://your-api.com/chat",
    model: "gpt-4o-mini",
    systemPrompt: "You are a helpful support agent.",
    greeting: "Hi there! How can I help?",
    placeholder: "Type your question...",
    accentColor: "#3658D8",
    tavusEnabled: true,
    tavusApiUrl: "/api/tavus/conversation",
    tavusPersonaId: "persona_123",
    tavusReplicaId: "replica_123",
  };
</script>
<script src="https://your-domain.com/chat-widget.js"></script>`;

function SectionNumber({ n }: { n: number }) {
  return (
    <span
      className="inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-semibold shrink-0"
      style={{ backgroundColor: "#eef1ff", color: "#3658D8" }}
    >
      {n}
    </span>
  );
}

export function DocsSection() {
  return (
    <main
      className="min-h-screen w-full"
      style={{
        fontFamily: "var(--font-inter), 'Inter', sans-serif",
        paddingBottom: "120px",
      }}
    >
      {/* Hero */}
      <section className="mx-auto max-w-2xl px-6 pt-20 pb-16 text-center">
        <div
          className="inline-block rounded-full px-3.5 py-1 text-xs font-medium tracking-wide mb-6"
          style={{ backgroundColor: "#eef1ff", color: "#3658D8" }}
        >
          INTEGRATION GUIDE
        </div>
        <h1
          className="text-4xl font-bold tracking-tight sm:text-5xl"
          style={{ color: "#111322", lineHeight: 1.15 }}
        >
          Add the Chat Widget{" "}
          <span style={{ color: "#3658D8" }}>to Your Website</span>
        </h1>
        <p
          className="mt-5 text-lg leading-relaxed"
          style={{ color: "#5a6178" }}
        >
          Embed a fully functional AI chat assistant on any website with a
          single script tag. No frameworks required.
        </p>
      </section>

      <div className="mx-auto max-w-2xl px-6 space-y-14">
        {/* Quick Start */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <SectionNumber n={1} />
            <h2 className="text-xl font-semibold" style={{ color: "#111322" }}>
              Quick Start
            </h2>
          </div>
          <p className="mb-4 text-sm leading-relaxed" style={{ color: "#5a6178" }}>
            Add this snippet before the closing{" "}
            <code
              className="rounded px-1.5 py-0.5 text-xs font-mono"
              style={{ backgroundColor: "#f4f5f7", color: "#3658D8" }}
            >
              {"</body>"}
            </code>{" "}
            tag of your HTML page. Replace the URLs with your own.
          </p>
          <CodeBlock code={QUICK_START_CODE} label="HTML" />
          <p className="mt-3 text-xs leading-relaxed" style={{ color: "#8b92a8" }}>
            The widget renders inside a Shadow DOM, so it won&apos;t interfere with
            your existing styles.
          </p>
          <p className="mt-2 text-xs leading-relaxed" style={{ color: "#8b92a8" }}>
            To enable Tavus, point <code>data-tavus-api-url</code> to a server route
            that creates conversations with your Tavus API key.
          </p>
        </section>

        {/* Configuration */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <SectionNumber n={2} />
            <h2 className="text-xl font-semibold" style={{ color: "#111322" }}>
              Configuration
            </h2>
          </div>
          <p className="mb-6 text-sm leading-relaxed" style={{ color: "#5a6178" }}>
            You can configure the widget using either HTML data attributes or a
            JavaScript object. If both are provided, the JavaScript config takes
            precedence.
          </p>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-3" style={{ color: "#111322" }}>
                Option A &mdash; Data Attributes
              </h3>
              <CodeBlock code={DATA_ATTR_CODE} label="HTML" />
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3" style={{ color: "#111322" }}>
                Option B &mdash; JavaScript Object
              </h3>
              <CodeBlock code={JS_CONFIG_CODE} label="HTML" />
            </div>
          </div>
        </section>

        {/* Options Reference */}
        <section>
          <div className="flex items-center gap-3 mb-4">
            <SectionNumber n={3} />
            <h2 className="text-xl font-semibold" style={{ color: "#111322" }}>
              Options Reference
            </h2>
          </div>
          <p className="mb-5 text-sm leading-relaxed" style={{ color: "#5a6178" }}>
            All options are optional. The widget works out of the box with
            sensible defaults.
          </p>

          <div
            className="overflow-hidden rounded-xl"
            style={{ border: "1px solid #e8eaef" }}
          >
            <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f8f9fb" }}>
                  <th
                    className="text-left px-4 py-3 font-semibold text-xs tracking-wide"
                    style={{ color: "#5a6178", borderBottom: "1px solid #e8eaef" }}
                  >
                    OPTION
                  </th>
                  <th
                    className="text-left px-4 py-3 font-semibold text-xs tracking-wide"
                    style={{ color: "#5a6178", borderBottom: "1px solid #e8eaef" }}
                  >
                    DATA ATTR
                  </th>
                  <th
                    className="text-left px-4 py-3 font-semibold text-xs tracking-wide"
                    style={{ color: "#5a6178", borderBottom: "1px solid #e8eaef" }}
                  >
                    DESCRIPTION
                  </th>
                </tr>
              </thead>
              <tbody>
                {OPTIONS.map((opt, i) => (
                  <tr
                    key={opt.name}
                    style={{
                      borderBottom:
                        i < OPTIONS.length - 1 ? "1px solid #e8eaef" : undefined,
                    }}
                  >
                    <td className="px-4 py-3">
                      <code
                        className="rounded px-1.5 py-0.5 text-xs font-mono"
                        style={{ backgroundColor: "#f4f5f7", color: "#3658D8" }}
                      >
                        {opt.name}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <code
                        className="text-xs font-mono"
                        style={{ color: "#5a6178" }}
                      >
                        {opt.attr}
                      </code>
                    </td>
                    <td className="px-4 py-3" style={{ color: "#5a6178" }}>
                      {opt.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
