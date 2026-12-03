import express from "express";
import "dotenv/config";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || true,
        methods: ["GET", "POST"],
        credentials: true,
    },
});

// userId -> number of open sockets (several tabs / a refresh can overlap)
const onlineUsers = {};

function getReceiverSocketId(receiverId) {
    return onlineUsers[String(receiverId)] ? String(receiverId) : null;
}

function broadcastOnlineUsers() {
    io.emit("getOnlineUsers", Object.keys(onlineUsers));
}

io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;

    if (userId) {
        // Every socket of this user joins a room named after the user id,
        // so `io.to(userId)` reaches all of their tabs/reconnections.
        socket.join(userId);
        onlineUsers[userId] = (onlineUsers[userId] || 0) + 1;
    }

    broadcastOnlineUsers();

    socket.on("disconnect", () => {
        if (!userId) return;
        // only go offline when the user's LAST socket closes
        onlineUsers[userId] = (onlineUsers[userId] || 1) - 1;
        if (onlineUsers[userId] <= 0) delete onlineUsers[userId];
        broadcastOnlineUsers();
    });
});

export { app, server, io, onlineUsers, getReceiverSocketId };
