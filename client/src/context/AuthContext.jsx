import React, {
  createContext,
  useEffect,
  useState,
  useCallback,
  useContext,
  useRef,
} from "react";

import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

// Backend URL for local and production
const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const API_URL = `${BASE_URL}/api`;

// Axios configuration
const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Create Auth Context
export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [authUser, setAuthUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  const socketRef = useRef(null);

  // Connect Socket.IO
  const connectSocket = useCallback((userData) => {
    if (!userData?._id) return;

    if (socketRef.current) return;

    const newSocket = io(BASE_URL, {
      query: {
        userId: userData._id,
      },
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    newSocket.on("getOnlineUsers", (userIds) => {
      setOnlineUsers(userIds);
    });
  }, []);

  // Check authentication after page refresh
  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setAuthUser(null);
      setIsCheckingAuth(false);
      return;
    }

    try {
      const { data } = await axiosInstance.get("/auth/check", {
        headers: {
          token: token,
        },
      });

      // Support direct and wrapped user responses
      const user = data.userData || data.user || data;

      if (data.success !== false && user?._id) {
        setAuthUser(user);
        connectSocket(user);
      } else {
        setAuthUser(null);
        localStorage.removeItem("token");
      }
    } catch (error) {
      console.error("Authentication check failed:", error.message);

      setAuthUser(null);

      if ([401, 403].includes(error.response?.status)) {
        localStorage.removeItem("token");
      }
    } finally {
      setIsCheckingAuth(false);
    }
  }, [connectSocket]);

  // Login and Signup
  const login = async (action, credentials) => {
    try {
      const { data } = await axiosInstance.post(`/auth/${action}`, credentials);

      const user = data.userData || data.user;

      if (data.success !== false && data.token && user?._id) {
        localStorage.setItem("token", data.token);

        setAuthUser(user);
        connectSocket(user);

        toast.success(data.message || "Authentication successful!");
      } else {
        toast.error(data.message || "Authentication failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Authentication failed");
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");

    setAuthUser(null);
    setOnlineUsers([]);

    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    setSocket(null);

    toast.success("Logged out successfully");
  };

  // Check authentication on application load
  useEffect(() => {
    checkAuth();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [checkAuth]);

  // Context values
  const value = {
    authUser,
    onlineUsers,
    socket,
    login,
    logout,
    checkAuth,
    isCheckingAuth,
    updateProfile: null,
    isUpdatingProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
