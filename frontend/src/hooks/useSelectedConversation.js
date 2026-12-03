import { useMemo } from "react";
import { formatMessageTime } from "../lib/utils";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { useMediaQuery } from "./useMediaQuery";

export function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

/** Derives the currently open conversation (peer + messages) from the stores. */
export function useSelectedConversation() {
  const activeConversationId = useChatStore((state) => state.activeConversationId);
  const conversations = useChatStore((state) => state.conversations);
  const users = useChatStore((state) => state.users);
  const messagesByConversation = useChatStore((state) => state.messagesByConversation);
  const authUser = useAuthStore((state) => state.authUser);
  const onlineUsers = useAuthStore((state) => state.onlineUsers);
  const isLargeScreen = useMediaQuery("(min-width: 1024px)");

  const activeConversation = useMemo(() => {
    if (!activeConversationId) return null;

    const peerUser =
      conversations.find((u) => u._id === activeConversationId) ??
      users.find((u) => u._id === activeConversationId);
    if (!peerUser) return null;

    const rawMessages = messagesByConversation[activeConversationId] ?? [];

    return {
      id: peerUser._id,
      peer: {
        name: peerUser.fullName,
        avatarUrl: peerUser.profilePic,
        initials: getInitials(peerUser.fullName),
        isOnline: onlineUsers.includes(peerUser._id),
      },
      messages: rawMessages.map((m) => ({
        id: m._id,
        role: authUser && m.senderId === authUser._id ? "me" : "them",
        text: m.text,
        imageUrl: m.image,
        videoUrl: m.video,
        time: formatMessageTime(m.createdAt),
      })),
    };
  }, [activeConversationId, conversations, users, messagesByConversation, authUser, onlineUsers]);

  return { activeConversationId, activeConversation, isLargeScreen };
}
