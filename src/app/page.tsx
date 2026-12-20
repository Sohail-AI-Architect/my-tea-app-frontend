"use client";
import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [chat, setChat] = useState<{role: 'user' | 'bot', text: string}[]>([
    { role: 'bot', text: "Hello! I am your AI Assistant. How can I help you today? ✨" }
  ]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = input;
    setChat(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      // Dynamic Backend URL check karega: Pehle Environment Variable, nahi toh localhost backup
      const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

      const res = await fetch(`${backendUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });
      const data = await res.json();
      setChat(prev => [...prev, { role: 'bot', text: data.reply }]);
    } catch (error) {
      setChat(prev => [...prev, { role: 'bot', text: "Oops! Something went wrong. Please check if the backend is running." }]);
    }
    setLoading(false);
  };

  return (
    <main className="flex flex-col h-screen max-w-4xl mx-auto bg-gray-50">
      {/* Header */}
      <header className="p-6 bg-white border-b flex items-center justify-between shadow-sm">
        <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">
          AI Assistant <span className="text-blue-600">⚡</span>
        </h1>
        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" title="System Online"></div>
      </header>

      {/* Chat Messages */}
      <div className="flex-grow overflow-y-auto p-6 space-y-6">
        {chat.map((msg, i) => (
          <div key={i} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'bot' && <div className="text-3xl">🤖</div>}
            
            <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm leading-relaxed ${
              msg.role === 'user' 
              ? 'bg-blue-600 text-white rounded-br-none' 
              : 'bg-white border border-gray-200 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
            
            {msg.role === 'user' && <div className="text-3xl">👤</div>}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 ml-14 text-gray-400 italic">
            <span className="animate-bounce">●</span>
            <span className="animate-bounce delay-100">●</span>
            <span className="animate-bounce delay-200">●</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Section */}
      <div className="p-4 bg-white border-t">
        <div className="max-w-3xl mx-auto flex gap-2">
          <input 
            className="min-w-0 flex-1 p-4 bg-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition"
            placeholder="Type your message here..." 
            value={input} 
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button 
            className="shrink-0 whitespace-nowrap bg-blue-600 text-white px-5 sm:px-8 py-4 rounded-xl font-bold hover:bg-blue-700 transition active:scale-95 disabled:bg-gray-400" 
            onClick={sendMessage}
            disabled={loading}
          >
            Send
          </button>
        </div>
      </div>
    </main>
  );
}