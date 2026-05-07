import { createRoot } from "react-dom/client";
import { ChatWidget } from "./ChatWidget";
import type { WidgetConfig } from "./types";
import widgetStyles from "./styles.css?inline";

const FONT_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap";

function loadFont() {
  if (document.querySelector(`link[href="${FONT_URL}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = FONT_URL;
  document.head.appendChild(link);
}

export function mountWidget(config: WidgetConfig) {
  // Load Inter font in the document head (fonts are global, available inside shadow DOM)
  loadFont();

  // Create host element in the light DOM
  const host = document.createElement("div");
  host.id = "chat-widget-host";
  host.style.position = "fixed";
  host.style.inset = "0";
  host.style.pointerEvents = "none";
  host.style.zIndex = "2147483647";
  document.body.appendChild(host);

  // Attach Shadow DOM for style isolation
  const shadow = host.attachShadow({ mode: "open" });

  // Inject widget styles into the shadow root
  const styleEl = document.createElement("style");
  styleEl.textContent = widgetStyles;
  shadow.appendChild(styleEl);

  // Create React mount point inside shadow DOM
  const reactRoot = document.createElement("div");
  reactRoot.id = "chat-widget-root";
  reactRoot.style.position = "fixed";
  reactRoot.style.inset = "0";
  reactRoot.style.pointerEvents = "none";
  reactRoot.style.zIndex = "2147483647";
  shadow.appendChild(reactRoot);

  // Mount React
  const root = createRoot(reactRoot);
  root.render(<ChatWidget config={config} />);

  return {
    unmount: () => {
      root.unmount();
      host.remove();
    },
  };
}
