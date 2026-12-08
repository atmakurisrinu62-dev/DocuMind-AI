import { useState, useRef, useEffect } from "react";
import {
  FaPaperPlane,
  FaTrash,
  FaDownload,
  FaMicrophone,
  FaRobot,
  FaRegCommentDots,
} from "react-icons/fa";
import { FiStar, FiCommand } from "react-icons/fi";
import api from "../services/api";
import Message from "./Message";
import toast from "react-hot-toast";

function ChatBox({
  messages,
  setMessages,
  history,
  setHistory,
  sessions,
  setSessions,
  currentSession,
  darkMode = true,
}) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const getTime = () =>
    new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  const theme = {
    container: darkMode
      ? "bg-[#111522] border-white/[0.07]"
      : "bg-white border-slate-200 shadow-sm",

    heading: darkMode ? "text-white" : "text-slate-900",
    primary: darkMode ? "text-slate-200" : "text-slate-800",
    secondary: darkMode ? "text-slate-400" : "text-slate-600",
    muted: darkMode ? "text-slate-500" : "text-slate-500",

    divider: darkMode ? "border-white/[0.07]" : "border-slate-200",

    messageArea: darkMode ? "bg-[#0b1020]" : "bg-slate-50",

    inputArea: darkMode ? "bg-[#111522]" : "bg-white",

    inputBox: darkMode
      ? "bg-[#0b1020] border-white/[0.09]"
      : "bg-white border-slate-300",

    thinkingBox: darkMode
      ? "bg-[#151b2b] border-white/[0.07]"
      : "bg-white border-slate-200 shadow-sm",

    emptyCard: darkMode
      ? "bg-white/[0.025] border-white/[0.07]"
      : "bg-indigo-50 border-indigo-100",

    downloadButton: darkMode
      ? "border-white/[0.08] bg-white/[0.03] text-slate-300 hover:bg-indigo-500/10"
      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50",

    voiceButton: darkMode
      ? "text-slate-400 hover:bg-indigo-500/10"
      : "text-slate-500 hover:bg-indigo-50",

    inputText: darkMode
      ? "text-white placeholder:text-slate-500"
      : "text-slate-900 placeholder:text-slate-400",
  };

  // Voice Input
  const startVoice = () => {
    if (loading) return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.error("Voice recognition is not supported in this browser.");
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

  // Ask Question
  const askQuestion = async (customQuestion = null, addUserMessage = true) => {
    const userQuestion = customQuestion ?? question;

    if (!userQuestion.trim() || loading) return;

    if (addUserMessage) {
      setMessages((prev) => [
        ...prev,
        {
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

      const answer = res.data.answer;

      setHistory((prev) => [
        ...prev,
        {
          question: userQuestion,
          answer,
        },
      ]);

      setSessions((prev) =>
        prev.map((session, index) =>
          index === currentSession && session.title === "New Chat"
            ? {
                ...session,
                title:
                  userQuestion.length > 25
                    ? userQuestion.substring(0, 25) + "..."
                    : userQuestion,
              }
            : session,
        ),
      );

      await typeMessage(answer);
    } catch (err) {
      console.error("Chat Error:", err);
      toast.error(err.response?.data?.detail || "Unable to get answer.");
    } finally {
      setLoading(false);
    }
  };

  // AI Typing Animation
  const typeMessage = (answer) => {
    return new Promise((resolve) => {
      const messageId = Date.now() + Math.random();
      let index = 0;

      setMessages((prev) => [
        ...prev,
        {
          id: messageId,
          type: "ai",
          text: "",
          time: getTime(),
          date: new Date().toISOString(),
        },
      ]);

      if (!answer || answer.length === 0) {
        resolve();
        return;
      }

      intervalRef.current = setInterval(() => {
        index += 3;

        const currentText = answer.slice(0, index);

        setMessages((prev) =>
          prev.map((message) =>
            message.id === messageId
              ? { ...message, text: currentText }
              : message,
          ),
        );

        if (index >= answer.length) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          resolve();
        }
      }, 15);
    });
  };

  // Regenerate Answer
  const regenerateAnswer = () => {
    if (history.length === 0 || loading) return;

    const lastQuestion = history[history.length - 1].question;
    askQuestion(lastQuestion, false);
  };

  // Download Conversation
  const downloadChat = () => {
    if (history.length === 0) {
      toast.error("No chat to download.");
      return;
    }

    let content = "DocuTrust AI - Chat History\n\n";

    history.forEach((chat, index) => {
      content += `Question ${index + 1}\n`;
      content += chat.question + "\n\n";
      content += "Answer\n";
      content += chat.answer + "\n\n";
      content += "--------------------------------------\n\n";
    });

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "DocuTrust_Chat.txt";
    a.click();

    URL.revokeObjectURL(url);
  };

  // Clear Conversation
  const clearChat = () => {
    if (loading) {
      toast.error("Please wait until the AI response is complete.");
      return;
    }

    setMessages([]);
    setHistory([]);
    setQuestion("");

    toast.success("Chat cleared.");
  };

  return (
    <section
      className={`mt-6 overflow-hidden rounded-xl border ${theme.container}`}
    >
      {/* CHAT HEADER */}
      <div
        className={`flex flex-col gap-4 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between ${theme.divider}`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
            <FaRobot size={21} />
          </div>

          <div>
            <h2 className={`font-bold ${theme.heading}`}>
              AI Document Assistant
            </h2>

            <div className="mt-1 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  loading ? "animate-pulse bg-amber-400" : "bg-emerald-400"
                }`}
              />

              <p className={`text-xs ${theme.secondary}`}>
                {loading ? "Generating response..." : "AI assistant is ready"}
              </p>
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={downloadChat}
            title="Download conversation"
            className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition hover:border-indigo-500/40 hover:text-indigo-500 ${theme.downloadButton}`}
          >
            <FaDownload />
            <span>Download</span>
          </button>

          <button
            type="button"
            onClick={clearChat}
            title="Clear conversation"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-red-500/15 bg-red-500/[0.04] px-3 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FaTrash />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* MESSAGES AREA */}
      <div
        className={`h-[500px] overflow-y-auto p-4 sm:p-6 ${theme.messageArea}`}
      >
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/15 to-violet-500/10 shadow-lg shadow-indigo-950/20">
              <FiStar className="text-4xl text-indigo-400" />
            </div>

            <span className="mb-3 rounded-full border border-indigo-500/20 bg-indigo-500/[0.07] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-500">
              AI Research Workspace
            </span>

            <h3 className={`text-xl font-bold sm:text-2xl ${theme.heading}`}>
              Your Knowledge Starts Here
            </h3>

            <p className={`mt-3 max-w-md text-sm leading-7 ${theme.secondary}`}>
              Ask questions about your uploaded PDF documents. Your AI assistant
              searches your documents and provides intelligent answers.
            </p>

            <div
              className={`mt-7 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${theme.emptyCard} ${theme.secondary}`}
            >
              <FaRegCommentDots className="text-indigo-500" />
              Start by asking your first question
            </div>
          </div>
        )}

        {/* CHAT MESSAGES */}
        <div className="space-y-5">
          {messages.map((msg, index) => (
            <Message
              key={msg.id || index}
              type={msg.type}
              text={msg.text}
              time={msg.time}
              date={msg.date}
              onRegenerate={regenerateAnswer}
              darkMode={darkMode}
            />
          ))}
        </div>

        {/* THINKING ANIMATION */}
        {loading && (
          <div className="mb-5 mt-5 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <FaRobot />
            </div>

            <div
              className={`rounded-xl rounded-tl-sm border px-5 py-4 ${theme.thinkingBox}`}
            >
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:300ms]" />

                <span className={`ml-2 text-xs ${theme.secondary}`}>
                  AI is thinking...
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* INPUT AREA */}
      <div
        className={`border-t p-4 sm:p-5 ${theme.divider} ${theme.inputArea}`}
      >
        <div
          className={`flex items-center gap-2 rounded-xl border p-2 transition focus-within:border-indigo-500/50 focus-within:ring-2 focus-within:ring-indigo-500/10 ${theme.inputBox}`}
        >
          <button
            type="button"
            disabled={loading}
            onClick={startVoice}
            title="Voice input"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition hover:text-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 ${theme.voiceButton}`}
          >
            <FaMicrophone size={16} />
          </button>

          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") askQuestion();
              if (e.key === "Escape") setQuestion("");
            }}
            disabled={loading}
            placeholder="Ask anything about your documents..."
            className={`min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none disabled:opacity-60 ${theme.inputText}`}
          />

          <button
            type="button"
            disabled={loading || !question.trim()}
            onClick={() => askQuestion()}
            title="Send message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-950/20 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FaPaperPlane size={15} />
          </button>
        </div>

        <div
          className={`mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px] ${theme.muted}`}
        >
          <FiCommand size={12} />
          <span>Press Enter to send</span>
          <span className={darkMode ? "text-slate-700" : "text-slate-300"}>
            •
          </span>
          <span>
            DocuTrust AI may make mistakes. Verify important information.
          </span>
        </div>
      </div>
    </section>
  );
}

export default ChatBox;
