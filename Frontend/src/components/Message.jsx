import {
  FaRobot,
  FaUserCircle,
  FaCopy,
  FaRedo,
  FaThumbsUp,
  FaThumbsDown,
  FaCheck,
} from "react-icons/fa";

import { useState } from "react";
import toast from "react-hot-toast";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function Message({ type, text, time, date, onRegenerate, darkMode = true }) {
  const isUser = type === "user";
  const [copied, setCopied] = useState(false);

  const copyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(text || "");
      setCopied(true);
      toast.success("Answer copied!");

      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy answer.");
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "";

    const today = new Date();
    const msgDate = new Date(dateValue);

    if (Number.isNaN(msgDate.getTime())) return "";

    if (today.toDateString() === msgDate.toDateString()) {
      return "Today";
    }

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (yesterday.toDateString() === msgDate.toDateString()) {
      return "Yesterday";
    }

    return msgDate.toLocaleDateString();
  };

  const theme = {
    aiMessage: darkMode
      ? "border border-white/[0.07] bg-[#151b2b] text-slate-200"
      : "border border-slate-200 bg-white text-slate-700 shadow-sm",

    aiHeader: darkMode ? "border-white/[0.07]" : "border-slate-200",

    aiTitle: darkMode ? "text-white" : "text-slate-900",

    aiSubtitle: darkMode ? "text-slate-400" : "text-slate-500",

    copyButton: darkMode
      ? "border-white/[0.06] text-slate-400 hover:border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-400"
      : "border-slate-200 text-slate-500 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600",

    markdown: darkMode
      ? `
        !text-slate-200
        prose-headings:!text-white
        prose-p:!text-slate-200
        prose-strong:!text-white
        prose-li:!text-slate-200
        prose-ul:!text-slate-200
        prose-ol:!text-slate-200
        prose-blockquote:!text-slate-300
        prose-code:bg-indigo-500/10
        prose-code:!text-indigo-300
        prose-pre:border-white/[0.08]
        prose-pre:bg-[#090e1a]
        prose-pre:!text-slate-200
        prose-th:border-white/[0.08]
        prose-th:bg-[#20283b]
        prose-td:border-white/[0.08]
        prose-hr:border-white/[0.08]
        prose-a:text-indigo-400
      `
      : `
        !text-slate-700
        prose-headings:!text-slate-900
        prose-p:!text-slate-700
        prose-strong:!text-slate-900
        prose-li:!text-slate-700
        prose-ul:!text-slate-700
        prose-ol:!text-slate-700
        prose-blockquote:!text-slate-600
        prose-code:bg-indigo-50
        prose-code:!text-indigo-700
        prose-pre:border-slate-200
        prose-pre:bg-slate-100
        prose-pre:!text-slate-800
        prose-th:border-slate-200
        prose-th:bg-slate-100
        prose-td:border-slate-200
        prose-hr:border-slate-200
        prose-a:text-indigo-600
      `,

    actionBorder: darkMode ? "border-white/[0.07]" : "border-slate-200",

    actionText: darkMode
      ? "text-slate-400 hover:text-indigo-400"
      : "text-slate-500 hover:text-indigo-600",

    avatar: darkMode
      ? "border-white/[0.08] bg-[#252d42] text-slate-300"
      : "border-slate-200 bg-slate-100 text-slate-600",

    timestamp: darkMode ? "text-slate-400" : "text-slate-500",
  };

  return (
    <div
      className={`mb-7 flex w-full items-start gap-3 sm:gap-4 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {/* AI AVATAR */}
      {!isUser && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-500">
          <FaRobot size={17} />
        </div>
      )}

      {/* MESSAGE CONTENT */}
      <div
        className={`min-w-0 rounded-xl px-4 py-4 sm:px-5 ${
          isUser
            ? "max-w-[85%] rounded-tr-sm bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-950/20 sm:max-w-[75%]"
            : `w-full max-w-3xl rounded-tl-sm ${theme.aiMessage}`
        }`}
      >
        {isUser ? (
          <>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-100">
              <FaUserCircle />
              You
            </div>

            <p className="whitespace-pre-wrap break-words text-sm leading-7 sm:text-base">
              {text}
            </p>
          </>
        ) : (
          <>
            {/* AI HEADER */}
            <div
              className={`mb-4 flex items-center justify-between border-b pb-3 ${theme.aiHeader}`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-500">
                  <FaRobot size={15} />
                </div>

                <div>
                  <h3 className={`text-sm font-bold ${theme.aiTitle}`}>
                    DocuTrust AI
                  </h3>

                  <p className={`mt-0.5 text-[10px] ${theme.aiSubtitle}`}>
                    AI Generated Response
                  </p>
                </div>
              </div>

              {/* COPY BUTTON */}
              <button
                type="button"
                onClick={copyAnswer}
                title="Copy answer"
                aria-label="Copy answer"
                className={`rounded-lg border p-2 transition ${theme.copyButton}`}
              >
                {copied ? <FaCheck className="text-emerald-500" /> : <FaCopy />}
              </button>
            </div>

            {/* MARKDOWN ANSWER */}
            <div
              className={`
                prose prose-sm max-w-none break-words leading-7
                prose-headings:font-bold
                prose-h1:text-xl
                prose-h2:text-lg
                prose-h3:text-base
                prose-blockquote:border-l-indigo-500
                prose-code:rounded-md
                prose-code:px-1
                prose-code:py-0.5
                prose-code:before:content-none
                prose-code:after:content-none
                prose-pre:overflow-x-auto
                prose-pre:rounded-xl
                prose-pre:border
                prose-li:marker:text-indigo-400
                prose-a:no-underline
                hover:prose-a:underline
                prose-table:block
                prose-table:overflow-x-auto
                prose-th:border
                prose-th:px-3
                prose-th:py-2
                prose-td:border
                prose-td:px-3
                prose-td:py-2
                prose-img:rounded-xl
                ${theme.markdown}
              `}
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {text || ""}
              </ReactMarkdown>
            </div>

            {/* AI ACTIONS */}
            <div
              className={`mt-5 flex flex-wrap items-center gap-5 border-t pt-4 ${theme.actionBorder}`}
            >
              <button
                type="button"
                onClick={onRegenerate}
                className={`flex items-center gap-2 text-xs font-medium transition ${theme.actionText}`}
              >
                <FaRedo size={11} />
                Regenerate
              </button>

              <button
                type="button"
                onClick={() => toast.success("Thanks for your feedback!")}
                title="Helpful answer"
                aria-label="Helpful answer"
                className={`transition ${
                  darkMode
                    ? "text-slate-400 hover:text-emerald-400"
                    : "text-slate-500 hover:text-emerald-600"
                }`}
              >
                <FaThumbsUp size={14} />
              </button>

              <button
                type="button"
                onClick={() => toast("Feedback received!")}
                title="Not helpful"
                aria-label="Not helpful"
                className={`transition ${
                  darkMode
                    ? "text-slate-400 hover:text-red-400"
                    : "text-slate-500 hover:text-red-600"
                }`}
              >
                <FaThumbsDown size={14} />
              </button>
            </div>
          </>
        )}

        {/* TIMESTAMP */}
        <p
          className={`mt-4 text-[10px] ${
            isUser ? "text-indigo-100/70" : theme.timestamp
          }`}
        >
          {date ? `${formatDate(date)} • ${time || ""}` : time}
        </p>
      </div>

      {/* USER AVATAR */}
      {isUser && (
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${theme.avatar}`}
        >
          <FaUserCircle size={18} />
        </div>
      )}
    </div>
  );
}

export default Message;
