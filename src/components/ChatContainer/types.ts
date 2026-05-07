export interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export interface ApiMessage {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: string;
}

export function toMessage(apiMessage: ApiMessage): Message {
  return {
    ...apiMessage,
    timestamp: new Date(apiMessage.timestamp),
  };
}
