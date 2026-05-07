import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ChatBar } from "./ChatBar";

const meta = {
  title: "Components/ChatBar",
  component: ChatBar,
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
  args: {
    messages: [],
    isOpen: false,
    onSend: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof ChatBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CustomPlaceholder: Story = {
  args: {
    placeholder: "Type your message here...",
  },
};

export const WithLongText: Story = {
  args: {
    placeholder: "Ask any questions",
  },
  play: async ({ canvasElement }) => {
    const textarea = canvasElement.querySelector(
      ".chatbar-textarea"
    ) as HTMLTextAreaElement | null;
    if (!textarea) return;

    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value"
    )?.set;

    const longText =
      "This is a really long message to demonstrate how the chat bar input grows in height as you type more text. " +
      "It should expand smoothly up to a maximum height and then become scrollable. " +
      "Here is even more text to make it overflow: Lorem ipsum dolor sit amet, consectetur adipiscing elit. " +
      "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.";

    nativeInputValueSetter?.call(textarea, longText);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    textarea.dispatchEvent(new Event("change", { bubbles: true }));
  },
};

export const OnDarkBackground: Story = {
  parameters: {
    backgrounds: { default: "dark" },
  },
};
