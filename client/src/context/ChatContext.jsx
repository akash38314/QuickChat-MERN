import React, {
  createContext,
  useState,
  useCallback,
  useContext,
  useEffect,
} from "react";

import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const API_URL = `${BASE_URL}/api`;

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const ChatContext = createContext();

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }) => {
  const { socket, authUser } = useAuth();

  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);

  // Prevent duplicate messages
  const addMessage = useCallback((message) => {
    if (!message?._id) return;

    setMessages((prev) => {
      const exists = prev.some((item) => item._id === message._id);

      return exists ? prev : [...prev, message];
    });
  }, []);

  // Get all users
  const getUsers = useCallback(async () => {
    setIsUsersLoading(true);

    const token = localStorage.getItem("token");

    try {
      const { data } = await axiosInstance.get("/messages/users", {
        headers: { token },
      });

      const userList = Array.isArray(data) ? data : data.users;

      setUsers(Array.isArray(userList) ? userList : []);
    } catch (error) {
      console.error("Get users error:", error.message);
      toast.error("Failed to load users");
    } finally {
      setIsUsersLoading(false);
    }
  }, []);

  // Get message history
  const getMessages = useCallback(async (userId) => {
    if (!userId) return;

    setIsMessagesLoading(true);

    const token = localStorage.getItem("token");

    try {
      const { data } = await axiosInstance.get(`/messages/${userId}`, {
        headers: { token },
      });

      const messageList = Array.isArray(data) ? data : data.messages;

      setMessages(Array.isArray(messageList) ? messageList : []);
    } catch (error) {
      console.error("Get messages error:", error.message);
      toast.error("Failed to load chat");
    } finally {
      setIsMessagesLoading(false);
    }
  }, []);

  // Send message
  const sendMessage = async (messageData) => {
    if (!selectedUser?._id) {
      toast.error("Please select a user");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const { data } = await axiosInstance.post(
        `/messages/send/${selectedUser._id}`,
        messageData,
        {
          headers: { token },
        },
      );

      // Extract actual message from backend response
      const newMessage = data.newMessage || data.message || data;

      if (data.success !== false && newMessage?._id) {
        addMessage(newMessage);
      } else {
        toast.error(data.message || "Failed to send message");
      }
    } catch (error) {
      console.error("Send message error:", error.message);

      toast.error(error.response?.data?.message || "Failed to send message");
    }
  };

  // Receive real-time messages using Socket.IO
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (payload) => {
      const newMessage = payload?.newMessage || payload?.message || payload;

      if (!newMessage?._id || !selectedUser?._id) return;

      const isCurrentChat =
        String(newMessage.senderId) === String(selectedUser._id) &&
        String(newMessage.receiverId) === String(authUser?._id);

      if (isCurrentChat) {
        addMessage(newMessage);
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [socket, selectedUser, authUser, addMessage]);

  return (
    <ChatContext.Provider
      value={{
        users,
        messages,
        selectedUser,
        isUsersLoading,
        isMessagesLoading,
        getUsers,
        getMessages,
        setSelectedUser,
        sendMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
