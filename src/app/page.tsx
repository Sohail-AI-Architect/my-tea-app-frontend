"use client";
import { useState, useRef, useEffect } from "react";
import { Coffee, Leaf, Send } from "lucide-react";
import ReactMarkdown from "react-markdown";

type Message = { role: "user" | "bot"; text: string };

const QUICK_PROMPTS = [
  "Authentic Kashmiri pink chai recipe",
  "Best temperature for Green Tea?",
  "Caffeine-free evening tea?",
  "Masala Chai spice ratio",
];

const WELCOME_MESSAGE =
  "Welcome to ChaiCraft — your AI Tea Sommelier. I can help you brew Kashmiri Chai, Masala Chai, Matcha, Oolong, green, black, and herbal teas, with exact temperatures, steeping times, spice pairings, and caffeine notes. What are you brewing today?";

function AssistantMessage({ text }: { text: string }) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ children }) => (
          <h2 className="mb-2 mt-3 font-display text-lg font-bold text-matcha first:mt-0">
            {children}
          </h2>
        ),
        h2: ({ children }) => (
          <h3 className="mb-2 mt-3 font-display text-base font-bold text-matcha first:mt-0">
            {children}
          </h3>
        ),
        h3: ({ children }) => (
          <h4 className="mb-1.5 mt-3 text-xs font-bold uppercase tracking-[0.12em] text-chai first:mt-0">
            {children}
          </h4>
        ),
        p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
        ul: ({ children }) => (
          <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0">
            {children}
          </ol>
        ),
        li: ({ children }) => <li className="pl-0.5">{children}</li>,
        strong: ({ children }) => (
          <strong className="font-semibold text-matcha">{children}</strong>
        ),
        em: ({ children }) => <em className="italic">{children}</em>,
        code: ({ children }) => (
          <code className="rounded bg-cream-dark px-1 py-0.5 text-[13px]">
            {children}
          </code>
        ),
        hr: () => <hr className="my-3 border-line" />,
        a: ({ children, href }) => (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-chai underline underline-offset-2"
          >
            {children}
          </a>
        ),
      }}
    >
      {text}
    </ReactMarkdown>
  );
}

export default function Home() {
  const [input, setInput] = useState("");
  const [chat, setChat] = useState<Message[]>([
    { role: "bot", text: WELCOME_MESSAGE },
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  const sendMessage = async (messageText?: string) => {
    const userMessage = (messageText ?? input).trim();
    if (!userMessage || loading) return;

    setChat((prev) => [...prev, { role: "user", text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      // Dynamic Backend URL check karega: Pehle Environment Variable, nahi toh localhost backup
      const backendUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

      const res = await fetch(`${backendUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const data = await res.json();
      if (!data?.reply) {
        throw new Error("Missing reply from backend");
      }
      setChat((prev) => [...prev, { role: "bot", text: data.reply }]);
    } catch (error) {
      setChat((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Oops! Something went wrong. Please check if the backend is running.",
        },
      ]);
    }
    setLoading(false);
  };

  return (
    <main className="flex h-screen flex-col bg-cream text-matcha">
      {/* Header */}
      <header className="border-b border-line bg-[#FFFDF9]/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-matcha text-cream shadow-soft">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-matcha sm:text-[1.7rem]">
                ChaiCraft
              </h1>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-chai sm:text-xs">
                AI Tea Sommelier
              </p>
              <p className="hidden truncate text-xs text-matcha/60 sm:block">
                Steeped wisdom for every cup
              </p>
            </div>
          </div>
          <div
            className="flex shrink-0 items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1.5 text-xs font-medium text-matcha/75"
            title="Tea sommelier online"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600"></span>
            </span>
            <span>Online</span>
          </div>
        </div>
      </header>

      {/* Chat Messages */}
      <section className="flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
          {chat.map((msg, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "bot" && (
                <div
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-matcha/10 text-matcha ring-1 ring-matcha/10"
                  aria-hidden="true"
                >
                  <Leaf className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] break-words rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-sm sm:max-w-[75%] ${
                  msg.role === "user"
                    ? "whitespace-pre-wrap rounded-br-md bg-chai text-white"
                    : "rounded-bl-md border border-line bg-white/90 text-[#24352C]"
                }`}
              >
                {msg.role === "bot" ? (
                  <AssistantMessage text={msg.text} />
                ) : (
                  msg.text
                )}
              </div>

              {msg.role === "user" && (
                <div
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-chai/15 text-chai ring-1 ring-chai/20"
                  aria-hidden="true"
                >
                  <Coffee className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-start gap-3">
              <div
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-matcha/10 text-matcha ring-1 ring-matcha/10"
                aria-hidden="true"
              >
                <Leaf className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-white/90 px-4 py-3 text-matcha/50">
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-chai"
                  style={{ animationDelay: "-0.3s" }}
                ></span>
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-chai"
                  style={{ animationDelay: "-0.15s" }}
                ></span>
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-chai"></span>
                <span className="ml-2 text-xs italic">
                  Brewing a thoughtful answer...
                </span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </section>

      {/* Quick prompts + Input Section */}
      <footer className="border-t border-line bg-[#FFFDF9]/95 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-4 pb-4 pt-3 sm:px-6">
          <div className="no-scrollbar -mx-1 mb-2.5 flex gap-2 overflow-x-auto px-1 pb-0.5 sm:flex-wrap sm:overflow-visible">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                disabled={loading}
                className="shrink-0 whitespace-nowrap rounded-full border border-chai/25 bg-chai-soft/60 px-3 py-1.5 text-xs font-medium text-matcha transition hover:border-chai/50 hover:bg-chai-soft disabled:cursor-not-allowed disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              className="min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 py-3.5 text-[15px] text-matcha outline-none transition placeholder:text-matcha/40 focus:border-chai/60 focus:ring-2 focus:ring-chai/20"
              placeholder="Ask about teas, brewing, pairings..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask the tea sommelier"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl bg-chai px-4 py-3.5 text-sm font-bold text-white transition hover:bg-chai-dark active:scale-95 disabled:cursor-not-allowed disabled:bg-chai/60 sm:px-6"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </footer>
    </main>
  );
}
