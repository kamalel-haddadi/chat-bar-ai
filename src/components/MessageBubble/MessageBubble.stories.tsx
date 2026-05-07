import { useState, useEffect } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MessageBubble, groupMessages } from "./MessageBubble";

const meta = {
  title: "Components/MessageBubble",
  component: MessageBubble,
  parameters: {
    layout: "centered",
    backgrounds: {
      default: "light-gray",
      values: [
        { name: "light-gray", value: "#f5f5f5" },
        { name: "white", value: "#ffffff" },
        { name: "dark", value: "#1a1a2e" },
      ],
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ width: "500px", padding: "24px" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MessageBubble>;

export default meta;
type Story = StoryObj<typeof meta>;

function minutesAgo(n: number) {
  return new Date(Date.now() - n * 60 * 1000);
}

export const UserMessage: Story = {
  args: {
    text: "Hey, can you help me with something?",
    sender: "user",
    timestamp: new Date(),
  },
};

export const BotMessage: Story = {
  args: {
    text: "Of course! I'd be happy to help. What do you need?",
    sender: "bot",
    timestamp: minutesAgo(3),
  },
};

export const LongMessage: Story = {
  args: {
    text: "This is a much longer message to demonstrate how the bubble gracefully expands to fit the content. The bubble should grow smoothly with a spring animation, maintaining its rounded corners and proper padding throughout the entire resize. Pretty cool, right?",
    sender: "user",
    timestamp: minutesAgo(60 * 5),
  },
};

export const ShortMessage: Story = {
  args: {
    text: "Hi!",
    sender: "user",
    timestamp: minutesAgo(60 * 24 * 3),
  },
};

export const TypingThenMessage: Story = {
  args: {
    text: "Sure, I can help you with that! Let me look into it.",
    sender: "bot",
    timestamp: new Date(),
    typingDuration: 2000,
  },
};

function secondsAgo(n: number) {
  return new Date(Date.now() - n * 1000);
}

function ConversationDemo() {
  const [messages, setMessages] = useState<
    { id: number; text: string; sender: "user" | "bot"; timestamp: Date; typingDuration: number }[]
  >([]);

  useEffect(() => {
    const timeline = [
      { delay: 300, text: "Hey!", sender: "user" as const, timestamp: minutesAgo(10), typingDuration: 0 },
      { delay: 800, text: "What's the weather like today?", sender: "user" as const, timestamp: secondsAgo(10 * 60 + 5), typingDuration: 0 },
      { delay: 1800, text: "Let me check that for you...", sender: "bot" as const, timestamp: minutesAgo(9), typingDuration: 1500 },
      {
        delay: 4500,
        text: "It's currently 72°F and sunny in your area.",
        sender: "bot" as const,
        timestamp: secondsAgo(9 * 60 - 10),
        typingDuration: 1200,
      },
      {
        delay: 6500,
        text: "Perfect day to go outside!",
        sender: "bot" as const,
        timestamp: secondsAgo(9 * 60 - 20),
        typingDuration: 800,
      },
      { delay: 8500, text: "Thanks!", sender: "user" as const, timestamp: new Date(), typingDuration: 0 },
      { delay: 9100, text: "That sounds great.", sender: "user" as const, timestamp: secondsAgo(2), typingDuration: 0 },
    ];

    const timers: ReturnType<typeof setTimeout>[] = [];

    timeline.forEach(({ delay, text, sender, timestamp, typingDuration }, i) => {
      timers.push(
        setTimeout(() => {
          setMessages((prev) => [...prev, { id: i, text, sender, timestamp, typingDuration }]);
        }, delay)
      );
    });

    return () => timers.forEach(clearTimeout);
  }, []);

  const grouped = groupMessages(messages);

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {grouped.map(({ message, isLastInGroup, gap }, i) => (
        <div key={message.id} style={{ marginTop: i === 0 ? 0 : grouped[i - 1].gap }}>
          <MessageBubble
            text={message.text}
            sender={message.sender}
            timestamp={message.timestamp}
            showTimestamp={isLastInGroup}
            isLastInGroup={isLastInGroup}
            typingDuration={message.typingDuration}
          />
        </div>
      ))}
    </div>
  );
}

export const Conversation: Story = {
  args: {
    text: "",
    sender: "user",
  },
  render: () => <ConversationDemo />,
};

function GrowingMessageDemo() {
  const fullTexts = [
    "Hi",
    "Hi there!",
    "Hi there! How are you doing today?",
    "Hi there! How are you doing today? I was wondering if you could help me with a project I'm working on.",
  ];
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % fullTexts.length);
    }, 2000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MessageBubble
      text={fullTexts[step]}
      sender="user"
      timestamp={new Date()}
    />
  );
}

export const GrowingBubble: Story = {
  args: {
    text: "",
    sender: "user",
  },
  render: () => <GrowingMessageDemo />,
};
