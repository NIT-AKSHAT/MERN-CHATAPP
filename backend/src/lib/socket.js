import express from "express";
import "dotenv/config";
import http from "http";
import { Server } from "socket.io";


const app = express();
const server = http.createServer(app);
const io = new Server(server,{
    cors:{
        origin:process.env.FRONTEND_URL || true,
        methods:["GET","POST"],
        credentials:true
    }
});

function getReceiverSocketId(receiverId) {
    return onlineUsers[receiverId] || null;
}

const onlineUsers = {};
io.on("connection", (socket) => {
    const userid=socket.handshake.query.userId;
    if(userid){
        onlineUsers[userid]=socket.id;
    }
    // telling my new client , what were all the online users
    io.emit("getOnlineUsers", Object.keys(onlineUsers));

    socket.on("disconnect", () => {
        if(userid){
            delete onlineUsers[userid];
        }
        // telling everyone that a user logged out
        io.emit("getOnlineUsers", Object.keys(onlineUsers));
    });
});

export {app, server, io, onlineUsers, getReceiverSocketId};