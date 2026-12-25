
import { useState } from "react";

import {
  FaRobot,
  FaUserCircle,
  FaCopy,
  FaRedo,
  FaThumbsUp,
  FaThumbsDown,
  FaCheck,
} from "react-icons/fa";

import toast from "react-hot-toast";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function Message({ type, text, time, date, onRegenerate, darkMode = true }) {
  const isUser = type === "user";
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(null);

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

  const formatDate = (value) => {
    if (!value) return "";

    const msgDate = new Date(value);

    if (Number.isNaN(msgDate.getTime())) return "";

    const today = new Date();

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

  const mutedColor = darkMode
    ? "text-[#858585]"
    : "text-[#888888]";

  const primaryColor = darkMode
    ? "text-[#e5e5e5]"
    : "text-[#262626]";

  const handleFeedback = (value) => {
    setFeedback(value);
    toast.success("Thanks for your feedback!");
  };

  return (
    <article
      className={`group flex w-full animate-message-enter ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {isUser ? (
        /* USER MESSAGE */
        <div className="flex max-w-[90%] items-start gap-3 sm:max-w-[80%]">
          <div className="min-w-0">
            <div
              className={`
                rounded-3xl rounded-tr-md
                border px-4 py-3 sm:px-5
                ${
                  darkMode
                    ? "border-[#45352a] bg-[#29211b] text-[#f0e8e0]"
                    : "border-[#e5d5c8] bg-[#f2e9df] text-[#34271e]"
                }
              `}
            >
              <p className="whitespace-pre-wrap break-words text-sm leading-7">
                {text}
              </p>
            </div>

            <p className={`mt-2 text-right text-[10px] ${mutedColor}`}>
              {date ? `${formatDate(date)} · ${time || ""}` : time}
            </p>
          </div>

          <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#a47755]/30 bg-[#a47755]/10 text-[#b58a67]">
            <FaUserCircle size={17} />
          </div>
        </div>
      ) : (
        /* AI MESSAGE */
        <div className="flex w-full max-w-3xl items-start gap-3 sm:gap-4">
          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#a47755]/25 bg-[#a47755]/10 text-[#b58a67]">
            <FaRobot size={17} />
          </div>

          <div className="min-w-0 flex-1">
            {/* AI Header */}
            <div className="mb-3 flex items-center gap-2">
              <span className={`text-sm font-semibold ${primaryColor}`}>
                DocuTrust AI
              </span>

              <span className={`text-[10px] ${mutedColor}`}>
                Assistant
              </span>
            </div>

            {/* Markdown Answer */}
            <div
              className={`
                prose prose-sm max-w-none break-words leading-7
                ${darkMode ? "prose-invert" : ""}
                prose-headings:font-semibold
                prose-headings:!text-inherit
                prose-p:!text-inherit
                prose-strong:!text-inherit
                prose-li:!text-inherit
                prose-blockquote:border-l-[#a47755]
                prose-blockquote:!text-[#b58a67]
                prose-code:rounded-md
                prose-code:bg-[#a47755]/10
                prose-code:!text-[#c49a77]
                prose-code:px-1
                prose-code:py-0.5
                prose-code:before:content-none
                prose-code:after:content-none
                prose-pre:overflow-x-auto
                prose-pre:rounded-xl
                prose-pre:border
                prose-pre:border-[#39312b]
                prose-pre:bg-[#111111]
                prose-li:marker:text-[#b58a67]
                prose-a:text-[#c49a77]
                prose-a:no-underline
                hover:prose-a:underline
                prose-table:block
                prose-table:overflow-x-auto
                prose-th:border-[#39312b]
                prose-th:bg-[#a47755]/10
                prose-th:px-3
                prose-th:py-2
                prose-td:border-[#39312b]
                prose-td:px-3
                prose-td:py-2
                prose-hr:border-[#39312b]
                ${
                  !darkMode
                    ? `
                      prose-p:!text-[#34271e]
                      prose-li:!text-[#34271e]
                      prose-headings:!text-[#281c15]
                      prose-pre:!bg-[#211b16]
                    `
                    : ""
                }
              `}
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {text || ""}
              </ReactMarkdown>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={copyAnswer}
                title="Copy answer"
                className={`flex items-center gap-2 text-xs transition hover:text-[#c49a77] ${mutedColor}`}
              >
                {copied ? (
                  <FaCheck className="text-emerald-500" />
                ) : (
                  <FaCopy />
                )}
                {copied ? "Copied" : "Copy"}
              </button>

              <button
                type="button"
                onClick={onRegenerate}
                title="Regenerate answer"
                className={`flex items-center gap-2 text-xs transition hover:text-[#c49a77] ${mutedColor}`}
              >
                <FaRedo size={11} />
                Regenerate
              </button>

              <button
                type="button"
                onClick={() => handleFeedback("positive")}
                title="Helpful answer"
                aria-label="Helpful answer"
                className={`transition hover:text-emerald-500 ${
                  feedback === "positive"
                    ? "text-emerald-500"
                    : mutedColor
                }`}
              >
                <FaThumbsUp size={13} />
              </button>

              <button
                type="button"
                onClick={() => handleFeedback("negative")}
                title="Not helpful"
                aria-label="Not helpful"
                className={`transition hover:text-red-400 ${
                  feedback === "negative"
                    ? "text-red-400"
                    : mutedColor
                }`}
              >
                <FaThumbsDown size={13} />
              </button>
            </div>

            <p className={`mt-3 text-[10px] ${mutedColor}`}>
              {date ? `${formatDate(date)} · ${time || ""}` : time}
            </p>
          </div>
        </div>
      )}
    </article>
  );
}

export default Message;
