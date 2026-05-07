# Chat Bar

Embeddable website chatbot built with Next.js and a standalone widget bundle.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

This builds both the Next.js app and the embeddable widget bundle.

## Widget embed

```html
<script
  src="https://your-domain.com/chat-widget.js"
  data-api-url="https://your-api.com/chat"
  data-tavus-enabled="true"
  data-tavus-api-url="/api/tavus/conversation"
></script>
```

You can also pass config through `window.__CHAT_WIDGET_CONFIG__`.

## Tavus integration

This project now supports launching a Tavus video session from inside the chat UI.

### Server env vars

Create `.env.local` from [.env.example](/Users/yassirouakkari/Desktop/hard code/chat bar/.env.example):

```bash
cp .env.example .env.local
```

Required:

- `TAVUS_API_KEY`
- `TAVUS_PERSONA_ID` or `TAVUS_REPLICA_ID`

Optional:

- `NEXT_PUBLIC_TAVUS_ENABLED=true`
- `NEXT_PUBLIC_TAVUS_API_URL=/api/tavus/conversation`
- `NEXT_PUBLIC_TAVUS_CONVERSATION_NAME`
- `NEXT_PUBLIC_TAVUS_CUSTOM_GREETING`

### API route

`POST /api/tavus/conversation` creates a Tavus conversation on the server and returns the `conversation_url` ready to embed.

The client can optionally override:

- `tavusPersonaId`
- `tavusReplicaId`
- `tavusConversationName`
- `tavusCustomGreeting`
- `tavusCallbackUrl`

### Notes

- The Tavus API key stays server-side.
- The widget sends recent text-chat history as Tavus `conversational_context` so the video assistant inherits the ongoing support conversation.
- If Tavus authentication is later required, the server route can be extended to request `require_auth` and return the short-lived meeting token.
