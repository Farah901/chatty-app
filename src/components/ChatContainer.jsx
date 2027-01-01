import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";
import { Pencil, Trash2, Check, X } from "lucide-react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
    editMessage,
    deleteMessage,
    markMessagesAsRead,
  } = useChatStore();

  const { authUser } = useAuthStore();
  const messageEndRef = useRef(null);

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    if (!selectedUser?._id) return;

    getMessages(selectedUser._id);
    markMessagesAsRead(selectedUser._id);
    subscribeToMessages();

    return () => unsubscribeFromMessages();
  }, [
    selectedUser?._id,
    getMessages,
    markMessagesAsRead,
    subscribeToMessages,
    unsubscribeFromMessages,
  ]);

  useEffect(() => {
    if (messageEndRef.current && messages.length) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const startEditing = (message) => {
    setEditingId(message._id);
    setEditText(message.text || "");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditText("");
  };

  const handleEdit = async (messageId) => {
    if (!editText.trim()) return;

    try {
      await editMessage(messageId, editText.trim());
      cancelEditing();
    } catch (error) {
      console.error("Could not edit message:", error);
    }
  };

  const handleDelete = async (messageId) => {
    if (!window.confirm("Are you sure you want to delete this message?")) {
      return;
    }

    try {
      await deleteMessage(messageId);
      if (editingId === messageId) cancelEditing();
    } catch (error) {
      console.error("Could not delete message:", error);
    }
  };

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-auto">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      <ChatHeader />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => {
          const isMine =
            String(message.senderId) === String(authUser?._id);

          const isEditing = editingId === message._id;

          return (
            <div
              key={message._id}
              className={`chat ${isMine ? "chat-end" : "chat-start"}`}
            >
              <div className="chat-image avatar">
                <div className="size-10 rounded-full border">
                  <img
                    src={
                      isMine
                        ? authUser?.profilePic || "/avatar.png"
                        : selectedUser?.profilePic || "/avatar.png"
                    }
                    alt="Profile"
                  />
                </div>
              </div>

              <div className="chat-header mb-1 flex items-center gap-2">
                <time className="text-xs opacity-50 ml-1">
                  {formatMessageTime(message.createdAt)}
                </time>


              </div>

              <div className="chat-bubble flex flex-col gap-2">
                {message.image && (
                  <img
                    src={message.image}
                    alt="Attachment"
                    className="sm:max-w-[200px] rounded-md mb-2"
                  />
                )}

                {isEditing ? (
                  <div className="flex flex-col gap-2 min-w-48">
                    <textarea
                      className="textarea textarea-bordered text-base-content bg-base-100 w-full"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      autoFocus
                    />

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="btn btn-xs btn-ghost"
                        title="Cancel"
                      >
                        <X size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEdit(message._id)}
                        disabled={!editText.trim()}
                        className="btn btn-xs btn-success"
                        title="Save changes"
                      >
                        <Check size={15} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {message.text && <p>{message.text}</p>}

                    {isMine && (
                      <div className="flex justify-end gap-2 mt-1">
                        {message.text && (
                          <button
                            type="button"
                            onClick={() => startEditing(message)}
                            className="opacity-70 hover:opacity-100"
                            title="Edit message"
                          >
                            <Pencil size={14} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(message._id)}
                          className="opacity-70 hover:opacity-100"
                          title="Delete message"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {isMine && (
                <div className="flex justify-end mt-1 mr-1">
                  <span className={`text-xs ${message.seen ? "text-blue-500" : "opacity-50"}`}>
                    {message.seen ? "✓✓ Seen" : "✓ Sent"}
                  </span>
                </div>
              )}

              {message.updatedAt &&
                message.createdAt &&
                new Date(message.updatedAt).getTime() >
                  new Date(message.createdAt).getTime() + 1000 && (
                  <div className="chat-footer opacity-50 text-xs">
                    Edited
                  </div>
                )}
            </div>
          );
        })}

        <div ref={messageEndRef} />
      </div>

      <MessageInput />
    </div>
  );
};

export default ChatContainer;

