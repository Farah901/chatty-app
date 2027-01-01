import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";

import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import { useChatStore } from "./store/useChatStore";
import { useThemeStore } from "./store/useThemeStore";
import { useEffect } from "react";
import { Loader } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";

const App = () => {
  const { authUser, checkAuth, isCheckingAuth, onlineUsers, socket } =
    useAuthStore();
  const { theme } = useThemeStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (authUser) {
      useChatStore.getState().getUnreadCounts();
      useChatStore.getState().getUsers();
    }
  }, [authUser]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      const chatStore = useChatStore.getState();
      const senderId = String(newMessage.senderId);

      const isCurrentChatOpen =
        String(chatStore.selectedUser?._id) === senderId;

      if (isCurrentChatOpen) {
        useChatStore.setState((state) => ({
          messages: [...state.messages, newMessage],
        }));

        chatStore.markMessagesAsRead(senderId);
      } else {
        chatStore.incrementUnreadCount(senderId);

        const sender = chatStore.users.find(
          (user) => String(user._id) === senderId
        );

        const preview =
          newMessage.text ||
          (newMessage.image ? "Sent you an image" : "New message");

        toast(`${sender?.fullName || "New message"}: ${preview}`, {
          icon: "💬",
          duration: 4000,
        });
      }
    };

    const handleMessagesSeen = ({ messageIds }) => {
      useChatStore.getState().updateMessagesSeen(messageIds);
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messagesSeen", handleMessagesSeen);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messagesSeen", handleMessagesSeen);
    };
  }, [socket]);

  if (isCheckingAuth && !authUser) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin" />
      </div>
    );
  }

  return (
    <div data-theme={theme}>
      <Navbar />
      <Routes>
        <Route path="/" element={authUser ? <HomePage /> : <Navigate to="/login" />} />
        <Route path="/signup" element={!authUser ? <SignUpPage /> : <Navigate to="/" />} />
        <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={authUser ? <ProfilePage /> : <Navigate to="/login" />} />
      </Routes>
      <Toaster position="top-right" />
    </div>
  );
};

export default App;
