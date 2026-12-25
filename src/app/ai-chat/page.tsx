"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Send,
  ThumbsUp,
  UserCheck,
  PlusCircle,
  Scale,
  FileText,
  BookOpen,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { NoticeBanner } from "@/components/NoticeBanner";
import { ChatMessageSkeleton } from "@/components/Skeletons";
import { clientFetch } from "@/lib/client-fetch";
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

function createOptimisticUserMsg(content: string) {
  return {
    id: `optimistic-${Math.random().toString(36).slice(2, 10)}`,
    sender: "user" as const,
    content,
    timestamp: new Date().toISOString(),
  };
}

export default function AiChatPage() {
  const { lang, user } = useApp();
  const copy = t(lang);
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
    endRef.current?.scrollIntoView({ behavior: "auto" });
  }, [activeChat?.messages.length]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setError("");
    setInput("");

    // Optimistic UI: immediately render the user's message while awaiting NYAY AI
    const prevChat = activeChat;
    const optimisticUserMsg = createOptimisticUserMsg(trimmed);
    setActiveChat((curr) =>
      curr
        ? { ...curr, messages: [...curr.messages, optimisticUserMsg] }
        : {
            id: "pending-chat",
            userId: user?.id ?? null,
            title: trimmed.slice(0, 58),
            detectedCategory: "others",
            messages: [optimisticUserMsg],
            status: "active",
            createdAt: optimisticUserMsg.timestamp,
            updatedAt: optimisticUserMsg.timestamp,
          }
    );

    setSending(true);
    try {
      const res = await clientFetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        timeoutMs: 10_000,
        body: JSON.stringify({
          sessionId: prevChat?.id,
          message: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActiveChat(prevChat);
        setInput(trimmed);
        setError(data.error || "Unable to get response.");
        return;
      }
      setActiveChat(data.chat);
      setHistory((prev) => {
        const exists = prev.some((c) => c.id === data.chat.id);
        if (exists) {
          return prev.map((c) => (c.id === data.chat.id ? data.chat : c));
        }
        return [data.chat, ...prev];
      });
    } catch {
      setActiveChat(prevChat);
      setInput(trimmed);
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
    const prevChat = activeChat;
    // Optimistic feedback update
    setActiveChat((curr) =>
      curr
        ? {
            ...curr,
            messages: curr.messages.map((m) =>
              m.id === messageId ? { ...m, feedback } : m
            ),
          }
        : curr
    );
    try {
      const res = await clientFetch("/api/ai-chat/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        timeoutMs: 5000,
        body: JSON.stringify({
          chatId: prevChat.id,
          messageId,
          feedback,
        }),
      });
      const data = await res.json();
      if (res.ok && data.chat) {
        setActiveChat(data.chat);
      } else {
        setActiveChat(prevChat);
      }
    } catch {
      setActiveChat(prevChat);
    }
  }

  return (
    <div className="portal-container py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { label: copy.breadcrumbs.home, href: "/" },
          { label: copy.breadcrumbs.aiChat },
        ]}
      />

      {/* Mandatory Important Notice Banner */}
      <NoticeBanner
        title={copy.notices.aiChatTitle}
        body={copy.notices.aiChatBody}
        className="mb-5"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[68vh]">
        {/* Left Sidebar: Saved Chats */}
        <aside className="lg:col-span-3 portal-card rounded-sm p-4 flex flex-col">
          <button
            type="button"
            onClick={() => setActiveChat(null)}
            className="w-full py-2.5 px-3 bg-teal-900 hover:bg-teal-800 text-white text-sm font-semibold rounded-sm flex items-center justify-center gap-2 transition-colors duration-150"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            {lang === "hi" ? "नया कानूनी प्रश्न" : "New Legal Query"}
          </button>

          <div className="mt-5 flex-1 overflow-y-auto space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-graphite-500 mb-2">
              {lang === "hi" ? "सहेजे गए चैट" : "Saved Consultation Chats"}
            </h2>
            {!user ? (
              <div className="p-3 bg-graphite-50 border border-graphite-200 rounded-sm text-xs text-graphite-700 space-y-2">
                <p>
                  {lang === "hi"
                    ? "चैट ट्रांसक्रिप्ट सहेजने के लिए आधार ई-केवाईसी से साइन इन करें।"
                    : "Sign in with Aadhaar e-KYC to save chat transcripts to your profile."}
                </p>
                <Link
                  href="/login?next=/ai-chat"
                  className="inline-block font-semibold text-teal-700 underline hover:text-teal-900"
                >
                  {lang === "hi" ? "लॉगिन / सत्यापन करें" : "Login / Verify Now"}
                </Link>
              </div>
            ) : history.length === 0 ? (
              <p className="text-xs text-graphite-500">
                {lang === "hi"
                  ? "अभी कोई पुराना चैट नहीं है। आपकी वर्तमान बातचीत स्वतः सहेजी जाएगी।"
                  : "No past chats yet. Your current conversation will be saved automatically."}
              </p>
            ) : (
              history.map((chat) => (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => setActiveChat(chat)}
                  className={`w-full text-left p-2.5 rounded-sm border text-xs transition-colors duration-150 ${
                    activeChat?.id === chat.id
                      ? "bg-teal-900 border-teal-900 text-white font-semibold"
                      : "bg-graphite-50 border-graphite-200 text-graphite-700 hover:border-teal-600"
                  }`}
                >
                  <div className="truncate">{chat.title}</div>
                  <div
                    className={`text-[11px] mt-1 uppercase ${
                      activeChat?.id === chat.id ? "text-teal-100" : "text-graphite-500"
                    }`}
                  >
                    {chat.detectedCategory.replace("-", " ")}
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Main Chat Area */}
        <section
          aria-label="NYAY AI chat workspace"
          className="lg:col-span-9 portal-card rounded-sm flex flex-col overflow-hidden"
        >
          <div className="px-5 py-3.5 bg-teal-900 text-white border-b border-teal-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Scale className="w-5 h-5 text-teal-100 shrink-0" aria-hidden="true" />
              <div>
                <h1 className="font-serif font-bold text-base text-white">
                  {lang === "hi"
                    ? "NYAY AI — प्रारंभिक भारतीय कानूनी सहायक"
                    : "NYAY AI — Preliminary Indian Legal Assistant"}
                </h1>
                <p className="text-[11px] text-teal-100">
                  BNS / BNSS / BSA • Civil &amp; Consumer Law Orientation
                </p>
              </div>
            </div>
            {activeChat && (
              <Link
                href={`/lawyers?category=${activeChat.detectedCategory}&fromChat=${activeChat.id}`}
                className="text-xs font-semibold px-3 py-1.5 bg-teal-600 hover:bg-teal-700 border border-teal-500 text-white rounded-sm transition-colors duration-150"
              >
                {lang === "hi" ? "अधिवक्ता से बात करें" : "Talk to a Lawyer"}
              </Link>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 p-5 overflow-y-auto space-y-5 max-h-[56vh] bg-graphite-50">
            {!activeChat ? (
              <div className="max-w-2xl mx-auto py-6 space-y-6">
                <div className="text-center space-y-2">
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-graphite-900">
                    {lang === "hi"
                      ? "अपनी कानूनी समस्या सरल शब्दों में लिखें"
                      : "Describe your legal issue in plain words"}
                  </h2>
                  <p className="text-sm text-graphite-700">
                    {lang === "hi"
                      ? "NYAY AI संक्षिप्त स्पष्टीकरण प्रश्न पूछेगा, फिर चरण-दर-चरण मार्गदर्शन, लागू भारतीय कानून और आवश्यक दस्तावेज़ दिखाएगा।"
                      : "NYAY AI will ask brief clarifying questions, then outline step-by-step actions, applicable Indian laws, and required documents."}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-left p-3.5 bg-white border border-graphite-200 hover:border-teal-600 rounded-sm text-xs sm:text-sm text-graphite-900 transition-colors duration-150"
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
                        ? "bg-teal-900 text-white"
                        : "bg-white border border-graphite-200 text-graphite-900"
                    }`}
                  >
                    <p className="whitespace-pre-line">{renderFormattedContent(msg.content)}</p>

                    {/* Clarifying Questions */}
                    {msg.clarifyingQuestions && msg.clarifyingQuestions.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-graphite-200 space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                          Clarifying Questions
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-graphite-700">
                          {msg.clarifyingQuestions.map((q) => (
                            <li key={q}>{q}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Structured Legal Guidance */}
                    {msg.guidance && (
                      <div className="mt-4 pt-4 border-t border-graphite-200 space-y-4">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-graphite-900 mb-2 flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                            Step-by-Step Guidance
                          </h3>
                          <ol className="list-decimal pl-5 space-y-1.5 text-graphite-700">
                            {msg.guidance.steps.map((s) => (
                              <li key={s}>{s}</li>
                            ))}
                          </ol>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-graphite-900 mb-2 flex items-center gap-1.5">
                            <Scale className="w-3.5 h-3.5 text-teal-800" aria-hidden="true" />
                            Applicable Indian Laws &amp; Sections
                          </h3>
                          <div className="space-y-2">
                            {msg.guidance.applicableLaws.map((law) => (
                              <div
                                key={law.section}
                                className="p-2.5 bg-graphite-50 border border-graphite-200 rounded-sm"
                              >
                                <div className="font-semibold text-graphite-900 text-xs">
                                  {law.section}
                                </div>
                                <div className="text-xs text-graphite-700 mt-0.5">
                                  {law.description}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-graphite-900 mb-2 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                            Documents Needed
                          </h3>
                          <ul className="list-disc pl-5 space-y-1 text-xs text-graphite-700">
                            {msg.guidance.documentsNeeded.map((doc) => (
                              <li key={doc}>{doc}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons after each AI answer */}
                    {msg.sender === "assistant" && (
                      <div className="mt-4 pt-3 border-t border-graphite-200 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => submitFeedback(msg.id, "helpful")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm border transition-colors duration-150 ${
                            msg.feedback === "helpful"
                              ? "bg-teal-900 text-white border-teal-900"
                              : "bg-graphite-50 text-graphite-700 border-graphite-200 hover:border-teal-600"
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                          {msg.feedback === "helpful" ? "Marked Helpful" : "This helped"}
                        </button>

                        <Link
                          href={`/lawyers?category=${activeChat.detectedCategory}&fromChat=${activeChat.id}`}
                          onClick={() => submitFeedback(msg.id, "not-satisfied")}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm bg-teal-600 hover:bg-teal-700 text-white transition-colors duration-150"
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
            {sending && <ChatMessageSkeleton />}
            <div ref={endRef} />
          </div>

          {error && (
            <div
              role="alert"
              className="px-5 py-2.5 bg-red-50 text-status-error text-xs font-medium border-t border-status-error/25"
            >
              {error}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-4 bg-white border-t border-graphite-200 flex gap-3"
          >
            <label htmlFor="ai-chat-input" className="sr-only">
              Legal query message
            </label>
            <input
              id="ai-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                lang === "hi"
                  ? "अपनी कानूनी समस्या लिखें या प्रश्नों का उत्तर दें..."
                  : "Describe your legal problem or reply to the clarifying questions..."
              }
              aria-label="Legal query message"
              className="flex-1 px-3.5 py-2.5 bg-graphite-50 border border-graphite-300 rounded-sm text-sm text-graphite-900 placeholder:text-graphite-500 focus:border-teal-600"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-semibold rounded-sm inline-flex items-center gap-2 transition-colors duration-150"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {sending ? (lang === "hi" ? "विश्लेषण..." : "Analyzing...") : "Send"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
