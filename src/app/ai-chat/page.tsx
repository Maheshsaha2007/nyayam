"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Send,
  AlertCircle,
  ThumbsUp,
  UserCheck,
  PlusCircle,
  Scale,
  FileText,
  BookOpen,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import type { ChatSession } from "@/lib/types";

const STARTER_PROMPTS = [
  "My landlord is refusing to return my ₹45,000 security deposit after I vacated.",
  "Someone defrauded ₹18,000 from my bank account via a fake UPI link.",
  "A client's cheque for ₹1,20,000 bounced due to insufficient funds.",
  "My former employer has withheld my last 2 months' salary and relieving letter.",
];

function renderFormattedContent(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export default function AiChatPage() {
  const { user } = useApp();
  const [history, setHistory] = useState<ChatSession[]>([]);
  const [activeChat, setActiveChat] = useState<ChatSession | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      fetch("/api/ai-chat")
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data.chats)) {
            setHistory(data.chats);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages.length]);

  async function sendMessage(text: string) {
    if (!text.trim() || sending) return;
    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeChat?.id,
          message: text.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to get response.");
        return;
      }
      setActiveChat(data.chat);
      setInput("");
      setHistory((prev) => {
        const exists = prev.some((c) => c.id === data.chat.id);
        if (exists) {
          return prev.map((c) => (c.id === data.chat.id ? data.chat : c));
        }
        return [data.chat, ...prev];
      });
    } catch {
      setError("Network error while contacting NYAY AI.");
    } finally {
      setSending(false);
    }
  }

  async function submitFeedback(
    messageId: string,
    feedback: "helpful" | "not-satisfied"
  ) {
    if (!activeChat) return;
    try {
      const res = await fetch("/api/ai-chat/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: activeChat.id,
          messageId,
          feedback,
        }),
      });
      const data = await res.json();
      if (res.ok && data.chat) {
        setActiveChat(data.chat);
      }
    } catch {
      // Ignore non-critical feedback error
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Mandatory Visible Disclaimer */}
      <div
        role="note"
        className="mb-4 p-3.5 bg-saffron-50 border border-saffron-100 rounded-sm flex items-start gap-2.5 text-xs sm:text-sm text-saffron-700"
      >
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <strong>Legal Disclaimer:</strong> NYAY AI provides informational
          preliminary guidance under Indian statutes and is{" "}
          <strong>not a substitute for a qualified lawyer</strong>. For formal
          legal advice or representation, consult a Bar Council–verified
          advocate.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[72vh]">
        {/* Left Sidebar: Saved Chats */}
        <aside className="lg:col-span-3 bg-parchment-50 border border-parchment-300 rounded-sm p-4 flex flex-col">
          <button
            type="button"
            onClick={() => setActiveChat(null)}
            className="w-full py-2.5 px-3 bg-navy-900 text-white text-sm font-semibold rounded-sm hover:bg-navy-800 flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            New Legal Query
          </button>

          <div className="mt-5 flex-1 overflow-y-auto space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-500 mb-2">
              Saved Consultation Chats
            </h2>
            {!user ? (
              <div className="p-3 bg-parchment-100 border border-parchment-300 rounded-sm text-xs text-ink-700 space-y-2">
                <p>Sign in with Aadhaar e-KYC to save chat transcripts to your profile.</p>
                <Link
                  href="/login?next=/ai-chat"
                  className="inline-block font-semibold text-navy-900 underline"
                >
                  Login / Verify Now
                </Link>
              </div>
            ) : history.length === 0 ? (
              <p className="text-xs text-ink-500">
                No past chats yet. Your current conversation will be saved automatically.
              </p>
            ) : (
              history.map((chat) => (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => setActiveChat(chat)}
                  className={`w-full text-left p-2.5 rounded-sm border text-xs transition-colors ${
                    activeChat?.id === chat.id
                      ? "bg-white border-navy-900 text-navy-900 font-semibold"
                      : "bg-parchment-100 border-parchment-200 text-ink-700 hover:border-parchment-400"
                  }`}
                >
                  <div className="truncate">{chat.title}</div>
                  <div className="text-[11px] text-ink-500 mt-1 uppercase">
                    {chat.detectedCategory.replace("-", " ")}
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Main Chat Area */}
        <section className="lg:col-span-9 bg-parchment-50 border border-parchment-300 rounded-sm flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 bg-navy-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Scale className="w-5 h-5 text-saffron-500" aria-hidden="true" />
              <div>
                <h1 className="font-serif font-bold text-base">
                  NYAY AI — Preliminary Indian Legal Assistant
                </h1>
                <p className="text-[11px] text-parchment-300">
                  BNS / BNSS / Civil &amp; Consumer Law Orientation
                </p>
              </div>
            </div>
            {activeChat && (
              <Link
                href={`/lawyers?category=${activeChat.detectedCategory}&fromChat=${activeChat.id}`}
                className="text-xs font-semibold px-3 py-1.5 bg-saffron-500 hover:bg-saffron-600 text-white rounded-sm"
              >
                Talk to a Lawyer
              </Link>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 p-5 overflow-y-auto space-y-5 max-h-[58vh]">
            {!activeChat ? (
              <div className="max-w-2xl mx-auto py-8 space-y-6">
                <div className="text-center space-y-2">
                  <h2 className="font-serif text-2xl font-bold text-navy-900">
                    Describe your legal issue in plain words
                  </h2>
                  <p className="text-sm text-ink-700">
                    NYAY AI will ask brief clarifying questions, then outline
                    step-by-step actions, applicable Indian laws, and required
                    documents.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-left p-3.5 bg-white border border-parchment-300 hover:border-navy-900 rounded-sm text-xs sm:text-sm text-ink-700 transition-colors"
                    >
                      &ldquo;{prompt}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeChat.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-2xl rounded-sm p-4 text-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-navy-900 text-white"
                        : "bg-white border border-parchment-300 text-ink-900"
                    }`}
                  >
                    <p className="whitespace-pre-line">{renderFormattedContent(msg.content)}</p>

                    {/* Clarifying Questions */}
                    {msg.clarifyingQuestions && msg.clarifyingQuestions.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-parchment-200 space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-saffron-600">
                          Clarifying Questions
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-ink-700">
                          {msg.clarifyingQuestions.map((q) => (
                            <li key={q}>{q}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Structured Legal Guidance */}
                    {msg.guidance && (
                      <div className="mt-4 pt-4 border-t border-parchment-300 space-y-4">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2 flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-saffron-600" aria-hidden="true" />
                            Step-by-Step Guidance
                          </h3>
                          <ol className="list-decimal pl-5 space-y-1.5 text-ink-700">
                            {msg.guidance.steps.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ol>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2 flex items-center gap-1.5">
                            <Scale className="w-3.5 h-3.5 text-maroon-700" aria-hidden="true" />
                            Applicable Indian Laws &amp; Sections
                          </h3>
                          <div className="space-y-2">
                            {msg.guidance.applicableLaws.map((law) => (
                              <div
                                key={law.section}
                                className="p-2.5 bg-parchment-50 border border-parchment-200 rounded-sm"
                              >
                                <div className="font-semibold text-navy-900 text-xs">
                                  {law.section}
                                </div>
                                <div className="text-xs text-ink-700 mt-0.5">
                                  {law.description}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-navy-900" aria-hidden="true" />
                            Documents Needed
                          </h3>
                          <ul className="list-disc pl-5 space-y-1 text-xs text-ink-700">
                            {msg.guidance.documentsNeeded.map((doc) => (
                              <li key={doc}>{doc}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Required Action Buttons after each AI answer */}
                    {msg.sender === "assistant" && (
                      <div className="mt-4 pt-3 border-t border-parchment-200 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => submitFeedback(msg.id, "helpful")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
                            msg.feedback === "helpful"
                              ? "bg-navy-900 text-white border-navy-900"
                              : "bg-parchment-50 text-ink-700 border-parchment-300 hover:border-navy-900"
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                          {msg.feedback === "helpful" ? "Marked Helpful" : "This helped"}
                        </button>

                        <Link
                          href={`/lawyers?category=${activeChat.detectedCategory}&fromChat=${activeChat.id}`}
                          onClick={() => submitFeedback(msg.id, "not-satisfied")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm bg-maroon-700 hover:bg-maroon-800 text-white transition-colors"
                        >
                          <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          Not satisfied? Talk to a lawyer
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>

          {error && (
            <div className="px-5 py-2 bg-maroon-50 text-maroon-800 text-xs border-t border-maroon-100">
              {error}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-4 bg-white border-t border-parchment-300 flex gap-3"
          >
            <label htmlFor="ai-chat-input" className="sr-only">
              Legal query message
            </label>
            <input
              id="ai-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your legal problem or reply to the clarifying questions..."
              aria-label="Legal query message"
              className="flex-1 px-3.5 py-2.5 bg-parchment-50 border border-parchment-400 rounded-sm text-sm text-ink-900"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-5 py-2.5 bg-navy-900 hover:bg-navy-800 disabled:opacity-50 text-white text-sm font-semibold rounded-sm inline-flex items-center gap-2"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {sending ? "Analyzing..." : "Send"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
