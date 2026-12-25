
import { useOutletContext } from "react-router-dom";

import ChatBox from "../components/ChatBox";
import { useAppTheme } from "../context/ThemeContext";

function ChatPage() {
  const {
    sessions,
    setSessions,
    activeSession,
    currentSession,
  } = useOutletContext();

  const { theme } = useAppTheme();
  const darkMode = theme === "dark";

  const sessionId = activeSession?.id;

  const messages = activeSession?.messages || [];
  const history = activeSession?.history || [];

  const setMessages = (value) => {
    if (!sessionId) return;

    setSessions((previous) =>
      previous.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              messages:
                typeof value === "function"
                  ? value(session.messages || [])
                  : value,
            }
          : session
      )
    );
  };

  const setHistory = (value) => {
    if (!sessionId) return;

    setSessions((previous) =>
      previous.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              history:
                typeof value === "function"
                  ? value(session.history || [])
                  : value,
            }
          : session
      )
    );
  };

  return (
    <section className="chat-page animate-page-enter">
      <div className="chat-content">
        <ChatBox
          messages={messages}
          setMessages={setMessages}
          history={history}
          setHistory={setHistory}
          sessions={sessions}
          setSessions={setSessions}
          currentSession={currentSession}
          currentSessionId={sessionId}
          darkMode={darkMode}
        />
      </div>
    </section>
  );
}

export default ChatPage;
