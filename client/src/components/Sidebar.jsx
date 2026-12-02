import { useEffect, useState } from "react";
import { useChat } from "../context/ChatContext";
import { useAuth } from "../context/AuthContext";

// Profile Avatar Component
const UserAvatar = ({ user, isOnline }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="relative shrink-0">
      {user.profilePic && !imageFailed ? (
        <img
          src={user.profilePic}
          onError={() => setImageFailed(true)}
          className="size-12 rounded-full object-cover border border-white/10"
          alt={user.fullName}
        />
      ) : (
        <div className="size-12 rounded-full bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-white text-lg font-semibold">
          {user.fullName?.charAt(0).toUpperCase() || "U"}
        </div>
      )}

      {/* Online Status */}
      <span
        className={`absolute bottom-0 right-0 size-3
          rounded-full border-2 border-[#29243c]
          ${isOnline ? "bg-green-500" : "bg-gray-500"}`}
      />
    </div>
  );
};

const Sidebar = () => {
  const { getUsers, users, isUsersLoading, setSelectedUser, selectedUser } =
    useChat();

  const { onlineUsers = [] } = useAuth();

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const contacts = Array.isArray(users) ? users : [];

  return (
    <div className="h-full flex flex-col bg-white/[0.02]">
      {/* Sidebar Header */}
      <div className="p-5 border-b border-white/10">
        <h2 className="font-bold text-xl text-white">Chats</h2>

        <p className="text-xs text-gray-400 mt-1">{contacts.length} Contacts</p>
      </div>

      {/* Users List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {isUsersLoading ? (
          <div className="p-10 text-gray-400 text-center animate-pulse">
            Loading contacts...
          </div>
        ) : contacts.length > 0 ? (
          contacts.map((user) => {
            const isOnline = onlineUsers.includes(user._id);
            const isSelected = selectedUser?._id === user._id;

            return (
              <button
                type="button"
                key={user._id}
                onClick={() => setSelectedUser(user)}
                className={`w-full p-4 flex items-center gap-3
                  hover:bg-white/5 transition-all duration-200
                  cursor-pointer border-r-2
                  ${
                    isSelected
                      ? "bg-white/10 border-violet-500"
                      : "border-transparent"
                  }`}
              >
                {/* Profile Picture */}
                <UserAvatar
                  key={`${user._id}-${user.profilePic}`}
                  user={user}
                  isOnline={isOnline}
                />

                {/* User Information */}
                <div className="text-left overflow-hidden flex-1">
                  <div className="text-white font-medium truncate">
                    {user.fullName}
                  </div>

                  <div
                    className={`text-xs mt-1 ${
                      isOnline ? "text-green-400" : "text-gray-500"
                    }`}
                  >
                    {isOnline ? "Online" : "Offline"}
                  </div>

                  <div className="text-xs text-gray-400 truncate mt-1">
                    {user.bio || "Available"}
                  </div>
                </div>
              </button>
            );
          })
        ) : (
          <div className="p-10 text-center text-gray-500 text-sm">
            No users found
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
