import { useMemo, useState } from "react";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";

// Profile picture with fallback
const ProfileAvatar = ({ user }) => {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = user.profilePic || `${import.meta.env.BASE_URL}avatar.png`;

  return imageFailed ? (
    <div className="w-24 h-24 rounded-full bg-violet-600/30 border-2 border-violet-500/50 flex items-center justify-center text-4xl font-bold text-white">
      {user.fullName?.charAt(0).toUpperCase() || "U"}
    </div>
  ) : (
    <img
      src={imageUrl}
      onError={() => setImageFailed(true)}
      className="w-24 h-24 rounded-full object-cover border-2 border-violet-500/50"
      alt={user.fullName || "Profile"}
    />
  );
};

const RightSidebar = () => {
  const { selectedUser, messages } = useChat();
  const { onlineUsers = [] } = useAuth();

  // Extract shared images
  const msgImages = useMemo(() => {
    return Array.isArray(messages)
      ? messages.filter((msg) => msg?.image).map((msg) => msg.image)
      : [];
  }, [messages]);

  if (!selectedUser) return null;

  const isOnline = onlineUsers.includes(selectedUser._id);

  return (
    <div className="bg-black/20 backdrop-blur-md text-white w-full h-full flex flex-col border-l border-white/10 overflow-y-auto">
      {/* Profile Section */}
      <div className="pt-12 flex flex-col items-center gap-3 px-4">
        <div className="relative">
          <ProfileAvatar
            key={`${selectedUser._id}-${selectedUser.profilePic}`}
            user={selectedUser}
          />

          {/* Online / Offline Indicator */}
          <span
            className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-[#1c1631] ${
              isOnline ? "bg-green-500" : "bg-gray-500"
            }`}
          />
        </div>

        {/* User Name */}
        <h1 className="text-xl font-semibold text-white mt-2">
          {selectedUser.fullName}
        </h1>

        {/* User Status */}
        <span
          className={`text-xs font-medium ${
            isOnline ? "text-green-400" : "text-gray-400"
          }`}
        >
          {isOnline ? "Online" : "Offline"}
        </span>

        {/* User Bio */}
        <p className="text-sm text-gray-400 text-center px-4 leading-relaxed">
          {selectedUser.bio || "Hey there! I am using QuickChat."}
        </p>
      </div>

      {/* Divider */}
      <hr className="border-white/10 my-8 mx-6" />

      {/* Shared Media Section */}
      <div className="px-5 flex-1 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-200">Shared Media</h2>

          <span className="text-xs text-gray-400 bg-white/10 px-2 py-1 rounded-full">
            {msgImages.length}
          </span>
        </div>

        {msgImages.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 pb-10">
            {msgImages.map((url, index) => (
              <a
                key={`${url}-${index}`}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="aspect-square rounded-lg overflow-hidden border border-white/10 hover:border-violet-500 transition-all duration-200"
              >
                <img
                  src={url}
                  alt={`Shared media ${index + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
              </a>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center rounded-xl border border-dashed border-white/10 bg-white/[0.02]">
            <p className="text-sm text-gray-400">No shared media</p>

            <p className="text-xs text-gray-500 mt-2">
              Shared images will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RightSidebar;
