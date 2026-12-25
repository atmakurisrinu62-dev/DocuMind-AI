
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaPaperPlane,
  FaTrash,
  FaDownload,
  FaMicrophone,
  FaRobot,
  FaPaperclip,
} from "react-icons/fa";

import { FiStar, FiCommand } from "react-icons/fi";
import api from "../services/api";
import Message from "./Message";
import toast from "react-hot-toast";

function ChatBox({
  messages = [],
  setMessages,
  history = [],
  setHistory,
  sessions = [],
  setSessions,
  currentSession,
  currentSessionId,
  darkMode = true,
}) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const intervalRef = useRef(null);
  const resolveTypingRef = useRef(null);

  const navigate = useNavigate();

  const colors = darkMode
    ? {
        text: "text-[#eeeeee]",
        muted: "text-[#999999]",
        subtle: "text-[#737373]",
        panel: "bg-[#0b0b0b]",
        input: "bg-[#141414]",
        border: "border-[#292929]",
        hover: "hover:bg-[#222222]",
        placeholder: "placeholder:text-[#686868]",
      }
    : {
        text: "text-[#171717]",
        muted: "text-[#737373]",
        subtle: "text-[#999999]",
        panel: "bg-[#ffffff]",
        input: "bg-[#f7f7f7]",
        border: "border-[#e5e5e5]",
        hover: "hover:bg-[#eeeeee]",
        placeholder: "placeholder:text-[#a3a3a3]",
      };

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  // Auto resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [question]);

  // Cleanup typing animation
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      resolveTypingRef.current?.();
      resolveTypingRef.current = null;
    };
  }, []);

  const getTime = () =>
    new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  // AI typing animation
  const typeMessage = (answer) =>
    new Promise((resolve) => {
      const messageId = Date.now() + Math.random();
      let index = 0;

      resolveTypingRef.current = resolve;

      setMessages((previous) => [
        ...previous,
        {
          id: messageId,
          type: "ai",
          text: "",
          time: getTime(),
          date: new Date().toISOString(),
        },
      ]);

      intervalRef.current = setInterval(() => {
        index += 4;

        const currentText = answer.slice(0, index);

        setMessages((previous) =>
          previous.map((message) =>
            message.id === messageId
              ? { ...message, text: currentText }
              : message
          )
        );

        if (index >= answer.length) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          resolveTypingRef.current = null;
          resolve();
        }
      }, 15);
    });

  // Ask question
  const askQuestion = async (
    customQuestion = null,
    addUserMessage = true
  ) => {
    const userQuestion = (customQuestion ?? question).trim();

    if (!userQuestion || loading) return;

    if (addUserMessage) {
      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + Math.random(),
          type: "user",
          text: userQuestion,
          time: getTime(),
          date: new Date().toISOString(),
        },
      ]);
    }

    setQuestion("");
    setLoading(true);

    try {
      const res = await api.post("/ask", {
        question: userQuestion,
      });

      const responseData = res?.data ?? res;
      const answer = responseData?.answer;

      if (typeof answer !== "string" || !answer.trim()) {
        throw new Error(
          responseData?.detail ||
            responseData?.message ||
            "The server returned an empty answer."
        );
      }

      setHistory((previous) => [
        ...previous,
        {
          id: Date.now() + Math.random(),
          question: userQuestion,
          answer,
        },
      ]);

      // Update correct session title
      setSessions((previous) =>
        previous.map((session) =>
          session.id === currentSessionId &&
          session.title === "New Chat"
            ? {
                ...session,
                title:
                  userQuestion.length > 25
                    ? userQuestion.substring(0, 25) + "..."
                    : userQuestion,
              }
            : session
        )
      );

      await typeMessage(answer);
    } catch (err) {
      console.error("Chat Error:", err);

      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Unable to get answer.";

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Voice input
  const startVoice = () => {
    if (loading) return;

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Voice recognition is not supported.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const speech = event.results[0][0].transcript;
      setQuestion(speech);
      askQuestion(speech);
    };

    recognition.onerror = () => {
      toast.error("Voice recognition failed.");
    };

    try {
      recognition.start();
    } catch {
      toast.error("Unable to start voice recognition.");
    }
  };

  // Regenerate answer
  const regenerateAnswer = () => {
    if (!history.length || loading) return;

    const lastQuestion = history[history.length - 1].question;
    askQuestion(lastQuestion, false);
  };

  // Download conversation
  const downloadChat = () => {
    if (!history.length) {
      toast.error("No chat to download.");
      return;
    }

    let content = "DocuTrust AI - Chat History\n\n";

    history.forEach((chat, index) => {
      content += `Question ${index + 1}\n`;
      content += `${chat.question}\n\n`;
      content += `Answer\n${chat.answer}\n\n`;
      content += "--------------------------------\n\n";
    });

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "DocuTrust_Chat.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Clear conversation
  const clearChat = () => {
    if (loading) {
      toast.error("Wait until the AI response is complete.");
      return;
    }

    setMessages([]);
    setHistory([]);
    setQuestion("");

    toast.success("Conversation cleared.");
  };

  return (
    <section className={`flex h-full min-h-0 flex-col ${colors.panel}`}>

      {/* Chat header */}
      <header
        className={`flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3 sm:px-8 ${colors.border}`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#a47755]/10 text-[#b58a67]">
            <FaRobot size={17} />
          </div>

          <div className="min-w-0">
            <h2 className={`truncate text-sm font-semibold ${colors.text}`}>
              AI Document Assistant
            </h2>

            <p className={`mt-0.5 text-[11px] ${colors.muted}`}>
              {loading
                ? "Generating response..."
                : "Ready to help with your documents"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={downloadChat}
            title="Download conversation"
            className={`flex h-9 items-center gap-2 rounded-lg px-3 text-xs transition ${colors.muted} ${colors.hover}`}
          >
            <FaDownload size={12} />
            <span className="hidden sm:inline">Download</span>
          </button>

          <button
            onClick={clearChat}
            disabled={loading}
            title="Clear conversation"
            className="flex h-9 items-center gap-2 rounded-lg px-3 text-xs text-[#999999] transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
          >
            <FaTrash size={12} />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </header>

      {/* Conversation area */}
      <div className="chat-messages min-h-0 flex-1 overflow-y-auto px-4 py-8 sm:px-8">
        <div className="mx-auto w-full max-w-3xl">

          {/* Empty state */}
          {messages.length === 0 && (
            <div className="flex min-h-[55vh] flex-col items-center justify-center px-4 text-center">

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#a47755]/20 bg-[#a47755]/10 text-[#b58a67]">
                <FiStar size={25} />
              </div>

              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[2.5px] text-[#b58a67]">
                DocuTrust AI Workspace
              </p>

              <h1
                className={`text-2xl font-semibold tracking-tight sm:text-3xl ${colors.text}`}
              >
                What would you like to know?
              </h1>

              <p className={`mt-4 max-w-md text-sm leading-7 ${colors.muted}`}>
                Ask questions about your uploaded PDF documents.
                Your AI assistant searches your documents and
                provides answers based on their content.
              </p>

              <button
                onClick={() => navigate("/app/upload")}
                className="
                  mt-7 flex items-center gap-2 rounded-full
                  border border-[#a47755]/25
                  bg-[#a47755]/10 px-5 py-3
                  text-xs font-medium text-[#c49a77]
                  transition hover:bg-[#a47755]/20
                "
              >
                <FaPaperclip size={12} />
                Upload a document to get started
              </button>
            </div>
          )}

          {/* Messages */}
          <div className="space-y-8">
            {messages.map((message, index) => (
              <div
                key={message.id || index}
                className="animate-message-enter"
              >
                <Message
                  type={message.type}
                  text={message.text}
                  time={message.time}
                  date={message.date}
                  onRegenerate={regenerateAnswer}
                  darkMode={darkMode}
                />
              </div>
            ))}
          </div>

          {/* Thinking indicator */}
          {loading && (
            <div className="mt-8 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#a47755]/10 text-[#b58a67]">
                <FaRobot size={15} />
              </div>

              <div className={`flex items-center gap-2 text-xs ${colors.muted}`}>
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#b58a67]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#b58a67] [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#b58a67] [animation-delay:300ms]" />
                <span className="ml-1">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Message composer */}
      <footer className={`shrink-0 px-4 pb-4 pt-3 sm:px-8 sm:pb-5 ${colors.panel}`}>
        <div className="mx-auto w-full max-w-3xl">

          <div
            className={`
              flex items-end gap-2 rounded-3xl border
              p-2.5 shadow-lg transition-all duration-200
              ${colors.input} ${colors.border}
              focus-within:border-[#a47755]/60
              focus-within:shadow-[0_0_0_3px_rgba(164,119,85,0.07)]
            `}
          >
            {/* Attachment */}
            <button
              type="button"
              onClick={() => navigate("/app/upload")}
              title="Upload PDF"
              aria-label="Upload PDF"
              className={`
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-full transition ${colors.muted} ${colors.hover}
              `}
            >
              <FaPaperclip size={15} />
            </button>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              rows={1}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  askQuestion();
                }

                if (event.key === "Escape") {
                  setQuestion("");
                }
              }}
              disabled={loading}
              placeholder="Message DocuTrust AI..."
              className={`
                max-h-[180px] min-h-10 flex-1 resize-none
                overflow-y-auto bg-transparent px-2 py-2.5
                text-sm leading-6 outline-none
                ${colors.text} ${colors.placeholder}
              `}
            />

            {/* Voice */}
            <button
              type="button"
              onClick={startVoice}
              disabled={loading}
              title="Voice input"
              aria-label="Voice input"
              className={`
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-full transition
                ${colors.muted} ${colors.hover}
                disabled:opacity-40
              `}
            >
              <FaMicrophone size={15} />
            </button>

            {/* Send */}
            <button
              type="button"
              onClick={() => askQuestion()}
              disabled={loading || !question.trim()}
              title="Send message"
              aria-label="Send message"
              className="
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-full bg-[#a47755] text-white
                transition-all duration-200
                hover:bg-[#bd916d] active:scale-95
                disabled:cursor-not-allowed disabled:opacity-30
              "
            >
              <FaPaperPlane size={14} />
            </button>
          </div>

          {/* Footer information */}
          <div
            className={`mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px] ${colors.subtle}`}
          >
            <FiCommand size={11} />
            <span>Enter to send</span>
            <span>·</span>
            <span>Shift + Enter for a new line</span>
            <span>·</span>
            <span>Verify important information.</span>
          </div>
        </div>
      </footer>
    </section>
  );
}

export default ChatBox;
