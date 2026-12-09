import { useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { Bot, MessageSquare, Send, Trash2, X } from "lucide-react";
import AuthContext from "../context/AuthContext";

const CHAT_API_URL = "http://localhost:5000/api/chat";

const QUICK_PROMPTS = [
  "How do Time Credits work?",
  "Find Tech skills",
  "How do I offer a skill?",
];

const getInitialGreeting = (user) => ({
  role: "bot",
  text: user
    ? `Hi ${user.name}. Ask me about available skills, Time Credits (you have ${user.timeCredits ?? 0}), or how SkillSwap works.`
    : "Hi, I'm SwapBot. Ask me about available skills, Time Credits, or how SkillSwap works.",
});

const Chatbot = () => {
  const { user } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(() => [getInitialGreeting(user)]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  const sendMessage = async (rawText) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const { data } = await axios.post(CHAT_API_URL, {
        message: text,
        history: messages.slice(-6),
        userName: user?.name,
      });

      setMessages((prev) => [
        ...prev,
        { role: "bot", text: data.reply || "Sorry, I couldn't generate a response." },
      ]);
    } catch (error) {
      const errorText =
        error.response?.data?.message ||
        "Unable to reach SwapBot right now. Please make sure the server is running.";
      setMessages((prev) => [...prev, { role: "bot", text: errorText }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages([getInitialGreeting(user)]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 h-[460px] bg-[#131417] rounded-xl shadow-2xl border border-zinc-800 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#181A1E] border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-zinc-800 text-emerald-400 rounded-lg border border-zinc-700/70">
                <Bot size={18} />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-zinc-100 leading-tight">
                  SwapBot
                </h3>
                <p className="text-[11px] text-zinc-400">SkillSwap Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-zinc-400">
              <button
                type="button"
                onClick={handleReset}
                title="Clear chat"
                className="p-1.5 rounded-lg hover:bg-zinc-800 hover:text-zinc-100 transition-colors cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="p-1.5 rounded-lg hover:bg-zinc-800 hover:text-zinc-100 transition-colors cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#0E1013]">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-xl text-sm whitespace-pre-line leading-relaxed ${
                    msg.role === "user"
                      ? "bg-zinc-100 text-zinc-950 font-medium"
                      : "bg-[#181A1E] text-zinc-200 border border-zinc-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#181A1E] text-zinc-400 border border-zinc-800 px-3.5 py-2 rounded-xl text-sm">
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Chips */}
          {messages.length <= 2 && !loading && (
            <div className="px-3 py-2 bg-[#131417] border-t border-zinc-800/80 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="text-xs px-2.5 py-1 rounded-md bg-zinc-800/80 text-zinc-300 border border-zinc-700/60 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-[#131417] border-t border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about skills or credits..."
              maxLength={1000}
              className="flex-1 text-sm px-3 py-2 rounded-lg border border-zinc-800 focus:outline-none focus:border-zinc-600 bg-[#0B0C0E] text-zinc-100 placeholder-zinc-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2 rounded-lg bg-zinc-100 text-zinc-950 disabled:opacity-35 hover:bg-white transition-colors cursor-pointer"
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-13 h-13 rounded-full bg-zinc-100 hover:bg-white text-zinc-950 shadow-lg shadow-black/40 border border-zinc-300 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        aria-label={isOpen ? "Close SwapBot" : "Open SwapBot"}
      >
        {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
      </button>
    </div>
  );
};

export default Chatbot;
