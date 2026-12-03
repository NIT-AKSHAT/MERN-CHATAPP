import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

const SOUND_KEY = "chat-sound-enabled";

function readSoundEnabled() {
  try {
    return localStorage.getItem(SOUND_KEY) !== "false";
  } catch {
    return true;
  }
}

export const useChatStore = create((set, get) => ({
  users: [],
  usersError: null,
  conversations: [],
  // raw messages from the API, keyed by the other user's _id
  messagesByConversation: {},
  activeConversationId: null,
  searchQuery: "",
  sidebarTab: "chats",
  composerText: "",
  isSoundEnabled: readSoundEnabled(),
  isSendingMedia: false,

  setActiveConversationId: (id) => set({ activeConversationId: id, composerText: "" }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSidebarTab: (sidebarTab) => set({ sidebarTab }),
  setComposerText: (composerText) => set({ composerText }),
  setSoundEnabled: (isSoundEnabled) => {
    try {
      localStorage.setItem(SOUND_KEY, String(isSoundEnabled));
    } catch {
      /* ignore */
    }
    set({ isSoundEnabled });
  },

  getUsers: async () => {
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data, usersError: null });
    } catch (error) {
      console.error("Error in getUsers:", error);
      set({
        usersError:
          error.response?.data?.message ?? "Could not reach the server. Is the backend running?",
      });
    }
  },

  getConversations: async () => {
    try {
      const res = await axiosInstance.get("/messages/conversations");
      set({ conversations: res.data });
    } catch (error) {
      console.error("Error in getConversations:", error);
    }
  },

  getMessages: async (conversationId) => {
    try {
      const res = await axiosInstance.get(`/messages/messages/${conversationId}`);
      set((state) => ({
        messagesByConversation: { ...state.messagesByConversation, [conversationId]: res.data },
      }));
    } catch (error) {
      console.error("Error in getMessages:", error);
    }
  },

  _appendMessage: (conversationId, message) =>
    set((state) => {
      const existing = state.messagesByConversation[conversationId] ?? [];
      if (existing.some((m) => m._id === message._id)) return state;
      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: [...existing, message],
        },
      };
    }),

  _send: async (conversationId, body) => {
    const res = await axiosInstance.post(`/messages/send/${conversationId}`, body);
    get()._appendMessage(conversationId, res.data);
    // a first message creates a new conversation, so refresh the list
    get().getConversations();
    return res.data;
  },

  sendTextMessage: async (conversationId) => {
    const text = get().composerText.trim();
    if (!conversationId || !text) return false;

    try {
      await get()._send(conversationId, { text });
      set({ composerText: "" });
      return true;
    } catch (error) {
      console.error("Error in sendTextMessage:", error);
      return false;
    }
  },

  sendMediaMessage: async ({ conversationId, file }) => {
    if (!conversationId || !file) return false;

    const formData = new FormData();
    formData.append("image", file); // backend multer field name is "image" (also used for video)
    const text = get().composerText.trim();
    if (text) formData.append("text", text);

    set({ isSendingMedia: true });
    try {
      await get()._send(conversationId, formData);
      set({ composerText: "" });
      return true;
    } catch (error) {
      console.error("Error in sendMediaMessage:", error);
      window.alert(error.response?.data?.message ?? "Could not send the media message.");
      return false;
    } finally {
      set({ isSendingMedia: false });
    }
  },

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.off("newMessage");
    socket.on("newMessage", (message) => {
      get()._appendMessage(message.senderId, message);
      get().getConversations();
    });
  },

  unsubscribeFromMessages: () => {
    useAuthStore.getState().socket?.off("newMessage");
  },
}));
