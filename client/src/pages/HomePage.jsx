import Sidebar from "../components/Sidebar";
import ChatContainer from "../components/ChatContainer";
import RightSidebar from "../components/RightSidebar";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import { MessageCircle, LogOut } from "lucide-react";

const HomePage = () => {
  const { selectedUser } = useChat();
  const { authUser, logout } = useAuth();

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#1c1631]">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 size-96 rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 size-96 rounded-full bg-purple-600/15 blur-[120px]" />
      </div>

      {/* Main Application */}
      <main className="relative h-full w-full flex items-center justify-center p-0 sm:p-4 lg:p-6">
        <div className="w-full max-w-[1600px] h-full flex overflow-hidden bg-white/[0.04] backdrop-blur-xl sm:rounded-2xl border border-white/10 shadow-2xl">
          {/* LEFT SIDEBAR */}
          <aside
            className={`
              ${selectedUser ? "hidden md:flex" : "flex"}
              w-full md:w-72 lg:w-80
              shrink-0 min-h-0 flex-col
              border-r border-white/10
              bg-black/10
            `}
          >
            {/* Application Branding */}
            <div className="shrink-0 flex items-center gap-3 px-5 py-5 border-b border-white/10">
              <div className="size-10 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg shadow-violet-600/20">
                <MessageCircle size={23} className="text-white" />
              </div>

              <div>
                <h1 className="text-xl font-bold text-white">QuickChat</h1>

                <p className="text-[10px] text-gray-400">
                  Connect. Chat. Stay close.
                </p>
              </div>
            </div>

            {/* Contacts */}
            <div className="flex-1 min-h-0 overflow-hidden">
              <Sidebar />
            </div>

            {/* Logged-in User */}
            <div className="shrink-0 p-4 border-t border-white/10 bg-black/10">
              <div className="flex items-center gap-3">
                <div className="size-10 shrink-0 rounded-full bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-white font-semibold">
                  {authUser?.fullName?.charAt(0).toUpperCase() || "U"}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-white truncate">
                    {authUser?.fullName || "User"}
                  </h3>

                  <p className="text-xs text-green-400">● Online</p>
                </div>

                {/* Logout Button */}
                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  aria-label="Logout"
                  className="size-9 shrink-0 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          </aside>

          {/* CENTER CHAT SECTION */}
          <section
            className={`
              ${selectedUser ? "flex" : "hidden md:flex"}
              flex-1 min-w-0 min-h-0
              flex-col overflow-hidden
              bg-white/[0.02]
            `}
          >
            {selectedUser ? (
              <ChatContainer />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 fade-in">
                <div className="relative mb-8">
                  <div className="absolute inset-0 rounded-3xl bg-violet-500/20 blur-2xl" />

                  <div className="relative size-24 rounded-3xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <MessageCircle size={48} className="text-violet-400" />
                  </div>
                </div>

                <h2 className="text-2xl lg:text-3xl font-bold text-white mb-3 tracking-tight">
                  Welcome to QuickChat!
                </h2>

                <p className="text-gray-400 text-sm lg:text-base max-w-sm leading-relaxed">
                  Select a friend from your contacts and start a conversation.
                </p>

                <div className="mt-8 flex items-center gap-2 text-xs text-gray-500">
                  <span className="size-2 rounded-full bg-green-500" />
                  Real-time messaging
                </div>
              </div>
            )}
          </section>

          {/* RIGHT PROFILE SIDEBAR */}
          {selectedUser && (
            <aside className="hidden xl:flex w-72 2xl:w-80 shrink-0 min-h-0 flex-col overflow-hidden">
              <RightSidebar />
            </aside>
          )}
        </div>
      </main>
    </div>
  );
};

export default HomePage;
