import {
  FaMoon,
  FaSun,
  FaPalette,
  FaComments,
  FaFilePdf,
  FaCheckCircle,
} from "react-icons/fa";

import { useAppTheme } from "../context/ThemeContext";

function SettingsPage() {
  const { theme, setTheme } = useAppTheme();
  const darkMode = theme === "dark";

  const panel = darkMode
    ? "border-[#38291f] bg-[#17120f] text-[#e8ddd3]"
    : "border-[#e8d9cc] bg-white text-[#34271e]";

  const secondary = darkMode
    ? "text-[#a18d7d]"
    : "text-[#907663]";

  const themes = [
    {
      id: "dark",
      name: "Dark mode",
      description: "A comfortable dark workspace.",
      icon: FaMoon,
    },
    {
      id: "light",
      name: "Light mode",
      description: "A clean and bright workspace.",
      icon: FaSun,
    },
  ];

  return (
    <section className="mx-auto w-full max-w-4xl animate-page-enter space-y-8">

      {/* HEADER */}
      <div>
        <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.2em] ${secondary}`}>
          Preferences
        </p>

        <h1 className="text-2xl font-bold sm:text-3xl">
          Settings
        </h1>

        <p className={`mt-2 text-sm ${secondary}`}>
          Customize your DocuTrust AI workspace.
        </p>
      </div>

      {/* APPEARANCE */}
      <div className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#805333]/15 text-[#c18c62]">
            <FaPalette size={19} />
          </div>

          <div>
            <h2 className="font-semibold">Appearance</h2>
            <p className={`mt-1 text-xs ${secondary}`}>
              Choose your preferred workspace theme.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {themes.map((item) => {
            const Icon = item.icon;
            const selected = theme === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  selected
                    ? "border-[#b98760] bg-[#805333]/10"
                    : "border-current/10 hover:border-[#a87955]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className="text-xl text-[#c18c62]" />

                  {selected && (
                    <FaCheckCircle className="text-[#c18c62]" />
                  )}
                </div>

                <h3 className="mt-4 text-sm font-semibold">
                  {item.name}
                </h3>

                <p className={`mt-1 text-xs ${secondary}`}>
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* WORKSPACE PREFERENCES */}
      <div className={`rounded-2xl border p-5 sm:p-6 ${panel}`}>
        <h2 className="mb-5 font-semibold">Workspace</h2>

        <div className="flex items-start gap-4 border-b border-current/10 py-4">
          <FaComments className="mt-1 text-lg text-[#c18c62]" />

          <div>
            <h3 className="text-sm font-medium">AI Conversations</h3>
            <p className={`mt-1 text-xs leading-5 ${secondary}`}>
              Your conversations are maintained in the current application session.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4 py-4">
          <FaFilePdf className="mt-1 text-lg text-[#c18c62]" />

          <div>
            <h3 className="text-sm font-medium">PDF Documents</h3>
            <p className={`mt-1 text-xs leading-5 ${secondary}`}>
              Manage your uploaded documents from the Documents section.
            </p>
          </div>
        </div>
      </div>

      {/* CURRENT THEME */}
      <div className={`rounded-2xl border p-5 ${panel}`}>
        <p className={`text-xs ${secondary}`}>Current appearance</p>

        <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
          {darkMode ? <FaMoon className="text-[#c18c62]" /> : <FaSun className="text-[#c18c62]" />}
          {darkMode ? "Dark mode enabled" : "Light mode enabled"}
        </p>
      </div>

    </section>
  );
}

export default SettingsPage;
