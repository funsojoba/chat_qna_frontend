"use client";

import Image from "next/image";
import SendIcon from "../public/send.svg";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [provider, setProvider] = useState<string>("openai");

  // Generate session_id once when user lands
  useEffect(() => {
    const existingSession = localStorage.getItem("session_id");
    if (existingSession) {
      setSessionId(existingSession);
    } else {
      const newSession = uuidv4();
      localStorage.setItem("session_id", newSession);
      setSessionId(newSession);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    // Optimistically add the user's message
    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          message: userMessage.content,
          provider: provider,
        }),
      });

      const data = await res.json();

      if (data && data.response) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.response },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Oops! Something went wrong." },
        ]);
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Server error. Please try again later." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-sans min-h-screen flex flex-col items-center p-4 sm:p-8 bg-gray-50">
      <main className="flex flex-col w-full max-w-3xl h-screen border border-gray-200 rounded-lg shadow-lg bg-white">
        {/* Chat messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <p className="text-center text-gray-400">
              Start chatting with the assistant...
            </p>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-xs sm:max-w-md p-3 rounded-xl shadow ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-br-none"
                    : "bg-gray-200 text-gray-900 rounded-bl-none"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-200 text-gray-600 rounded-xl p-3 shadow">
                Thinking...
              </div>
            </div>
          )}
        </div>

        {/* Chat input */}
        <form
          onSubmit={handleSubmit}
          className="p-3 border-t border-gray-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 border border-gray-300 text-black rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 flex items-center justify-center"
          >
            send
            {/* <Image src={SendIcon} alt="Send" width={18} height={18} /> */}
          </button>
        </form>
      </main>
    </div>
  );
}