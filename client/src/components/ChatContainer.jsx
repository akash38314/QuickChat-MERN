import { useEffect, useRef, useState } from "react";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";
import { Send, X, Loader, MessageCircle } from "lucide-react";

// Profile Avatar Component
const ProfileAvatar = ({ user }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return user?.profilePic && !imageFailed ? (
    <img
      src={user.profilePic}
      onError={() => setImageFailed(true)}
      className="size-10 rounded-full object-cover border border-white/10"
      alt={user.fullName || "Profile"}
    />
  ) : (
    <div className="size-10 rounded-full bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-white font-semibold">
      {user?.fullName?.charAt(0).toUpperCase() || "U"}
    </div>
  );
};

// Safe Message Time Formatter
const formatTime = (date) => {
  if (!date) return "";

  const messageDate = new Date(date);

  if (Number.isNaN(messageDate.getTime())) return "";

  return messageDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    setSelectedUser,
    sendMessage,
  } = useChat();

  const { authUser, onlineUsers = [] } = useAuth();

  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const messageEndRef = useRef(null);

  const selectedUserId = selectedUser?._id;

  // Fetch Messages
  useEffect(() => {
    if (selectedUserId) {
      getMessages(selectedUserId);
    }
  }, [selectedUserId, getMessages]);

  // Reset Input When Changing Contact
  useEffect(() => {
    setText("");
  }, [selectedUserId]);

  // Auto Scroll
  useEffect(() => {
    if (!isMessagesLoading) {
      messageEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages, isMessagesLoading]);

  // Send Message
  const handleSend = async (e) => {
    e.preventDefault();

    if (!text.trim() || !selectedUser || isSending) return;

    const messageText = text.trim();

    try {
      setIsSending(true);

      const result = await sendMessage({
        text: messageText,
      });

      if (result !== false) {
        setText((current) => (current.trim() === messageText ? "" : current));
      }
    } catch (error) {
      console.error("Message sending failed:", error);
    } finally {
      setIsSending(false);
    }
  };

  // No Selected User
  if (!selectedUser) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-6">
        <div className="size-20 rounded-3xl bg-violet-500/10 flex items-center justify-center">
          <MessageCircle size={40} className="text-violet-400" />
        </div>

        <h2 className="text-2xl font-bold text-white">Welcome to QuickChat!</h2>

        <p className="text-gray-400 text-sm">
          Select a friend from the sidebar to start chatting.
        </p>
      </div>
    );
  }

  const isOnline = onlineUsers.includes(selectedUser._id);

  const chatMessages = Array.isArray(messages)
    ? messages.filter((message) => message?._id)
    : [];

  return (
    <div className="flex-1 min-w-0 min-h-0 h-full flex flex-col overflow-hidden bg-transparent">
      {/* Chat Header */}
      <div className="shrink-0 p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <ProfileAvatar
              key={`${selectedUser._id}-${selectedUser.profilePic}`}
              user={selectedUser}
            />

            <span
              className={`absolute bottom-0 right-0 size-3 rounded-full border-2 border-[#29243c] ${
                isOnline ? "bg-green-500" : "bg-gray-500"
              }`}
            />
          </div>

          <div>
            <h3 className="font-semibold text-white text-sm">
              {selectedUser.fullName}
            </h3>

            <p
              className={`text-xs mt-0.5 ${
                isOnline ? "text-green-400" : "text-gray-400"
              }`}
            >
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSelectedUser(null)}
          aria-label="Close chat"
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          <X size={20} className="text-gray-400 hover:text-white" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
        {isMessagesLoading ? (
          <div className="h-full flex items-center justify-center">
            <Loader size={35} className="animate-spin text-violet-500" />
          </div>
        ) : chatMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
            <MessageCircle size={40} className="text-violet-400/60" />

            <p className="text-gray-400 text-sm">No messages yet.</p>

            <p className="text-gray-500 text-xs">
              Say hello to {selectedUser.fullName}!
            </p>
          </div>
        ) : (
          chatMessages.map((message) => {
            const senderId = message.senderId?._id || message.senderId;

            const isOwnMessage =
              Boolean(authUser?._id) &&
              String(senderId) === String(authUser._id);

            return (
              <div
                key={message._id}
                className={`flex w-full ${
                  isOwnMessage ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`w-fit min-w-0 max-w-[85%] sm:max-w-[70%] px-4 py-2.5 rounded-2xl text-sm text-white shadow-sm ${
                    isOwnMessage
                      ? "bg-violet-600 rounded-br-sm"
                      : "bg-white/10 border border-white/5 rounded-bl-sm"
                  }`}
                >
                  {/* Image Message */}
                  {message.image && (
                    <img
                      src={message.image}
                      alt="Shared attachment"
                      loading="lazy"
                      className="max-w-full max-h-72 object-contain rounded-lg mb-2"
                    />
                  )}

                  {/* Text Message */}
                  {message.text && (
                    <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere] leading-relaxed">
                      {message.text}
                    </p>
                  )}

                  {/* Message Timestamp */}
                  <p
                    className={`text-[10px] mt-1.5 text-right ${
                      isOwnMessage ? "text-violet-200" : "text-gray-400"
                    }`}
                  >
                    {formatTime(message.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}

        <div ref={messageEndRef} />
      </div>

      {/* Message Input */}
      <form
        onSubmit={handleSend}
        className="shrink-0 p-4 border-t border-white/10 flex items-center gap-3 bg-white/[0.02]"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          aria-label="Message"
          className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-gray-500 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
        />

        <button
          type="submit"
          disabled={!text.trim() || isSending}
          aria-label="Send message"
          className="shrink-0 size-11 flex items-center justify-center bg-violet-600 hover:bg-violet-700 rounded-xl text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
        >
          {isSending ? (
            <Loader size={19} className="animate-spin" />
          ) : (
            <Send size={19} />
          )}
        </button>
      </form>
    </div>
  );
};

export default ChatContainer;
